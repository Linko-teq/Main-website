import {assetId,newsError,newsHeaders,newsOwner} from '@/lib/news/server';
import {externalPublicationUrl} from '@/lib/news/policy';
import {credentials,deleteRedditVideo,deleteYoutubeVideo} from '@/lib/news/video-networks';
export const maxDuration=300;
export async function POST(req:Request){
 try{
  const {db,root,key}=await newsOwner(req),b=await req.json(),asset=assetId(b.assetId);
  const destination=String(b.destination||''),standard=destination==='instagram'||destination==='facebook'||destination==='linkedin';
  const kind=b.kind===undefined?'video':b.kind;
  if(!['image','video'].includes(kind)||kind==='image'&&!standard)throw Error('invalid_destination');
  if(!standard&&destination!=='youtube'&&!/^r\/[a-z0-9_]{2,21}$/.test(destination))throw Error('invalid_destination');
  if(!['delete-direct','confirm-deleted'].includes(b.action)||b.approved!==true)throw Error('publish_approval_required');
  if(typeof b.expectedUrl!=='string')throw Error('invalid_publication_url');
  // No external write until the atomic history/reset migration is available.
  const check=await db.from(kind==='image'?'news_image_replacement_history':'news_video_replacement_history').select('id').limit(0);
  if(check.error)throw Error('publish_replacement_unavailable');
  const lookup=standard?
   await db.from('news_manual_dispatches').select('id,status,external_post_url').eq('asset_id',asset).eq('platform',destination).eq('kind',kind).maybeSingle():
   await db.from('news_video_destinations').select('status,post_url').eq('asset_id',asset).eq('destination',destination).maybeSingle();
  if(lookup.error||!lookup.data)throw Error('publish_replacement_changed');
  const job=lookup.data as {id?:string;status:string;external_post_url?:string;post_url?:string};
  const existingUrl=standard?job.external_post_url:job.post_url;
  if(!existingUrl||existingUrl!==b.expectedUrl||!(standard?['published','submitted'].includes(job.status):job.status==='submitted'))throw Error('publish_replacement_changed');
  if(standard&&!externalPublicationUrl(destination,existingUrl))throw Error('invalid_publication_url');
  if(!standard){
   const u=new URL(existingUrl);
   if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('invalid_publication_url');
   if(destination==='youtube'){
    if(!['youtube.com','www.youtube.com','youtu.be'].includes(u.hostname))throw Error('invalid_publication_url');
   }else if(!['reddit.com','www.reddit.com'].includes(u.hostname)||!u.pathname.toLowerCase().startsWith('/'+destination+'/comments/'))throw Error('invalid_publication_url');
  }
  if(b.action==='delete-direct'){
   if(standard){
    const response=await fetch(root+'/functions/v1/news-manual-publish',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({action:kind==='image'?'delete-image-post':'delete-video-post',id:job.id,expectedUrl:existingUrl}),signal:AbortSignal.timeout(180000)});
    const outcome=await response.json().catch(()=>null);
    if(!response.ok||outcome?.deleted!==true)throw Error('publish_delete_unconfirmed');
   }else if(destination==='youtube')await deleteYoutubeVideo(await credentials('youtube'),existingUrl);
   else await deleteRedditVideo(await credentials('reddit'),destination,existingUrl);
  }
  // Only a verified API receipt or explicit owner attestation may release the old publication claim.
  const reset=await db.rpc(kind==='image'?'news_reset_deleted_image':'news_reset_deleted_video',{p_asset:asset,p_destination:destination,p_old_url:existingUrl,p_method:b.action==='delete-direct'?'direct':'owner_confirmed'});
  if(reset.error)throw Error('publish_replacement_unconfirmed');
  return Response.json({reset:true},{headers:newsHeaders});
 }catch(e){return newsError(e);}
}
