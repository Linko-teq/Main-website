import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(path){
 const code=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const ctx={exports:{},URL,Date,Intl,Response,AbortSignal,TextEncoder,Set};
 vm.runInNewContext(code,ctx);
 return ctx.exports;
}
const validation=load('lib/seo/workflows.ts');
test('SEO URL validation accepts only Linkoteq canonical pages and trusted platform permalinks',()=>{
 assert.equal(validation.seoPath('/learning/workbooks/steel-beam'),' /learning/workbooks/steel-beam'.trim());
 assert.equal(validation.seoPath('/../../secret'),null);
 assert.equal(validation.seoPath('https://evil.example/'),null);
 assert.equal(validation.searchConsolePath('https://linkoteq.com/tools/w-section/'),'/tools/w-section');
 assert.equal(validation.searchConsolePath('https://www.linkoteq.com/tools/w-section'),'/tools/w-section');
 assert.equal(validation.searchConsolePath('https://evil.example/tools/w-section'),null);
 assert.equal(validation.searchConsolePath('https://www.linkoteq.com/tools/w-section?utm_source=ad'),null);
 assert.equal(validation.publicSocialUrl('https://www.linkedin.com/posts/linkoteq_example','linkedin'),'https://www.linkedin.com/posts/linkoteq_example');
 assert.equal(validation.publicSocialUrl('https://linkedin.com.evil.example/post','linkedin'),null);
 assert.equal(validation.publicSocialUrl('javascript:alert(1)','youtube'),null);
 assert.equal(validation.publicSocialUrl('https://example.com/post','other'),null);
});
test('private SEO workflow schema blocks anonymous and ordinary authenticated database roles',async()=>{
 const {PGlite}=await import('@electric-sql/pglite');
 const db=new PGlite();
 await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');
 await db.exec(fs.readFileSync('supabase/migrations/20261211122000_seo_page_reviews_social_links_tasks.sql','utf8'));
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);
  for(const table of ['seo_page_reviews','seo_social_links','seo_action_items'])
   await assert.rejects(db.query('select * from public.'+table),/permission denied/);
 }
 await db.exec('set role service_role');
 await db.query("insert into public.seo_page_reviews (website_path,primary_query) values ('/tools/snow-load','Canadian snow load calculator')");
 const result=await db.query('select primary_query from public.seo_page_reviews');
 assert.equal(result.rows[0].primary_query,'Canadian snow load calculator');
 await db.close();
});
test('sitemap technical SEO scan rotates a small bounded set and never requests outside Linkoteq',async()=>{
 const {Collector,configuration}=load('supabase/functions/seo-weekly-report/collector.ts');
 const sources=Array.from({length:120},(_,i)=>'<url><loc>https://www.linkoteq.com/learning/workbooks/sample-'+i+'</loc></url>').join('');
 const xml='<urlset>'+sources+'<url><loc>https://evil.example/secret</loc></url></urlset>';
 const seen=[];
 const request=async url=>{
  seen.push(String(url));
  if(String(url).endsWith('/sitemap.xml'))return new Response(xml,{status:200});
  return new Response('<html><head><title>Calculator</title><meta name="description" content="Engineering"><link rel="canonical" href="'+url+'"><meta property="og:title" content="Tool"></head><body><h1>Calculator</h1><img src="x.png"></body></html>',{status:200});
 };
 const result=await new Collector(configuration(()=>undefined),request).technical();
 assert.equal(result.status,'ready');
 assert.equal(result.data.discovered,125);
 assert.equal(result.data.checked,29);
 assert.equal(seen.length,30);
 assert(seen.every(u=>u.startsWith('https://www.linkoteq.com/')));
 assert(result.data.pages.every(p=>p.issues.some(i=>i.startsWith('missing_image_alt:'))));
 assert(result.data.pages.every(p=>p.issues.includes('missing_og_image')));
});
test('owner-only API separates scheduler refresh from editorial mutations',()=>{
 const route=fs.readFileSync('app/api/admin/access-manager/seo/route.ts','utf8');
 assert(route.includes("seoContext(request,!editorial)"));
 assert(route.includes("'create-social-link'"));
 assert(route.includes("'save-page-review'"));
 assert(route.includes("publicSocialUrl"));
 const ui=fs.readFileSync('app/admin/access-manager/SeoWorkspace.tsx','utf8');
 assert(ui.includes('SeoOperations'));
});


