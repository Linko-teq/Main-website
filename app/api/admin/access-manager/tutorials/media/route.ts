import {randomUUID} from 'node:crypto';
import {seoContext,seoError,privateHeaders} from '@/lib/seo/server';
import {latestTutorialMedia,readyTutorialMedia,tutorialIdPattern,tutorialMediaPath,validateTutorialMedia} from '@/lib/workbooks/tutorial-media';
import type {TutorialMediaKind} from '@/lib/workbooks/tutorial-media';

export const runtime='nodejs';
export const maxDuration=300;
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:privateHeaders});
function failure(e:unknown){
 const code=e instanceof Error?e.message:'';
 if(code.startsWith('tutorial_')){
  const status=code==='tutorial_media_storage_unavailable'||code==='tutorial_media_cleanup_failed'?503:
   code==='tutorial_media_not_ready'||code==='tutorial_media_removed'||code==='tutorial_media_changed'||code==='tutorial_media_in_use'?409:400;
  return reply({error:code},status);
 }
 return seoError(e);
}
async function uploadedBytes(url:string,kind:TutorialMediaKind,size:number){
 const head=await fetch(url,{method:'HEAD',cache:'no-store',signal:AbortSignal.timeout(30000)});
 if(!head.ok||Number(head.headers.get('content-length'))!==size)throw Error('tutorial_upload_size_mismatch');
 const response=await fetch(url,{headers:kind==='video'?{Range:'bytes=0-63'}:{},cache:'no-store',signal:AbortSignal.timeout(60000)});
 if(!response.ok||!response.body)throw Error('tutorial_uploaded_file_unavailable');
 if(kind==='thumbnail'){
  if(Number(response.headers.get('content-length'))>8*1024*1024)throw Error('tutorial_invalid_media_size');
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(bytes.byteLength!==size)throw Error('tutorial_upload_size_mismatch');
  validateTutorialMedia(kind,bytes);
 }else{
  const reader=response.body.getReader();
  const chunks:Uint8Array[]=[];let total=0;
  try{
   while(total<64){const {done,value}=await reader.read();if(done)break;chunks.push(value);total+=value.length;}
  }finally{await reader.cancel().catch(()=>{});}
  const first=new Uint8Array(Math.min(total,64));let offset=0;
  for(const chunk of chunks){const take=Math.min(chunk.length,first.length-offset);first.set(chunk.slice(0,take),offset);offset+=take;if(offset===first.length)break;}
  validateTutorialMedia(kind,first);
 }
}
export async function POST(request:Request){
 try{
  const {db,root}=await seoContext(request);
  const b=await request.json();
  const tutorialId=typeof b.tutorialId==='string'?b.tutorialId:'';
  if(!tutorialIdPattern.test(tutorialId))throw Error('tutorial_invalid_id');
  const {data:draft,error:draftError}=await db.from('workbook_tutorial_drafts').select('id,status').eq('id',tutorialId).maybeSingle();
  if(draftError)throw Error('tutorial_media_storage_unavailable');
  if(!draft||draft.status==='archived')throw Error('tutorial_invalid_id');
  if(b.action==='prepare'){
   const kind=b.kind as TutorialMediaKind;
   const limit=kind==='video'?80*1024*1024:8*1024*1024;
   if(!['video','thumbnail'].includes(kind)||!Number.isSafeInteger(b.size)||b.size<1||b.size>limit)throw Error('tutorial_invalid_media_size');
   if((kind==='video'&&b.type!=='video/mp4')||(kind==='thumbnail'&&b.type!=='image/jpeg'))throw Error('tutorial_invalid_media_type');
   const mediaId=randomUUID(),storagePath=tutorialMediaPath(tutorialId,mediaId,kind);
   const publicUrl=`${root}/storage/v1/object/public/blog-media/${storagePath}`;
   const {data:signed,error:signedError}=await db.storage.from('blog-media').createSignedUploadUrl(storagePath,{upsert:false});
   if(signedError||!signed)throw Error('tutorial_media_storage_unavailable');
   const {error:save}=await db.from('workbook_tutorial_media').insert({
    id:mediaId,tutorial_id:tutorialId,kind,status:'uploading',
    storage_path:storagePath,public_url:publicUrl,filename:String(b.filename||kind).slice(0,180),byte_size:b.size
   });
   if(save)throw Error('tutorial_media_storage_unavailable');
   return reply({mediaId,uploadUrl:signed.signedUrl,publicUrl},201);
  }
  if(b.action==='finalize'){
   const mediaId=typeof b.mediaId==='string'?b.mediaId:'';
   if(!tutorialIdPattern.test(mediaId))throw Error('tutorial_invalid_media');
   const {data:media,error:mediaError}=await db.from('workbook_tutorial_media').select('*').eq('id',mediaId).eq('tutorial_id',tutorialId).maybeSingle();
   if(mediaError||!media)throw Error('tutorial_invalid_media');
   if(media.status==='removed')throw Error('tutorial_media_removed');
   const current=await latestTutorialMedia(db,tutorialId,media.kind);
   if(!current||current.id!==media.id)throw Error('tutorial_media_changed');
   if(media.status==='ready')return reply({media});
   if(media.status!=='uploading')throw Error('tutorial_invalid_media');
   await uploadedBytes(media.public_url,media.kind,Number(media.byte_size));
   const currentAgain=await latestTutorialMedia(db,tutorialId,media.kind);
   if(!currentAgain||currentAgain.id!==media.id)throw Error('tutorial_media_changed');
   const {data:ready,error:save}=await db.from('workbook_tutorial_media').update({status:'ready'})
    .eq('id',media.id).eq('tutorial_id',tutorialId).eq('status','uploading').select('*').maybeSingle();
   if(save||!ready)throw Error('tutorial_media_changed');
   return reply({media:ready});
  }
  if(b.action==='remove-video'||b.action==='remove-thumbnail'){
   const kind=b.action==='remove-video'?'video':'thumbnail';
   const {data:rows,error:listError}=await db.from('workbook_tutorial_media').select('id,public_url,storage_path,status')
    .eq('tutorial_id',tutorialId).eq('kind',kind).neq('status','removed');
   if(listError)throw Error('tutorial_media_storage_unavailable');
   const {data:jobs,error:jobsError}=await db.from('workbook_tutorial_dispatches')
    .select('video_url,status,approved_at').eq('tutorial_id',tutorialId);
   if(jobsError)throw Error('tutorial_media_storage_unavailable');
   const retained=new Set((jobs||[]).filter((job:any)=>job.status!=='draft'||job.approved_at).map((job:any)=>job.video_url));
   const {error:removed}=await db.from('workbook_tutorial_media').update({status:'removed'}).eq('tutorial_id',tutorialId).eq('kind',kind).neq('status','removed');
   if(removed)throw Error('tutorial_media_storage_unavailable');
   const disposable=(rows||[]).filter((row:any)=>!retained.has(row.public_url)).map((row:any)=>row.storage_path);
   let cleanupPending=false;
   if(disposable.length){const {error:cleanup}=await db.storage.from('blog-media').remove(disposable);cleanupPending=!!cleanup;}
   return reply({removed:true,retained:(rows||[]).length-disposable.length,cleanupPending});
  }
  if(b.action==='status'){
   const video=await latestTutorialMedia(db,tutorialId,'video');
   const thumbnail=await latestTutorialMedia(db,tutorialId,'thumbnail');
   return reply({video,thumbnail});
  }
  throw Error('tutorial_invalid_action');
 }catch(e){return failure(e);}
}
