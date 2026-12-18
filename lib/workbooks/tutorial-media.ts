import {jpegDimensions,videoSignature} from '@/lib/news/policy';

export const tutorialIdPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export type TutorialMediaKind='video'|'thumbnail';
export type TutorialMedia={id:string;tutorial_id:string;kind:TutorialMediaKind;status:'uploading'|'ready'|'removed';storage_path:string;public_url:string;filename:string;byte_size:number;created_at:string};

export function tutorialMediaPath(tutorialId:string,mediaId:string,kind:TutorialMediaKind){
 if(!tutorialIdPattern.test(tutorialId)||!tutorialIdPattern.test(mediaId))throw Error('tutorial_invalid_media');
 return `workbook-tutorials/${tutorialId}/${mediaId}.${kind==='video'?'mp4':'jpg'}`;
}
export function tutorialMediaPublicUrl(root:string,tutorialId:string,url:string,kind:TutorialMediaKind){
 try{
  const u=new URL(url),base=new URL(root);
  return u.protocol==='https:'&&u.origin===base.origin&&!u.username&&!u.password&&!u.search&&!u.hash&&
   u.pathname.startsWith(`/storage/v1/object/public/blog-media/workbook-tutorials/${tutorialId}/`)&&
   u.pathname.endsWith(kind==='video'?'.mp4':'.jpg');
 }catch{return false;}
}
export async function latestTutorialMedia(db:any,tutorialId:string,kind:TutorialMediaKind):Promise<TutorialMedia|null>{
 const {data,error}=await db.from('workbook_tutorial_media')
  .select('id,tutorial_id,kind,status,storage_path,public_url,filename,byte_size,created_at')
  .eq('tutorial_id',tutorialId).eq('kind',kind)
  .order('created_at',{ascending:false}).order('id',{ascending:false})
  .limit(1).maybeSingle();
 if(error)throw Error('tutorial_media_storage_unavailable');
 return data as TutorialMedia|null;
}
export async function readyTutorialMedia(db:any,root:string,tutorialId:string,kind:TutorialMediaKind){
 const media=await latestTutorialMedia(db,tutorialId,kind);
 if(!media||media.status!=='ready'||!tutorialMediaPublicUrl(root,tutorialId,media.public_url,kind)||
    media.storage_path!==tutorialMediaPath(tutorialId,media.id,kind))throw Error('tutorial_media_not_ready');
 return media;
}
export function validateTutorialMedia(kind:TutorialMediaKind,bytes:Uint8Array){
 if(kind==='video'){
  if(!videoSignature(bytes))throw Error('tutorial_invalid_mp4');
 }else{
  const dimensions=jpegDimensions(bytes);
  if(dimensions.width!==1280||dimensions.height!==720)throw Error('tutorial_invalid_thumbnail_dimensions');
 }
}
