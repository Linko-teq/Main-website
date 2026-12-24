import {createClient} from '@supabase/supabase-js';
import {requireCommandCenterOwner} from '@/lib/command-center/server';
export const newsHeaders={'Cache-Control':'private, no-store',Vary:'Authorization'};
export async function newsOwner(request:Request) {
 await requireCommandCenterOwner(request.headers.get('authorization'));
 const root=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!root||!key)throw Error('news_server_not_configured');
 return {db:createClient(root,key,{auth:{persistSession:false,autoRefreshToken:false}}),root,key};
}
export function assetId(value:unknown): string {if(typeof value!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value))throw Error('invalid_asset');return value;}
// The newest attempt, including an unfinished one, invalidates older media for new sends.
export async function selectedNewsVideo(db:Awaited<ReturnType<typeof newsOwner>>['db'],id:string,mediaId:unknown){
 const selected=assetId(mediaId);
 const {data,error}=await db.from('news_workspace_media').select('id,status,byte_size,public_url').eq('asset_id',id).eq('kind','video').eq('slot',0).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1).maybeSingle();
 if(error||!data||data.id!==selected||data.status!=='ready'||!data.byte_size||data.byte_size>80*1024*1024)throw Error('media_video_selection_required');
 return data;
}
export async function github(path:string, method='GET',body?:unknown) {
 const tokens=[process.env.COMMAND_CENTER_GITHUB_WRITE_TOKEN,process.env.GPT7_GITHUB_TOKEN,process.env.WORKBOOK_GITHUB_TOKEN].map(v=>v?.trim()).filter((v):v is string=>!!v);
 if(!tokens.length)throw Error('github_media_token_missing');
 for(const token of [...new Set(tokens)]){
  const r=await fetch('https://api.github.com/repos/Linko-teq/Main-website'+path,{method,headers:{Authorization:`Bearer ${token}`,Accept:'application/vnd.github+json','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',signal:AbortSignal.timeout(90000)}).catch(()=>{throw Error('github_media_result_unknown');});
  if(r.status===403&&r.headers.get('x-ratelimit-remaining')==='0')throw Error('github_media_rate_limited');
  if([401,403,404].includes(r.status))continue;
  if(method==='PATCH'&&r.status===409)throw Error('github_branch_advanced');
  if(method==='PATCH'&&r.status===422){
   const detail=await r.text().catch(()=>'');
   throw Error(/not a fast.forward|reference update failed/i.test(detail)?'github_branch_advanced':'github_branch_update_rejected');
  }
  if(!r.ok)throw Error('github_media_request_failed');
  return r.status===204?{}:r.json();
 }
 throw Error('github_media_write_denied');
}
export async function commitNewsFiles(files:{path:string;content:string}[]) {
 // Each upload has a unique immutable path. Rebase once if another upload advances main.
 const blobs=await Promise.all(files.map(async f=>({path:f.path,mode:'100644',type:'blob',sha:(await github('/git/blobs','POST',{encoding:'base64',content:f.content})).sha})));
 for(let attempt=0;attempt<2;attempt++){
 const ref=await github('/git/ref/heads/main'),head=await github('/git/commits/'+ref.object.sha);
 const tree=await github('/git/trees','POST',{base_tree:head.tree.sha,tree:blobs});
 const commit=await github('/git/commits','POST',{message:'Upload owner-provided news media',tree:tree.sha,parents:[ref.object.sha]});
 try{await github('/git/refs/heads/main','PATCH',{sha:commit.sha,force:false});return commit.sha;}catch(error){
  if(!(error instanceof Error)||error.message!=='github_branch_advanced')throw error;
  if(attempt===1)throw Error('github_branch_advanced_retry_finalize');
 }
 }throw Error('github_media_request_failed');
}
export function newsError(error:unknown){
 const message=error instanceof Error?error.message:'';
 const safe=/^(authentication_required|forbidden|invalid_[a-z_]+|description_length_invalid|jpeg_or_mp4_required|real_jpeg_required|real_mp4_required|image_[a-z_]+|jpeg_dimensions_missing|upload_[a-z_]+|uploaded_file_unavailable|github_[a-z_]+|draft_[a-z_]+|publish_[a-z_]+|media_[a-z_]+|publication_[a-z_]+|news_server_not_configured|youtube_account_not_verified|existing_publication_requires_reconciliation)$/.test(message)?message:'news_request_failed';
 return Response.json({error:safe},{status:safe==='authentication_required'?401:safe==='forbidden'?403:400,headers:newsHeaders});
}
