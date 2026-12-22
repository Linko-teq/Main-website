import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {zipSync,unzipSync} from 'fflate';
import ts from 'typescript';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const compiled=ts.transpileModule(read('lib/news/policy.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const ctx={exports:{},URL};vm.runInNewContext(compiled,ctx);const policy=ctx.exports;
test('news captions preserve readable line breaks, deduplicate hashtags and enforce each network limit',()=>{
 assert.equal(policy.captionParts('line one\\nline two','#BIM #BIM #مهندسی'),'line one\nline two\n\n#BIM #مهندسی');
 assert.throws(()=>policy.validateCopy('instagram','x'.repeat(2200),'#BIM'));
 assert.equal(policy.validateCopy('linkedin','x'.repeat(2200),'#BIM').length,2206);
});
test('media and publication URLs reject foreign origins, credentials and profile URLs',()=>{
 const root='https://example.supabase.co';
 assert.equal(policy.publicNewsMedia(root+'/storage/v1/object/public/blog-media/news-command-center/id/a.jpg',root),true);
 assert.equal(policy.publicNewsMedia('https://evil.test/storage/v1/object/public/blog-media/news-command-center/a',root),false);
 for(const url of ['https://www.instagram.com/linkoteq','https://instagram.com.evil.test/p/123','https://user@instagram.com/p/123'])assert.equal(policy.externalPublicationUrl('instagram',url),false);
 assert.equal(policy.externalPublicationUrl('instagram','https://www.instagram.com/reel/ABC123/'),true);
 assert.equal(policy.externalPublicationUrl('linkedin','https://www.linkedin.com/feed/update/urn:li:activity:123456789/'),true);
});
test('JPEG dimensions come from bytes; fake extensions and invalid video headers fail',()=>{
 assert.throws(()=>policy.jpegDimensions(new Uint8Array([1,2,3,4])));
 const bytes=new Uint8Array([255,216,255,192,0,11,8,4,176,4,176,1,1,17,0,255,217]);
 assert.equal(policy.jpegDimensions(bytes).width,1200);
 assert.equal(policy.videoSignature(new Uint8Array(20)),false);
});
test('manual publication cannot retry an uncertain send and never accepts request-supplied destinations',()=>{
 const edge=read('supabase/functions/news-manual-publish/index.ts');
 assert.match(edge,/authorization!==`Bearer \$\{key\}`/);assert.match(edge,/method:'HEAD'/);
 assert.match(edge,/job.status!=='draft'/);
 assert.match(edge,/eq\('updated_at',job.updated_at\)/);assert.match(edge,/provider_state->>phase/);
 assert.match(edge,/status:'unknown'/);
 assert.doesNotMatch(edge,/b\.account|b\.connector|console\.log/);
 const route=read('app/api/admin/access-manager/news/workspace/route.ts');assert.match(route,/b.approved!==true/);assert.match(route,/newsOwner\(request\)/);
});
test('website reconciliation keeps original publication date, slug and image/video links independently',async()=>{
 const {PGlite}=await import('@electric-sql/pglite');const db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create table ai_news_social_assets(id uuid primary key,slug text,title text,subtitle text,source_url text,image_url text,creative_brief jsonb);
 create table ai_news_website_feed(asset_id uuid primary key,slug text,title text,summary text,source_url text,image_url text,image_alt text,social_links jsonb,video_links jsonb,published_at timestamptz);
 insert into ai_news_social_assets values('00000000-0000-4000-8000-000000000001','original','Original title','Original summary','https://example.com/news',null,'{}');`);
 await db.exec(read('supabase/migrations/20261202061733_news_command_center.sql'));
 await db.exec(read('supabase/migrations/20261202195505_news_direct_publisher_state.sql'));
 await db.exec(`insert into news_workspace_media(asset_id,kind,slot,storage_path,public_url,filename,status) values('00000000-0000-4000-8000-000000000001','image',5,'a','https://example.com/a.jpg','a.jpg','ready');
 insert into news_manual_dispatches(id,asset_id,platform,kind,status,external_post_id) values('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000001','instagram','image','submitted','12345678912345'),('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000001','instagram','video','submitted','12345678912346');
 select news_confirm_publication('00000000-0000-4000-8000-000000000002',null);`);
 const before=(await db.query('select * from ai_news_website_feed')).rows[0];assert.deepEqual(before.social_links,{});
 await db.exec(`select news_confirm_publication('00000000-0000-4000-8000-000000000002','https://instagram.com/p/IMAGE');select news_confirm_publication('00000000-0000-4000-8000-000000000003','https://instagram.com/reel/VIDEO');`);
 const after=(await db.query('select * from ai_news_website_feed')).rows[0];assert.equal(after.slug,before.slug);assert.equal(after.published_at.getTime(),before.published_at.getTime());assert.equal(after.social_links.instagram,'https://instagram.com/p/IMAGE');assert.equal(after.video_links.instagram,'https://instagram.com/reel/VIDEO');
 await db.exec('set role authenticated');await assert.rejects(db.query('select * from news_manual_dispatches'),/permission denied/);await assert.rejects(db.query(`select news_confirm_publication('00000000-0000-4000-8000-000000000002',null)`),/permission denied/);await db.close();
});
function publisherHarness({uncertain=false,serviceVerification=false,processing=false,windsorEnabled=false,permissionDenied=false,missingToken=false,videoRows=[]}={}){
 const root='https://example.supabase.co',job={id:'00000000-0000-4000-8000-000000000001',asset_id:'asset',platform:'instagram',kind:videoRows.length?'video':'image',status:'draft',description:'An engineering news description with enough detail for publishing.',hashtags:'#BIM',updated_at:'v1'};
 const tables={news_manual_dispatches:[job],news_workspace_media:[...videoRows.map(m=>({...m,kind:'video',slot:0,asset_id:'asset',public_url:root+'/storage/v1/object/public/blog-media/news-command-center/asset/'+m.id+'.mp4'})),...[0,1,2,3,4,5].map(slot=>({slot,kind:'image',status:'ready',asset_id:'asset',public_url:root+'/storage/v1/object/public/blog-media/news-command-center/asset/'+slot+'.jpg'}))],ai_news_social_publications:[]};
 let handler,sends=0,windsorSends=0;
 const db={rpc:async()=>({error:null}),from(table){let patch=null;const filters=[];const q={select(){return q;},order(){return q;},eq(k,v){filters.push(r=>(k==='provider_state->>phase'?r.provider_state?.phase:r[k])===v);return q;},in(k,v){filters.push(r=>v.includes(r[k]));return q;},update(p){patch=p;return q;},run(single){const matches=tables[table].filter(r=>filters.every(fn=>fn(r)));if(patch)matches.forEach(r=>Object.assign(r,patch));const result=structuredClone(matches);return {data:single?result[0]||null:result,error:null};},maybeSingle(){return Promise.resolve(q.run(true));},then(resolve,reject){return Promise.resolve(q.run(false)).then(resolve,reject);}};return q;}};
 const compile=path=>ts.transpileModule(read(path),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const direct={exports:{}};vm.runInNewContext(compile('supabase/functions/news-manual-publish/direct.ts'),{exports:direct.exports,URL,Response,AbortSignal,Uint8Array,fetch:(...args)=>mockFetch(...args)});
 let container=0,checks=0;
 const mockFetch=async(url,options)=>{
  if(options?.method==='HEAD')return new Response(null,{status:serviceVerification?200:401});
  if(String(url).includes('connectors.windsor.ai')){if(options?.method==='POST'){windsorSends++;return Response.json({media_id:'99999999999999'});}return Response.json([{id:'create_carousel_post'}]);}
  if(String(url).endsWith('.mp4'))return new Response(new Uint8Array([0,0,0,24,102,116,121,112,105,115,111,109]),{status:206,headers:{'content-range':'bytes 0-11/1024'}});
  if(String(url).includes('/storage/'))return new Response(new Uint8Array([255,216,255,192,0,11,8,4,176,4,176,1,1,17,0,255,217]));
  if(String(url).includes('/media_publish')){sends++;if(permissionDenied)return Response.json({error:{code:190}},{status:400});if(uncertain)throw Error('timeout');return Response.json({id:'12345678912345'});}
  if(String(url).includes('status_code'))return Response.json({status_code:processing&&checks++===0?'IN_PROGRESS':'FINISHED'});
  if(String(url).includes('permalink'))return Response.json({permalink:'https://www.instagram.com/p/ABC123/'});
  return Response.json({id:String(12345678900000+(++container))});
 };
 const windsor={exports:{}};vm.runInNewContext(compile('supabase/functions/news-manual-publish/windsor.ts'),{exports:windsor.exports,require:()=>direct.exports,URL,Response,AbortSignal,Set,fetch:mockFetch});
 vm.runInNewContext(compile('supabase/functions/news-manual-publish/index.ts'),{exports:{},require:n=>n.includes('supabase-js')?{createClient:()=>db}:n==='./direct.ts'?direct.exports:n==='./windsor.ts'?windsor.exports:{},Deno:{env:{get:n=>({SUPABASE_URL:root,SUPABASE_SERVICE_ROLE_KEY:'test-service',NEWS_DIRECT_PUBLISH_ENABLED:'true',WINDSOR_API_KEY:windsorEnabled?'test-windsor':'',META_PAGE_ACCESS_TOKEN:missingToken?'':'test-meta',FACEBOOK_PAGE_ID:'1469341496252250',INSTAGRAM_ACCOUNT_ID:'17841466780429234'})[n]},serve:fn=>{handler=fn;}},Response,URL,AbortSignal,atob,fetch:mockFetch});
 return {job,get windsorSends(){return windsorSends;},get sends(){return sends;},call:(authorized=true,extra={})=>handler(new Request('https://example.test',{method:'POST',headers:{authorization:typeof authorized==='string'?authorized:authorized?'Bearer test-service':'Bearer forged','content-type':'application/json'},body:JSON.stringify({id:'00000000-0000-4000-8000-000000000001',...extra})}))};
}
test('publisher rejects forged credentials and concurrent clicks send exactly one real provider request',async()=>{
 const h=publisherHarness();assert.equal((await h.call(false)).status,403);assert.equal(h.sends,0);
 const responses=await Promise.all([h.call(),h.call()]);assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);assert.equal(h.sends,1);assert.equal(h.job.status,'submitted');
 assert.equal((await h.call()).status,409);assert.equal(h.sends,1);
});
test('ambiguous provider timeout stays unknown and a later click cannot resend',async()=>{
 const h=publisherHarness({uncertain:true});assert.equal((await h.call()).status,200);assert.equal(h.job.status,'unknown');assert.equal((await h.call()).status,409);assert.equal(h.sends,1);
});

test('alternate service credentials require successful server verification, not a decoded role alone',async()=>{
 const token='Bearer header.'+btoa(JSON.stringify({role:'service_role'}))+'.signature';
 const denied=publisherHarness();assert.equal((await denied.call(token)).status,403);assert.equal(denied.sends,0);
 const verified=publisherHarness({serviceVerification:true});assert.equal((await verified.call(token)).status,200);assert.equal(verified.sends,1);
});

test('ZIP uploader accepts exactly five ordered 1200px slides and one 1600x1200 collage',()=>{
 const zipCode=ts.transpileModule(read('lib/news/zip.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const zipModule={exports:{}};
 vm.runInNewContext(zipCode,{exports:zipModule.exports,require:name=>name==='fflate'?{unzipSync}:policy,Uint8Array});
 const parser=zipModule.exports.parseNewsImageZip;
 const jpeg=(w,h,tag)=>new Uint8Array([255,216,255,192,0,11,8,h>>8,h&255,w>>8,w&255,1,1,17,0,tag,255,217]);
 const entries={};
 for(let i=5;i>=1;i--)entries['public/marketing/Dec02-ArchitAI/slide-0'+i+'.jpg']=jpeg(1200,1200,i);
 entries['public/marketing/Dec02-ArchitAI/collage-final.jpg']=jpeg(1600,1200,9);
 const images=parser(zipSync(entries));
 assert.equal(images.length,6);
 assert.deepEqual(Array.from(images,x=>x.at(-3)),[1,2,3,4,5,9]);
 delete entries['public/marketing/Dec02-ArchitAI/slide-05.jpg'];
 assert.throws(()=>parser(zipSync(entries)),/zip_requires_six_jpegs/);
 entries['public/marketing/Dec02-ArchitAI/slide-05.jpg']=jpeg(800,800,5);
 assert.throws(()=>parser(zipSync(entries)),/zip_image_dimensions_invalid/);
});
test('news workspace uses one ZIP image picker and keeps the separate video picker',()=>{
 const page=read('app/admin/access-manager/NewsWorkspace.tsx');
 assert.match(page,/accept="\.zip,application\/zip,application\/x-zip-compressed"/);
 assert.match(page,/newsImagesFromZip\(file\)/);
 assert.doesNotMatch(page,/type="file" accept="image\/jpeg"/);
 assert.match(page,/aria-label="بارگذاری ویدیو"/);
});

test('prepared media resumes the same approved container once under concurrent checks',async()=>{
 const h=publisherHarness({processing:true});
 const first=await h.call();assert.equal((await first.json()).status,'processing');assert.equal(h.sends,0);assert.equal(h.job.provider_state.phase,'waiting-media');
 const checks=await Promise.all([h.call(true,{reconcile:true}),h.call(true,{reconcile:true})]);
 assert.deepEqual(checks.map(r=>r.status).sort(),[200,409]);assert.equal(h.sends,1);
 assert.equal((await h.call()).status,409);assert.equal(h.sends,1);
});

test('explicit auth rejection falls back once under concurrent clicks and saves the provider receipt',async()=>{
 const h=publisherHarness({windsorEnabled:true,permissionDenied:true});
 const results=await Promise.all([h.call(),h.call()]);assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 assert.equal(h.sends,1);assert.equal(h.windsorSends,1);assert.equal(h.job.provider_state.provider,'windsor');assert.equal(h.job.external_post_id,'99999999999999');
 assert.equal((await h.call()).status,409);assert.equal(h.windsorSends,1);
});
test('configured Windsor handles missing native token but never follows an ambiguous native timeout',async()=>{
 const missing=publisherHarness({windsorEnabled:true,missingToken:true});await missing.call();assert.equal(missing.sends,0);assert.equal(missing.windsorSends,1);
 const timed=publisherHarness({windsorEnabled:true,uncertain:true});await timed.call();assert.equal(timed.job.status,'unknown');assert.equal(timed.windsorSends,0);
});

test('a newer unfinished video blocks an older ready video and no network request is sent',async()=>{
 const h=publisherHarness({videoRows:[{id:'new',status:'uploading'},{id:'old',status:'ready'}]});
 for(const mediaId of [undefined,'old','new']){
  const response=await h.call(true,{mediaId});assert.equal(response.status,409);
  assert.equal((await response.json()).error,'media_video_selection_required');
 }
 assert.equal(h.sends,0);assert.equal(h.job.status,'draft');
});
test('the ready selected video alone becomes the immutable approved media URL',async()=>{
 const h=publisherHarness({videoRows:[{id:'new',status:'ready'},{id:'old',status:'ready'}]});
 assert.equal((await h.call(true,{mediaId:'old'})).status,409);
 const response=await h.call(true,{mediaId:'new'});assert.equal(response.status,200);
 assert.equal(h.sends,1);assert.equal(h.job.media_urls[0].endsWith('/new.mp4'),true);
});
test('video preview uses the chosen local file and all new sends carry its approved ID',()=>{
 const page=read('app/admin/access-manager/NewsWorkspace.tsx');
 assert.match(page,/URL.createObjectURL\(file\)/);
 assert.match(page,/URL.revokeObjectURL\(localVideoUrl\)/);
 assert.match(page,/setApproved\(false\);setApprovedVideoId\(null\)/);
 assert.match(page,/videoPreview=selectedVideo\?\.url/);
 assert.match(page,/mediaId:videoId,approved:videoApproved/);
 assert.match(page,/mediaId:mediaKind==='video'\?videoId:undefined/);
 assert.match(read('app/api/admin/access-manager/news/workspace/route.ts'),/videoPinVersion!==1/);
 assert.match(read('app/api/admin/access-manager/news/video-social/route.ts'),/selectedNewsVideo\(db,asset,b.mediaId\)/);
});

test('server checks the newest video attempt even when it is not ready',async()=>{
 const mod={exports:{}};
 vm.runInNewContext(ts.transpileModule(read('lib/news/server.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:mod.exports,require:()=>({}),URL});
 const old='00000000-0000-4000-8000-000000000021',fresh='00000000-0000-4000-8000-000000000022';
 let row={id:fresh,status:'uploading',byte_size:1024};
 const filters=[];
 const q={select(){return q;},eq(k,v){filters.push([k,v]);return q;},order(){return q;},limit(){return q;},maybeSingle:async()=>({data:row,error:null})};
 const db={from:()=>q};
 await assert.rejects(mod.exports.selectedNewsVideo(db,'story',old),/media_video_selection_required/);
 await assert.rejects(mod.exports.selectedNewsVideo(db,'story',fresh),/media_video_selection_required/);
 row={...row,status:'ready'};
 await assert.rejects(mod.exports.selectedNewsVideo(db,'story',old),/media_video_selection_required/);
 assert.equal((await mod.exports.selectedNewsVideo(db,'story',fresh)).id,fresh);
 assert.equal(filters.some(([k])=>k==='status'),false);
});

test('news workspace JSX compiles without syntax diagnostics',()=>{
 const path='app/admin/access-manager/NewsWorkspace.tsx';
 const result=ts.transpileModule(read(path),{fileName:path,reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext}});
 assert.deepEqual(result.diagnostics,[]);
});

test('remove-video invalidates every old video on only this news asset and blocks re-finalization',async()=>{
 const path='app/api/admin/access-manager/news/media/route.ts',code=ts.transpileModule(read(path),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const rows=[{id:'old',asset_id:'story',kind:'video',slot:0,status:'ready'},{id:'new',asset_id:'story',kind:'video',slot:0,status:'uploading'},{id:'image',asset_id:'story',kind:'image',slot:0,status:'ready'},{id:'other',asset_id:'other',kind:'video',slot:0,status:'ready'}];
 const db={from(table){const filters=[];let patch;const q={select(){return q;},update(p){patch=p;return q;},eq(k,v){filters.push(r=>r[k]===v);return q;},maybeSingle(){return Promise.resolve({data:{id:'story'},error:null});},single(){return Promise.resolve({data:rows.find(r=>filters.every(f=>f(r))),error:null});},then(resolve){const matches=rows.filter(r=>filters.every(f=>f(r)));if(patch)matches.forEach(r=>Object.assign(r,patch));return Promise.resolve({data:matches,error:null}).then(resolve);}};return q;}};
 const mod={exports:{}},server={assetId:v=>v,newsOwner:async()=>({db,root:'https://example.supabase.co'}),newsHeaders:{},newsError:e=>Response.json({error:e.message},{status:400})};
 vm.runInNewContext(code,{exports:mod.exports,require:n=>n==='next/server'?{NextResponse:Response}:n==='@/lib/news/server'?server:{},Response,fetch:()=>{throw Error('must not fetch removed file');}});
 const call=body=>mod.exports.POST(new Request('https://example.test',{method:'POST',body:JSON.stringify({assetId:'story',...body})}));
 assert.equal((await call({action:'remove-video'})).status,200);
 assert.deepEqual(rows.map(r=>r.status),['failed','failed','ready','ready']);
 const rejected=await call({action:'finalize',mediaId:'old'});assert.equal(rejected.status,400);assert.equal((await rejected.json()).error,'media_removed');
 assert.equal((await call({action:'remove-video'})).status,200);
});
test('removed video never falls back to an earlier upload and the UI permits removing a pending selection',()=>{
 const page=read('app/admin/access-manager/NewsWorkspace.tsx'),route=read('app/api/admin/access-manager/news/media/route.ts');
 assert.match(page,/حذف ویدیو/);assert.match(page,/setSelectedVideo\(null\);setVideoCleared\(true\)/);
 assert.match(page,/latestAttempt\?\.status!=='failed'/);
 assert.match(route,/neq\('status','failed'\)/);
});

test('replacement archives only the exact deleted video receipt, unlinks it and preserves other posts',async()=>{
 const {PGlite}=await import('@electric-sql/pglite');const db=new PGlite();
 const asset='00000000-0000-4000-8000-000000000001',old='https://instagram.com/reel/OLD',yt='https://www.youtube.com/watch?v=abcdefghijk';
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create table ai_news_social_assets(id uuid primary key,slug text,title text,subtitle text,source_url text,image_url text,creative_brief jsonb);
 create table ai_news_website_feed(asset_id uuid primary key,slug text,title text,summary text,source_url text,image_url text,image_alt text,social_links jsonb,video_links jsonb,published_at timestamptz);
 grant select,update on ai_news_website_feed to service_role;grant select on ai_news_social_assets to service_role;
 insert into ai_news_social_assets values('${asset}','story','title','summary','https://example.test/news',null,'{}');
 insert into ai_news_website_feed(asset_id,slug,social_links,video_links,published_at) values('${asset}','story','{"instagram":"image"}','{"instagram":"${old}","facebook":"keep","youtube":"${yt}"}','2026-12-01');`);
 for(const migration of ['supabase/migrations/20261202061733_news_command_center.sql','supabase/migrations/20261202195505_news_direct_publisher_state.sql','supabase/migrations/20261205180000_news_video_destinations.sql','supabase/migrations/20261218114118_news_video_replacement.sql'])await db.exec(read(migration));
 await db.exec(`insert into news_manual_dispatches(asset_id,platform,kind,status,external_post_url) values('${asset}','instagram','video','published','${old}'),('${asset}','instagram','image','published','https://instagram.com/p/IMAGE'),('${asset}','facebook','video','published','https://facebook.com/1/posts/2');
 insert into news_video_destinations(asset_id,destination,status,post_url) values('${asset}','youtube','submitted','${yt}'),('${asset}','r/bim','unknown',null);`);
 const reset=(destination,url)=>db.query('select news_reset_deleted_video($1,$2,$3,$4)',[asset,destination,url,'owner_confirmed']);
 await assert.rejects(reset('instagram','https://instagram.com/reel/WRONG'),/publication_changed/);
 await reset('instagram',old);
 assert.equal((await db.query("select count(*)::int as n from news_manual_dispatches where platform='instagram' and kind='video'")).rows[0].n,0);
 assert.equal((await db.query("select count(*)::int as n from news_manual_dispatches where kind='image'")).rows[0].n,1);
 let card=(await db.query('select * from ai_news_website_feed')).rows[0];assert.deepEqual(card.video_links,{facebook:'keep',youtube:yt});assert.deepEqual(card.social_links,{instagram:'image'});assert.equal(card.published_at.toISOString(),'2026-12-01T00:00:00.000Z');
 await assert.rejects(reset('instagram',old),/publication_changed/);assert.equal((await db.query('select count(*)::int as n from news_video_replacement_history')).rows[0].n,1);
 await reset('youtube',yt);
 assert.equal((await db.query("select count(*)::int as n from news_video_destinations where destination='youtube'")).rows[0].n,0);
 assert.equal((await db.query("select status from news_video_destinations where destination='r/bim'")).rows[0].status,'unknown');
 const fresh='https://www.youtube.com/watch?v=mnopqrstuvw';
 await db.query("insert into news_video_destinations(asset_id,destination,status,post_url) values($1,'youtube','submitted',$2)",[asset,fresh]);
 await db.query("select news_record_extra_video_link($1,'youtube',$2)",[asset,fresh]);
 card=(await db.query('select * from ai_news_website_feed')).rows[0];assert.equal(card.video_links.youtube,fresh);
 assert.equal((await db.query('select count(*)::int as n from news_video_replacement_history')).rows[0].n,2);
 await db.exec('set role authenticated');await assert.rejects(reset('youtube',fresh),/permission denied/);await assert.rejects(db.query('select * from news_video_replacement_history'),/permission denied/);
 await db.close();
});
test('replacement refuses external deletion until history schema and exact stored receipt are available',()=>{
 const route=read('app/api/admin/access-manager/news/replacement/route.ts');
 assert.match(route,/newsOwner\(req\)/);assert.match(route,/b.approved!==true/);assert.match(route,/existingUrl!==b.expectedUrl/);
 assert.ok(route.indexOf("news_video_replacement_history")<route.indexOf("await deleteYoutubeVideo"));
 assert.match(route,/outcome\?\.deleted!==true/);assert.match(route,/news_reset_deleted_video/);
 const page=read('app/admin/access-manager/NewsWorkspace.tsx');assert.match(page,/window.confirm\(prompt\)/);assert.match(page,/پست را دستی حذف کردم/);
});

test('native delete checks ownership and exact provider acknowledgement before success',async()=>{
 const code=ts.transpileModule(read('supabase/functions/news-manual-publish/direct.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const mod={exports:{}};vm.runInNewContext(code,{exports:mod.exports,URL,Response,AbortSignal,Uint8Array,fetch:()=>{throw Error('unexpected network');}});
 const {DirectPublisher,configuration}=mod.exports;
 const config=configuration(n=>({SUPABASE_URL:'https://example.supabase.co',NEWS_DIRECT_PUBLISH_ENABLED:'true',META_PAGE_ACCESS_TOKEN:'page',FACEBOOK_PAGE_ID:'1234',INSTAGRAM_ACCOUNT_ID:'3456',META_INSTAGRAM_DELETE_USER_ACCESS_TOKEN:'ig-user',LINKEDIN_ACCESS_TOKEN:'li',LINKEDIN_ORGANIZATION_ID:'7890'})[n]);
 let deletes=0,owner='urn:li:organization:7890',success=true;
 const publisher=new DirectPublisher(config,async(url,init)=>{
  if(init.method==='DELETE'){deletes++;return new Response(null,{status:success?204:403});}
  if(String(url).includes('organizations/'))return Response.json({id:7890});
  if(String(url).includes('/posts/'))return Response.json({id:'urn:li:ugcPost:12345',author:owner});
  throw Error('unexpected request');
 });
 await assert.rejects(publisher.deleteVideoPost('linkedin','https://www.linkedin.com/feed/update/urn:li:ugcPost:99999/'),/publish_delete_manual_required/);assert.equal(deletes,0);
 owner='urn:li:organization:wrong';
 await assert.rejects(publisher.deleteVideoPost('linkedin','https://www.linkedin.com/feed/update/urn:li:ugcPost:12345/'),/publish_delete_manual_required/);assert.equal(deletes,0);
 owner='urn:li:organization:7890';success=false;
 await assert.rejects(publisher.deleteVideoPost('linkedin','https://www.linkedin.com/feed/update/urn:li:ugcPost:12345/'),/publish_delete_unconfirmed/);
 success=true;await publisher.deleteVideoPost('linkedin','https://www.linkedin.com/feed/update/urn:li:ugcPost:12345/');assert.equal(deletes,2);
});


test('GitHub archive failures preserve validated Storage media but never claim archive success',()=>{
 const media=read('app/api/admin/access-manager/news/media/route.ts');
 const page=read('app/admin/access-manager/NewsWorkspace.tsx');
 const server=read('lib/news/server.ts');
 assert.match(media,/update\(\{status:'ready'\}\)/);
 assert.match(media,/archive_warning/);
 assert.match(media,/return NextResponse\.json\(\{media:validated,archive_warning\}/);
 assert.match(page,/result\.archive_warning/);
 assert.match(page,/آرشیو GitHub: /);
 assert.match(server,/error\.message!=='github_branch_advanced'/);
 assert.match(server,/github_branch_update_rejected/);
});
test('GitHub 403 and branch protection are not misreported as a concurrent branch advance',async()=>{
 const mod={exports:{}};
 const compiled=ts.transpileModule(read('lib/news/server.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 let responseStatus=403;
 const records=[];
 const fetch=async(url,opts)=>{
  records.push({url:String(url),method:opts.method});
  if(responseStatus===403)return new Response(null,{status:403});
  if(String(url).endsWith('/git/blobs'))return Response.json({sha:'blob'});
  if(String(url).endsWith('/git/ref/heads/main'))return Response.json({object:{sha:'head'}});
  if(String(url).endsWith('/git/commits/head'))return Response.json({tree:{sha:'tree'}});
  if(String(url).endsWith('/git/trees'))return Response.json({sha:'newtree'});
  if(String(url).endsWith('/git/commits'))return Response.json({sha:'newcommit'});
  if(String(url).endsWith('/git/refs/heads/main'))return Response.json({message:'Protected branch update failed'},{status:422});
  throw Error('unexpected');
 };
 vm.runInNewContext(compiled,{exports:mod.exports,require:()=>({}),process:{env:{COMMAND_CENTER_GITHUB_WRITE_TOKEN:'test-token'}},fetch,Response,AbortSignal,URL});
 await assert.rejects(mod.exports.commitNewsFiles([{path:'public/marketing/news/test.jpg',content:'AA=='}]),/github_media_write_denied/);
 assert.equal(records.length,1);
 responseStatus=422;records.length=0;
 await assert.rejects(mod.exports.commitNewsFiles([{path:'public/marketing/news/test.jpg',content:'AA=='}]),/github_branch_update_rejected/);
 assert.equal(records.filter(r=>r.method==='PATCH').length,1);
});

test('YouTube uses dedicated copy or legacy story summary with relevant hashtags and source',()=>{
 const base={title:'BIM news',subtitle:'Short summary',summary:'Detailed verified story',source:'https://example.com/news',fallback:'Existing caption #BIM #BIM #Shorts'};
 const old=policy.youtubeNewsCopy(base);assert.equal(old.description,'Detailed verified story\n\nSource: https://example.com/news');assert.equal(old.hashtags,'#Linkoteq #BIM');
 const fresh=policy.youtubeNewsCopy({...base,youtube:'Dedicated description #AEC #Linkoteq'});assert.equal(fresh.hashtags,'#AEC #Linkoteq');assert.match(fresh.description,/Dedicated description/);
 assert.match(read('app/admin/access-manager/NewsWorkspace.tsx'),/description:network==='youtube'\?youtubeCaption:videoDescription/);
});
