import {after} from 'next/server';
import {followUp} from '@/lib/workbooks/tutorial-follow-up';
import {seoContext,seoError,privateHeaders} from '@/lib/seo/server';
import {getWorkbook,workbooks} from '@/lib/workbooks/catalog';
import {credentials,postYoutube,postReddit,checkCommunity} from '@/lib/news/video-networks';
import {readyTutorialMedia,tutorialIdPattern} from '@/lib/workbooks/tutorial-media';
export const maxDuration=300;
export const dynamic='force-dynamic';
export async function GET(request:Request){try{
 const {db}=await seoContext(request);
 const intake=await db.from('workbook_tutorial_queue').upsert(workbooks.map(w=>({workbook_id:w.id})),{onConflict:'workbook_id',ignoreDuplicates:true});
 if(intake.error)throw Error('seo_tutorial_queue_unavailable');
 const queue=await db.from('workbook_tutorial_queue').select('workbook_id,created_at').order('created_at');
 if(queue.error)throw Error('seo_tutorial_queue_unavailable');
 const r=await db.from('workbook_tutorial_drafts').select('id,week_start,workbook_id,title,package_text,status').order('week_start',{ascending:false}).limit(52);
 if(r.error)throw Error('seo_tutorial_storage_unavailable');
 const dispatches=await db.from('workbook_tutorial_dispatches').select('id,tutorial_id,platform,description,video_url,status,approved_at,external_post_url,provider_state').order('updated_at',{ascending:false}).limit(260);
 if(dispatches.error)throw Error('seo_tutorial_storage_unavailable');
 const media=await db.from('workbook_tutorial_media').select('id,tutorial_id,kind,status,public_url,filename,byte_size,created_at').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(600);
 if(media.error)throw Error('seo_tutorial_storage_unavailable');
 return Response.json({drafts:r.data,queue:queue.data,dispatches:dispatches.data,media:media.data},{headers:privateHeaders});
}catch(e){return seoError(e);}}
export async function POST(request:Request){try{
 const b=await request.json();
 const {db,root,key}=await seoContext(request,b.action==='weekly-intake'||b.action==='weekly-draft');
 if(b.action==='weekly-intake'){
  const r=await db.from('workbook_tutorial_queue').upsert(workbooks.map(w=>({workbook_id:w.id})),{onConflict:'workbook_id',ignoreDuplicates:true});
  if(r.error)throw Error('seo_tutorial_queue_unavailable');
  const [q,d]=await Promise.all([db.from('workbook_tutorial_queue').select('workbook_id,created_at'),db.from('workbook_tutorial_drafts').select('workbook_id,status')]);
  if(q.error||d.error)throw Error('seo_tutorial_queue_unavailable');
  const used=new Set(d.data.filter(x=>x.status!=='archived').map(x=>x.workbook_id));
  return Response.json({queue:q.data.filter(x=>getWorkbook(x.workbook_id)&&!used.has(x.workbook_id))},{headers:privateHeaders});
 }
 if(b.action==='edit'){
  if(typeof b.id!=='string'||typeof b.title!=='string'||!b.title.trim()||b.title.length>200||typeof b.package_text!=='string'||!b.package_text.trim()||b.package_text.length>40000)return Response.json({error:'Invalid draft'},{status:400,headers:privateHeaders});
  const r=await db.from('workbook_tutorial_drafts').update({title:b.title.trim(),package_text:b.package_text}).eq('id',b.id).eq('status','draft').select('id').maybeSingle();
  return Response.json(r.data||{error:'Draft unavailable'},{status:r.error||!r.data?409:200,headers:privateHeaders});
 }
 if(b.action==='prepare-dispatch'){
  if(typeof b.id!=='string'||!tutorialIdPattern.test(b.id)||!['linkedin','facebook','instagram','youtube','reddit'].includes(b.platform)||
     typeof b.description!=='string'||b.description.trim().length<40||b.description.length>2200)return Response.json({error:'Invalid dispatch'},{status:400,headers:privateHeaders});
  const t=await db.from('workbook_tutorial_drafts').select('id').eq('id',b.id).eq('status','approved').maybeSingle();
  if(t.error||!t.data)return Response.json({error:'Approved tutorial required'},{status:409,headers:privateHeaders});
  let media;
  try{media=await readyTutorialMedia(db,root,b.id,'video');}
  catch{return Response.json({error:'Upload and finalize the newest video first'},{status:409,headers:privateHeaders});}
  if(b.video_url!==media.public_url)return Response.json({error:'Video changed; select the latest upload'},{status:409,headers:privateHeaders});
  const community=typeof b.community==='string'?b.community:'';
  if(b.platform==='reddit'&&!/^[A-Za-z0-9_]{2,21}$/.test(community))return Response.json({error:'Select one joined Reddit community'},{status:400,headers:privateHeaders});
  const state=b.platform==='reddit'?{community}:{};const description=b.description.trim();
  const existing=await db.from('workbook_tutorial_dispatches').select('id,video_url,description,status,approved_at,provider_state').eq('tutorial_id',b.id).eq('platform',b.platform).maybeSingle();
  if(existing.error)return Response.json({error:'Dispatch storage unavailable'},{status:503,headers:privateHeaders});
  if(existing.data){
   const d=existing.data;
   if(d.status!=='draft')return Response.json({error:'Dispatch already started; reconcile existing post'},{status:409,headers:privateHeaders});
   if(d.approved_at){
    if(d.video_url===media.public_url&&d.description===description&&(b.platform!=='reddit'||d.provider_state?.community===community))
     return Response.json({id:d.id,already_approved:true},{headers:privateHeaders});
    return Response.json({error:'Already approved; do not replace without reconciliation'},{status:409,headers:privateHeaders});
   }
   const updated=await db.from('workbook_tutorial_dispatches').update({description,video_url:media.public_url,provider_state:state,updated_at:new Date().toISOString()})
    .eq('id',d.id).eq('status','draft').is('approved_at',null).select('id').maybeSingle();
   return Response.json(updated.data||{error:'Dispatch changed'},{status:updated.error||!updated.data?409:200,headers:privateHeaders});
  }
  const inserted=await db.from('workbook_tutorial_dispatches').insert({tutorial_id:b.id,platform:b.platform,description,video_url:media.public_url,provider_state:state,status:'draft'}).select('id').single();
  return Response.json(inserted.data||{error:'Dispatch already exists or unavailable'},{status:inserted.error?409:201,headers:privateHeaders});
 }
 if(b.action==='approve-dispatch'){
  const r=await db.from('workbook_tutorial_dispatches').update({approved_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq('id',b.id).eq('status','draft').is('approved_at',null).select('id').maybeSingle();
  return Response.json(r.data||{error:'Dispatch unavailable'},{status:r.error||!r.data?409:200,headers:privateHeaders});
 }
 if(b.action==='dispatch'){
  if(typeof b.id!=='string'||!tutorialIdPattern.test(b.id))return Response.json({error:'Invalid dispatch ID'},{status:400,headers:privateHeaders});
  const d=await db.from('workbook_tutorial_dispatches').select('*').eq('id',b.id).maybeSingle();
  if(d.error||!d.data)return Response.json({error:'Dispatch unavailable'},{status:404,headers:privateHeaders});
  const job=d.data;
  if(job.status==='draft'){
   if(!job.approved_at)return Response.json({error:'Dispatch approval required'},{status:409,headers:privateHeaders});
   try{const current=await readyTutorialMedia(db,root,job.tutorial_id,'video');if(current.public_url!==job.video_url)throw Error();}
   catch{return Response.json({error:'Selected video changed; do not publish older file'},{status:409,headers:privateHeaders});}
  }
  if(job.platform==='reddit'){
   const {data:t}=await db.from('workbook_tutorial_drafts').select('title,status').eq('id',job.tutorial_id).maybeSingle();
   if(t?.status!=='approved'||!job.approved_at||job.status!=='draft')return Response.json({error:'Approval or reconciliation required'},{status:409,headers:privateHeaders});
   const community=job.provider_state?.community;
   if(typeof community!=='string'||!/^[A-Za-z0-9_]{2,21}$/.test(community))return Response.json({error:'Reddit community missing'},{status:409,headers:privateHeaders});
   const auth=await credentials('reddit');await checkCommunity(auth,community);
   const claim=await db.from('workbook_tutorial_dispatches').update({status:'processing',updated_at:new Date().toISOString()})
    .eq('id',job.id).eq('status','draft').eq('updated_at',job.updated_at).select('id').maybeSingle();
   if(!claim.data||claim.error)return Response.json({error:'Already claimed'},{status:409,headers:privateHeaders});
   let url:string;
   try{url=await postReddit(auth,community,('Linkoteq: '+t.title).slice(0,300),job.video_url);}
   catch{await db.from('workbook_tutorial_dispatches').update({status:'unknown',updated_at:new Date().toISOString()}).eq('id',job.id).eq('status','processing');return Response.json({error:'Reddit outcome needs reconciliation; do not retry'},{status:502,headers:privateHeaders});}
   const saved=await db.from('workbook_tutorial_dispatches').update({status:'submitted',external_post_url:url,external_post_id:new URL(url).pathname.split('/').filter(Boolean).at(-1),updated_at:new Date().toISOString()})
    .eq('id',job.id).eq('status','processing').select('id').maybeSingle();
   return Response.json(saved.data?{status:'submitted',external_post_url:url}:{error:'Receipt save uncertain'},{status:saved.error||!saved.data?502:200,headers:privateHeaders});
  }
  const dispatch=()=>fetch(root+'/functions/v1/workbook-tutorial-publish',{method:'POST',headers:{Authorization:'Bearer '+key,apikey:key,'Content-Type':'application/json'},body:JSON.stringify({id:b.id}),cache:'no-store',signal:AbortSignal.timeout(60000)});
  async function check(){
   const {data:row}=await db.from('workbook_tutorial_dispatches').select('*').eq('id',job.id).maybeSingle();
   const mode=followUp(row);
   if(!mode||!row)return false;
   if(mode==='youtube'){
    const id=row.external_post_id;
    if(!/^[\w-]{11}$/.test(id)||row.external_post_url!=='https://www.youtube.com/watch?v='+id)return false;
    const response=await fetch('https://www.googleapis.com/youtube/v3/videos?part=status&id='+id,{headers:await credentials('youtube'),cache:'no-store',signal:AbortSignal.timeout(10000)});
    if(!response.ok)return false;
    const video=(await response.json()).items?.[0];
    if(video?.id!==id||video.status?.privacyStatus!=='public'||video.status?.uploadStatus!=='processed')return true;
    await db.from('workbook_tutorial_dispatches').update({status:'published',updated_at:new Date().toISOString()}).eq('id',job.id).eq('status','submitted').eq('external_post_id',id);
    return false;
   }
   if(mode==='resume'){
    const current=await readyTutorialMedia(db,root,row.tutorial_id,'video');
    if(current.public_url!==row.video_url)return false;
   }
   const result=await dispatch();
   return result.ok&&['processing','submitted'].includes((await result.json()).status);
  }
  function scheduleChecks(){
   after(async()=>{
    try{
     for(const delay of [15000,30000,45000]){
      await new Promise(resolve=>setTimeout(resolve,delay));
      if(!await check())break;
     }
    }catch{console.warn('Tutorial follow-up requires review',job.id);}
   });
  }
  if(job.platform==='youtube'){
   if(followUp(job)==='youtube'){
    await check();
    const {data}=await db.from('workbook_tutorial_dispatches').select('status').eq('id',job.id).maybeSingle();
    return Response.json({status:data?.status??'submitted'},{headers:privateHeaders});
   }
   const t=await db.from('workbook_tutorial_drafts').select('title,status').eq('id',job.tutorial_id).maybeSingle();
   if(t.error||t.data?.status!=='approved'||!job.approved_at||job.status!=='draft')return Response.json({error:'Approval or reconciliation required'},{status:409,headers:privateHeaders});
   // The submitted URL was pinned when the owner approved the dispatch; never replace it with an older fallback.
   const u=new URL(job.video_url);
   const auth=await credentials('youtube');
   const claim=await db.from('workbook_tutorial_dispatches').update({status:'processing',updated_at:new Date().toISOString()}).eq('id',job.id).eq('status','draft').eq('updated_at',job.updated_at).select('id').maybeSingle();
   if(claim.error||!claim.data)return Response.json({error:'Already claimed'},{status:409,headers:privateHeaders});
   let url:string;
   try{url=await postYoutube(auth,t.data.title.slice(0,100),job.description,u.href);}
   catch{await db.from('workbook_tutorial_dispatches').update({status:'unknown',updated_at:new Date().toISOString()}).eq('id',job.id).eq('status','processing');return Response.json({error:'Reconciliation required'},{status:502,headers:privateHeaders});}
   const saved=await db.from('workbook_tutorial_dispatches').update({status:'submitted',external_post_url:url,external_post_id:new URL(url).searchParams.get('v'),updated_at:new Date().toISOString()}).eq('id',job.id).eq('status','processing').select('id').maybeSingle();
   if(saved.data&&!saved.error)scheduleChecks();
   return Response.json(saved.error||!saved.data?{error:'Receipt save uncertain'}:{status:'submitted',external_post_url:url},{status:saved.error||!saved.data?502:200,headers:privateHeaders});
  }
  const r=await dispatch();
  const result=await r.json();
  if(r.ok&&['processing','submitted'].includes(result.status))scheduleChecks();
  return Response.json({result},{status:r.status,headers:privateHeaders});
 }
 if(b.action==='approve'){
  if(typeof b.id!=='string'||!/^[0-9a-f-]{36}$/i.test(b.id))return Response.json({error:'Invalid ID'},{status:400,headers:privateHeaders});
  const r=await db.from('workbook_tutorial_drafts').update({status:'approved'}).eq('id',b.id).eq('status','draft').select('id').maybeSingle();
  if(r.error||!r.data)return Response.json({error:'Approval unavailable'},{status:409,headers:privateHeaders});
  return Response.json({id:r.data.id},{headers:privateHeaders});
 }
 if(b.workbook_id!=null&&typeof b.workbook_id!=='string')return Response.json({error:'Invalid workbook ID'},{status:400,headers:privateHeaders});
 const workbookId=b.workbook_id?.trim()||null;
 if(workbookId ? !getWorkbook(workbookId) : b.action==='weekly-draft')return Response.json({error:'Invalid or missing workbook ID'},{status:400,headers:privateHeaders});
 const date=typeof b.week_start==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(b.week_start)?new Date(b.week_start+'T00:00:00Z'):null;
 if(!date||!Number.isFinite(date.getTime())||date.getUTCDay()!==1||date.toISOString().slice(0,10)!==b.week_start||typeof b.title!=='string'||!b.title.trim()||b.title.length>200||typeof b.package_text!=='string'||!b.package_text.trim()||b.package_text.length>40000)return Response.json({error:'Invalid tutorial draft'},{status:400,headers:privateHeaders});
 const r=await db.from('workbook_tutorial_drafts').insert({week_start:b.week_start,workbook_id:workbookId,title:b.title.trim(),package_text:b.package_text,status:'draft'}).select('id').single();
 if(r.error?.code==='23505')return Response.json({error:'A draft already exists for this workbook and week'},{status:409,headers:privateHeaders});
 if(r.error)throw Error('seo_tutorial_storage_unavailable');
 return Response.json({id:r.data.id},{status:201,headers:privateHeaders});
}catch(e){return seoError(e);}}