test('SEO-001 inventory deduplicates routes, rejects external sitemap URLs and includes future workbook guides',async()=>{
 const source=fs.readFileSync('lib/seo/review-inventory.ts','utf8');
 const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const catalog={workbooks:[{id:'first-workbook',title:'Real Workbook'},{id:'new-workbook',title:'New Workbook'}],workbookPath:(id)=>'/learning/workbooks/'+id};
 const guides={learningResources:[{title:'Real Guide',guideHref:'/learning/real-guide'},{title:'Private',guideHref:undefined}]};
 const mocked={ '@/lib/workbooks/catalog':catalog,'@/lib/learning/catalog':guides,'@/lib/seo/workflows':validation };
 const ctx={exports:{},require:id=>{if(!mocked[id])throw Error(id);return mocked[id];},Map,Set,URL,Date,AbortSignal,fetch:async()=>new Response('<urlset><url><loc>https://www.linkoteq.com/learning/workbooks/new-workbook</loc></url><url><loc>https://www.linkoteq.com/learning/next-guide</loc></url><url><loc>https://evil.example/private</loc></url></urlset>')};
 vm.runInNewContext(code,ctx);
 const {buildSeoReviewInventory,fetchSeoSitemapUrls}=ctx.exports;
 const fetched=await fetchSeoSitemapUrls();
 assert.equal(fetched.status,'ready');
 const rows=buildSeoReviewInventory([{slug:'published-article',title:'Published'},{slug:'Invalid URL!',title:'No'}],fetched.urls);
 const paths=rows.map(x=>x.path);
 assert(paths.includes('/learning/workbooks/new-workbook'));
 assert(paths.includes('/learning/real-guide'));
 assert(paths.includes('/learning/next-guide'));
 assert(paths.includes('/blog/published-article'));
 assert(!paths.some(x=>x.includes('evil.example')||x.includes('Invalid')));
 assert.equal(paths.length,new Set(paths).size);
});

test('SEO-001 review queue remains owner-only and never marks discoveries approved',()=>{
 const route=fs.readFileSync('app/api/admin/access-manager/seo/route.ts','utf8');
 assert(route.includes("'sync-review-queue'"));
 assert(route.includes("seoContext(request,!editorial)"));
 assert(route.includes("ignoreDuplicates:true"));
 assert(route.includes("seo_review_readback_incomplete"));
 assert(route.includes("({website_path})"));
 assert(!route.includes("review_status:'approved'"));
 const workspace=fs.readFileSync('app/admin/access-manager/SeoWorkspace.tsx','utf8');
 assert(workspace.includes("action:'sync-review-queue'"));
 assert(workspace.includes('reviewCoverage'));
 assert(workspace.includes('state.reports.map'));
});


test('SEO-001 server-only GSC inspection validates host and retains Google evidence without inventing statuses',async()=>{
 const {Collector,configuration}=load('supabase/functions/seo-weekly-report/collector.ts');
 const requests=[];
 const request=async (url,init)=>{
  requests.push({url,body:JSON.parse(init.body)});
  return Response.json({inspectionResult:{indexStatusResult:{verdict:'PASS',coverageState:'Submitted and indexed',lastCrawlTime:'2026-12-22T09:00:00Z',googleCanonical:'https://www.linkoteq.com/learning/guide-a',userCanonical:'https://www.linkoteq.com/learning/guide-a',robotsTxtState:'ALLOWED',pageFetchState:'SUCCESSFUL'}}});
 };
 const collector=new Collector(configuration(()=>undefined),request);
 collector.token=async()=> 'test-token';
 const result=await collector.inspect('https://www.linkoteq.com/learning/guide-a');
 assert.equal(result.verdict,'PASS');
 assert.equal(result.googleCanonical,result.userCanonical);
 assert.equal(requests.length,1);
 assert.equal(requests[0].url,'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect');
 assert.equal(requests[0].body.siteUrl,'sc-domain:linkoteq.com');
 await assert.rejects(collector.inspect('https://evil.example/private'),/google_url_invalid/);
 await assert.rejects(collector.inspect('https://www.linkoteq.com/learning/guide-a?private=true'),/google_url_invalid/);
 assert.equal(requests.length,1);
 const edge=fs.readFileSync('supabase/functions/seo-weekly-report/index.ts','utf8');
 assert(edge.indexOf("authorization!==`Bearer ${key}`")<edge.indexOf("typeof b.inspectUrl==='string'"));
 const api=fs.readFileSync('app/api/admin/access-manager/seo/route.ts','utf8');
 assert(api.includes("'inspect-url'"));
 assert(api.includes("seoContext(request,!editorial)"));
});
