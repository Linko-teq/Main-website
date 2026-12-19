import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import {createClient} from 'npm:@supabase/supabase-js@2.57.4';
import {configuration,missing,DirectPublisher} from '../news-manual-publish/direct.ts';
import {WindsorPublisher,fallbackAllowed,windsorPermalink} from '../news-manual-publish/windsor.ts';
import type {Network,Job,State} from '../news-manual-publish/direct.ts';
const root=Deno.env.get('SUPABASE_URL')!,key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db=createClient(root,key,{auth:{persistSession:false}});
const config=configuration(n=>Deno.env.get(n)),publisher=new DirectPublisher(config);
const windsor=new WindsorPublisher(Deno.env.get('WINDSOR_API_KEY')||'');
const reply=(body:unknown,status=200)=>Response.json(body,{status});
Deno.serve(async req=>{
 if(req.method!=='POST')return reply({error:'POST_only'},405);
 // A rotated, still-valid service JWT may differ from the runtime's default key.
 // Verify both its role and its signature/authorization at PostgREST, never just decode it.
 const authorization=req.headers.get('authorization')||'';
 if(authorization!==`Bearer ${key}`){
  try{
   const token=authorization.startsWith('Bearer ')?authorization.slice(7):'';
   const claims=JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
   if(claims.role!=='service_role')return reply({error:'forbidden'},403);
   const verified=await fetch(root+'/rest/v1/workbook_tutorial_dispatches?select=id&limit=0',{method:'HEAD',headers:{apikey:key,Authorization:authorization},signal:AbortSignal.timeout(10000)});
   if(!verified.ok)return reply({error:'forbidden'},403);
  }catch{return reply({error:'forbidden'},403);}
 }
 const b=await req.json().catch(()=>({}));
 if(typeof b.id!=='string'||!/^[0-9a-f-]{36}$/i.test(b.id))return reply({error:'invalid_dispatch'},400);
 const {data:d,error}=await db.from('workbook_tutorial_dispatches').select('*').eq('id',b.id).maybeSingle();
 if(error||!d)return reply({error:'dispatch_unavailable'},404);
 if(!['linkedin','facebook','instagram'].includes(d.platform))return reply({error:'connection_pending'},503);
 const platform=d.platform as Network,job:Job={platform,kind:'video',description:d.description,hashtags:''};
 const useWindsor=missing(config,platform).length>0&&config.enabled&&windsor.configured();
 if(missing(config,platform).length&&!useWindsor)return reply({error:'connection_pending'},503);
 // Probe a missing native provider before claiming the one-shot dispatch.
 if(useWindsor&&!await windsor.available(job))return reply({error:'connection_pending'},503);
 const {data:t}=await db.from('workbook_tutorial_drafts').select('status').eq('id',d.tutorial_id).maybeSingle();
 if(t?.status!=='approved'||!d.approved_at)return reply({error:'approval_required'},403);
 if(d.external_post_id&&['submitted','published','unknown'].includes(d.status)){
  const url=d.provider_state?.provider==='windsor'?(windsorPermalink(platform,d.external_post_id)||await publisher.permalink(job,d.external_post_id)):await publisher.permalink(job,d.external_post_id);
  if(url)await db.from('workbook_tutorial_dispatches').update({status:'published',external_post_url:url,updated_at:new Date().toISOString()}).eq('id',d.id);
  return reply({status:url?'published':d.status,external_post_url:url});
 }
 const resume=d.status==='processing'&&d.provider_state?.phase==='waiting-media';
 if(d.status!=='draft'&&!resume)return reply({error:'reconciliation_required'},409);
 let url:string;
 try{const u=new URL(d.video_url);if(u.origin!==new URL(root).origin||u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!u.pathname.startsWith('/storage/v1/object/public/blog-media/workbook-tutorials/'+d.tutorial_id+'/'))throw Error();url=u.href;await publisher.videoSize(url);}catch{return reply({error:'invalid_video'},400);}
 const {data:claim}=await db.from('workbook_tutorial_dispatches').update({status:'processing',provider_state:{...d.provider_state,phase:'checking'},updated_at:new Date().toISOString()}).eq('id',d.id).eq('status',d.status).eq('updated_at',d.updated_at).select('id').maybeSingle();
 if(!claim)return reply({error:'already_claimed'},409);
 async function persist(state:State){const r=await db.from('workbook_tutorial_dispatches').update({provider_state:state,updated_at:new Date().toISOString()}).eq('id',d.id).eq('status','processing');if(r.error)throw Error('state_save_failed');}
 let id:string|null=null,provider:'direct'|'windsor'='direct';
 let state:State=resume?d.provider_state:{phase:'preparing'};
 async function sendWindsor(){
  provider='windsor';
  id=await windsor.publish(job,[url],persist);
 }
 try{
  if(useWindsor){await sendWindsor();}
  else {
   try{
    state=resume?d.provider_state:await publisher.prepare(job,[url],persist);
    if(!await publisher.ready(job,state)){await persist({...state,phase:'waiting-media',provider:'direct'});return reply({status:'processing'});}
    await persist({...state,phase:'publishing',provider:'direct'});
    id=await publisher.publish(job,[url],state);
   }catch(e){
    // Fallback only for a definitive permission rejection, not a timeout or ambiguous result.
    if(!id&&fallbackAllowed(e)&&windsor.configured())await sendWindsor();else throw e;
   }
  }
  const r=await db.from('workbook_tutorial_dispatches')
   .update({status:'submitted',provider_state:{...state,phase:'sent',provider,external_id:id},external_post_id:id,updated_at:new Date().toISOString()})
   .eq('id',d.id).eq('status','processing');
  if(r.error)throw Error('receipt_save_failed');
  const link=provider==='windsor'?(windsorPermalink(platform,id!)||await publisher.permalink(job,id!)):await publisher.permalink(job,id!);
  if(link)await db.from('workbook_tutorial_dispatches').update({status:'published',external_post_url:link,updated_at:new Date().toISOString()}).eq('id',d.id);
  return reply({status:link?'published':'submitted',provider,external_post_id:id,external_post_url:link});
 }catch{
  // Never retry an uncertain provider write. Manual reconciliation must precede another dispatch.
  await db.from('workbook_tutorial_dispatches').update({status:'unknown',provider_state:{...state,provider,phase:'unknown'},...(id?{external_post_id:id}:{}),updated_at:new Date().toISOString()}).eq('id',d.id).eq('status','processing');
  return reply({status:'unknown',provider,error:'reconciliation_required'},502);
 }
});
