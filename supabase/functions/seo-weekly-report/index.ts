import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import {createClient} from 'npm:@supabase/supabase-js@2.57.4';
import {Collector,configuration,connectionStatus,periods,recommendations} from './collector.ts';
const root=Deno.env.get('SUPABASE_URL')!,key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db=createClient(root,key,{auth:{persistSession:false}}),config=configuration(n=>Deno.env.get(n));
/** Existing weekly SEO execution: automatically reconcile new production sitemap URLs as pending review intake. */
async function reconcileReviewIntake(){
 try{
  const response=await fetch('https://www.linkoteq.com/sitemap.xml',{redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error('seo_sitemap_unavailable');
  const xml=(await response.text()).slice(0,2_000_000);
  if(!xml.includes('<urlset')||!xml.includes('</urlset>'))throw Error('seo_sitemap_invalid');
  const paths=new Set<string>();
  for(const m of xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)){
   try{
    const url=new URL(m[1].trim());
    if(url.origin!=='https://www.linkoteq.com'||url.search||url.hash||url.pathname.includes('//')||url.pathname.includes('..'))continue;
    const path=url.pathname.replace(/\/+$/,'')||'/';
    if(/^\/(?:learning|blog|tools|knowledge|news|modules)(?:\/|$)/.test(path)&&path.length<=300)paths.add(path);
   }catch{}
  }
  if(!paths.size)throw Error('seo_review_inventory_empty');
  const values=[...paths].map(website_path=>({website_path}));
  for(let i=0;i<values.length;i+=100){
   const saved=await db.from('seo_page_reviews').upsert(values.slice(i,i+100),{onConflict:'website_path',ignoreDuplicates:true});
   if(saved.error)throw Error('seo_review_intake_write_failed');
  }
  let recorded=0;
  for(let i=0;i<values.length;i+=100){
   const checked=await db.from('seo_page_reviews').select('website_path').in('website_path',values.slice(i,i+100).map(v=>v.website_path));
   if(checked.error||checked.data?.length!==values.slice(i,i+100).length)throw Error('seo_review_intake_readback_failed');
   recorded+=checked.data.length;
  }
  return {status:'ready' as const,data:{eligible:paths.size,persisted:recorded,origin:'live_sitemap',reviewed:0,
   note:'Pending intake only. This does not confer editorial review, release status or Google indexing.'}};
 }catch(e){return {status:'unavailable' as const,error:e instanceof Error?e.message:'seo_review_intake_failed'};}
}
Deno.serve(async(req:Request)=>{
 if(req.method!=='POST')return Response.json({error:'POST_only'},{status:405});
 const authorization=req.headers.get('authorization')||'';
 if(authorization!==`Bearer ${key}`){try{
  const claims=JSON.parse(atob(authorization.slice(7).split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
  if(!authorization.startsWith('Bearer ')||claims.role!=='service_role')throw Error();
  const r=await fetch(root+'/rest/v1/seo_weekly_reports?select=period_start&limit=0',{method:'HEAD',headers:{apikey:key,Authorization:authorization},signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();
 }catch{return Response.json({error:'forbidden'},{status:403});}}
 const b=await req.json().catch(()=>({}));if(b.health===true)return Response.json({connections:connectionStatus(config)});
 if(typeof b.inspectUrl==='string'){
  if(b.inspectUrl.length>300||!/^https:\/\/www\.linkoteq\.com\/[a-zA-Z0-9/_-]*$/.test(b.inspectUrl)||b.inspectUrl.includes('//',8)||b.inspectUrl.includes('..'))return Response.json({error:'inspection_url_invalid'},{status:400});
  try{return Response.json({status:'ready',inspection:await new Collector(config).inspect(b.inspectUrl)},{headers:{'Cache-Control':'no-store'}});}
  catch(e){return Response.json({error:e instanceof Error&&/^google_[a-z_]+$/.test(e.message)?e.message:'google_inspection_unavailable'},{status:503});}
 }

 const period=periods(),claim=await db.rpc('seo_claim_report',{start_date:period.start,end_date:period.end});
 if(claim.error)return Response.json({error:'report_database_unavailable'},{status:503});
 if(!claim.data)return Response.json({status:'already_running_or_recent'});
 try{
  const collector=new Collector(config);const [google,technical,reviewIntake]=await Promise.all([collector.google(),collector.technical(),reconcileReviewIntake()]);
  const sources={...google,technical,reviewIntake},status=Object.values(sources).every(s=>s.status==='ready')?'complete':'partial';
  const report={period_start:period.start,period_end:period.end,status,sources,recommendations:recommendations(sources),generated_at:new Date().toISOString(),updated_at:new Date().toISOString()};
  const saved=await db.from('seo_weekly_reports').update(report).eq('period_start',period.start);if(saved.error)throw Error();
  return Response.json({status,period_start:period.start});
 }catch{await db.from('seo_weekly_reports').update({status:'failed',updated_at:new Date().toISOString()}).eq('period_start',period.start);return Response.json({error:'report_collection_failed'},{status:503});}
});
