import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {openOAuth} from './youtube-oauth-crypto';
async function youtubeRefreshToken(){
 if(process.env.YOUTUBE_OAUTH_STORE_ENABLED!=='true')return setting('YOUTUBE_REFRESH_TOKEN');
 const db=createClient(setting('NEXT_PUBLIC_SUPABASE_URL'),setting('SUPABASE_SERVICE_ROLE_KEY'),{auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await db.from('youtube_oauth_credentials').select('refresh_ciphertext,channel_id').eq('slot','youtube').maybeSingle();
 if(error)throw Error('publish_oauth_storage_unavailable');
 if(!data)throw Error('publish_reconnect_required');
 if(data.channel_id!==setting('YOUTUBE_CHANNEL_ID'))throw Error('publish_account_mismatch');
 return openOAuth(data.refresh_ciphertext,'youtube:'+data.channel_id);
}
const redditRoot='https://oauth.reddit.com';
const userAgent='web:com.linkoteq.news:v1 (by /u/Linkoteq)';
function setting(name:string){
 const value=process.env[name];
 if(!value)throw Error('publish_account_not_connected');
 return value;
}
async function request(url:string,init:RequestInit={}){
 return fetch(url,{...init,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(90000)});
}
export async function credentials(network:'youtube'|'reddit'){
 const reddit=network==='reddit', prefix=reddit?'REDDIT':'YOUTUBE';
 const id=setting(prefix+'_CLIENT_ID'),secret=setting(prefix+'_CLIENT_SECRET');
 const form=new URLSearchParams({grant_type:'refresh_token',refresh_token:reddit?setting(prefix+'_REFRESH_TOKEN'):await youtubeRefreshToken()});
 const headers:Record<string,string>={};
 if(reddit){headers.Authorization='Basic '+Buffer.from(id+':'+secret).toString('base64');headers['User-Agent']=userAgent;}
 else{form.set('client_id',id);form.set('client_secret',secret);}
 const res=await request(reddit?'https://www.reddit.com/api/v1/access_token':'https://oauth2.googleapis.com/token',{method:'POST',headers,body:form});
 const payload=await res.json().catch(()=>null);
 const token=payload?.access_token;
 if(!res.ok||typeof token!=='string'||!token){
  const reason=payload?.error;
  if(!reddit){
   if(reason==='invalid_grant')throw Error('publish_reconnect_required');
   if(reason==='invalid_client'||reason==='unauthorized_client')throw Error('publish_oauth_client_rejected');
   if(reason==='invalid_scope')throw Error('publish_oauth_scope_invalid');
   if(res.status===429||res.status>=500)throw Error('publish_oauth_temporarily_unavailable');
   throw Error('publish_oauth_token_response_invalid');
  }
  throw Error('publish_reconnect_required');
 }
 if(!reddit&&typeof payload.scope==='string'&&!payload.scope.split(/\s+/).some((s:string)=>['https://www.googleapis.com/auth/youtube.upload','https://www.googleapis.com/auth/youtube','https://www.googleapis.com/auth/youtube.force-ssl','https://www.googleapis.com/auth/youtubepartner'].includes(s)))throw Error('publish_oauth_scope_invalid');
 const auth={Authorization:'Bearer '+token,...(reddit?{'User-Agent':userAgent}:{})};
 const identity=await request(reddit?redditRoot+'/api/v1/me':'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',{headers:auth});
 const data=await identity.json();
 const name=reddit?data.name:data.items?.[0]?.snippet?.customUrl;
 if(!identity.ok){const reason=data.error?.errors?.[0]?.reason;throw Error(reason==='quotaExceeded'?'publish_quota_exceeded':identity.status===403?'publish_api_permission_denied':'publish_identity_check_failed');}
 if(!reddit&&process.env.YOUTUBE_CHANNEL_ID ? data.items?.length!==1||data.items[0].id!==process.env.YOUTUBE_CHANNEL_ID : name?.toLowerCase()!==(reddit?'linkoteq':'@linkoteq'))throw Error('publish_account_mismatch');
 return auth;
}
type Headers=Awaited<ReturnType<typeof credentials>>;
export async function communities(auth:Headers){
 const names=new Set<string>(),seen=new Set<string>();let after='';
 do{
  const response=await request(redditRoot+'/subreddits/mine/subscriber?limit=100&after='+encodeURIComponent(after),{headers:auth});
  const data=(await response.json()).data;
  if(!response.ok||!Array.isArray(data?.children))throw Error('publish_memberships_unavailable');
  for(const item of data.children){const name=item.data?.display_name;if(typeof name==='string'&&/^[A-Za-z0-9_]{2,21}$/.test(name)&&!name.startsWith('u_'))names.add(name);}
  after=data.after||'';
  if(after&&seen.has(after))throw Error('publish_memberships_unavailable');
  seen.add(after);
 }while(after);
 return [...names].sort();
}
export async function checkCommunity(auth:Headers,name:string){
 const res=await request(redditRoot+'/r/'+name+'/about',{headers:auth});
 const data=(await res.json()).data;
 if(!res.ok||!data?.user_is_subscriber||data.user_is_banned||data.submission_type==='self'||data.subreddit_type==='archived')throw Error('publish_community_unavailable');
}
export class Rejection extends Error {}
export async function postReddit(auth:Headers,name:string,title:string,url:string){
 const res=await request(redditRoot+'/api/submit',{method:'POST',headers:auth,body:new URLSearchParams({api_type:'json',kind:'link',sr:name,title,url,resubmit:'false'})});
 if([400,401,403,429].includes(res.status))throw new Rejection('reddit_http_'+res.status);
 const data=(await res.json()).json;
 if(Array.isArray(data?.errors)&&data.errors.length)throw new Rejection('reddit_'+String(data.errors[0][0]).replace(/[^A-Z_]/g,'').slice(0,60));
 const id=data?.data?.id;
 if(!res.ok||typeof id!=='string'||! /^[a-z0-9]+$/.test(id))throw Error('receipt_missing');
 return 'https://www.reddit.com/r/'+name+'/comments/'+id+'/';
}
export async function postYoutube(auth:Headers,title:string,description:string,url:string){
 const file=await request(url);
 if(!file.ok||!file.body)throw new Rejection('video_unavailable');
 const start=await request('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',{method:'POST',headers:{...auth,'Content-Type':'application/json','X-Upload-Content-Type':'video/mp4'},body:JSON.stringify({snippet:{title,description,categoryId:'28'},status:{privacyStatus:'public'}})});
 const location=start.headers.get('location');
 if(!start.ok||!location)throw new Rejection('youtube_upload_session_'+start.status);
 const endpoint=new URL(location);
 if(endpoint.protocol!=='https:'||!['www.googleapis.com','youtube.googleapis.com'].includes(endpoint.hostname))throw new Rejection('youtube_upload_location');
 const bytes=await file.arrayBuffer();
 const sent=await request(endpoint.href,{method:'PUT',headers:{'Content-Type':'video/mp4'},body:bytes});
 if([400,401,403,429].includes(sent.status))throw new Rejection('youtube_http_'+sent.status);
 const id=(await sent.json()).id;
 if(!sent.ok||typeof id!=='string'||! /^[\w-]{11}$/.test(id))throw Error('receipt_missing');
 return 'https://www.youtube.com/watch?v='+id;
}

export async function connectionStatus(network:'youtube'|'reddit'){
 const prefix=network.toUpperCase();
 const stored=network==='youtube'&&process.env.YOUTUBE_OAUTH_STORE_ENABLED==='true';
 const missing=(stored?['CLIENT_ID','CLIENT_SECRET','CHANNEL_ID','OAUTH_ENCRYPTION_KEY']:['CLIENT_ID','CLIENT_SECRET','REFRESH_TOKEN']).filter(k=>!process.env[prefix+'_'+k]);
 if(missing.length)return {configured:false,verified:false,missing,error:'publish_account_not_connected'};
 try{await credentials(network);return {configured:true,verified:true,missing:[]};}
 catch(e){const allowed=['publish_reconnect_required','publish_oauth_storage_unavailable','publish_oauth_client_rejected','publish_oauth_scope_invalid','publish_oauth_temporarily_unavailable','publish_oauth_token_response_invalid','publish_quota_exceeded','publish_api_permission_denied','publish_identity_check_failed','publish_account_mismatch'];const message=e instanceof Error?e.message:'';return {configured:true,verified:false,missing:[],error:allowed.includes(message)?message:'publish_connection_check_failed'};}
}

export async function deleteYoutubeVideo(auth:Headers,postUrl:string){
 const u=new URL(postUrl),id=u.searchParams.get('v');
 if(u.protocol!=='https:'||!['youtube.com','www.youtube.com'].includes(u.hostname)||u.pathname!=='/watch'||u.username||u.password||u.port||!id||! /^[\w-]{11}$/.test(id))throw Error('publish_delete_manual_required');
 const channel=setting('YOUTUBE_CHANNEL_ID');
 const lookup=await request('https://www.googleapis.com/youtube/v3/videos?part=snippet&id='+encodeURIComponent(id),{headers:auth});
 const data=await lookup.json().catch(()=>null);
 if(!lookup.ok||data?.items?.length!==1||data.items[0].id!==id||data.items[0].snippet?.channelId!==channel)throw Error('publish_delete_manual_required');
 const deleted=await request('https://www.googleapis.com/youtube/v3/videos?id='+encodeURIComponent(id),{method:'DELETE',headers:auth});
 if(deleted.status!==204)throw Error('publish_delete_unconfirmed');
}
export async function deleteRedditVideo(auth:Headers,destination:string,postUrl:string){
 const u=new URL(postUrl),m=u.pathname.match(/^\/r\/([a-zA-Z0-9_]{2,21})\/comments\/([a-z0-9]+)\/?$/);
 if(u.protocol!=='https:'||!['reddit.com','www.reddit.com'].includes(u.hostname)||u.username||u.password||u.port||!m||'r/'+m[1].toLowerCase()!==destination)throw Error('publish_delete_manual_required');
 const id='t3_'+m[2],info=async()=>{
  const r=await request(redditRoot+'/api/info?id='+encodeURIComponent(id),{headers:auth});
  const b=await r.json().catch(()=>null);if(!r.ok||!Array.isArray(b?.data?.children))throw Error('publish_delete_unconfirmed');return b.data.children;
 };
 const before=await info();
 if(before.length!==1||before[0].data?.name!==id||before[0].data?.author?.toLowerCase()!=='linkoteq'||before[0].data?.subreddit?.toLowerCase()!==m[1].toLowerCase())throw Error('publish_delete_manual_required');
 const deleted=await request(redditRoot+'/api/del',{method:'POST',headers:auth,body:new URLSearchParams({id})});
 if(!deleted.ok)throw Error('publish_delete_unconfirmed');
 const after=await info();if(after.length!==0&&!(after.length===1&&after[0].data?.author==='[deleted]'))throw Error('publish_delete_unconfirmed');
}
