import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
const require=createRequire(import.meta.url);
const ts=require('typescript');
const read=path=>readFileSync(path,'utf8');
const transpile=(path,jsx=false)=>ts.transpileModule(read(path),{
 fileName:path,reportDiagnostics:true,
 compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,
  ...(jsx?{jsx:ts.JsxEmit.ReactJSX}:{})}
});
const UUID='b26faffe-613b-4a0e-9141-6f67ac952c4b';
const VIDEO='a1111111-1111-4111-8111-111111111111';
const root='https://example.supabase.co';
function helpers(){
 const code=transpile('lib/workbooks/tutorial-media.ts');
 assert.deepEqual(code.diagnostics,[]);
 const mod={exports:{}};
 const stub={
  jpegDimensions:bytes=>({width:bytes[0],height:bytes[1]}),
  videoSignature:bytes=>bytes.length>8&&String.fromCharCode(...bytes.slice(4,8))==='ftyp'
 };
 vm.runInNewContext(code.outputText,{exports:mod.exports,require:name=>{
  if(name==='@/lib/news/policy')return stub;
  throw Error('unexpected import: '+name);
 },URL,Uint8Array,Error});
 return mod.exports;
}
test('tutorial helper enforces own immutable UUID storage path and HTTPS pinned media',()=>{
 const h=helpers(),path=h.tutorialMediaPath(UUID,VIDEO,'video');
 assert.equal(path,'workbook-tutorials/'+UUID+'/'+VIDEO+'.mp4');
 const url=root+'/storage/v1/object/public/blog-media/'+path;
 assert.equal(h.tutorialMediaPublicUrl(root,UUID,url,'video'),true);
 assert.equal(h.tutorialMediaPublicUrl(root,UUID,url+'?v=old','video'),false);
 assert.equal(h.tutorialMediaPublicUrl(root,UUID,'https://other.example/'+path,'video'),false);
 assert.equal(h.tutorialMediaPublicUrl(root,'ffffffff-ffff-4fff-8fff-ffffffffffff',url,'video'),false);
 assert.throws(()=>h.tutorialMediaPath('BAD',VIDEO,'video'));
});
test('a newer uploading or removed attempt blocks any older ready video',async()=>{
 const h=helpers(),older={id:VIDEO,kind:'video',status:'ready',
  public_url:root+'/storage/v1/object/public/blog-media/'+h.tutorialMediaPath(UUID,VIDEO,'video'),
  storage_path:h.tutorialMediaPath(UUID,VIDEO,'video')};
 const latest={...older,id:'b2222222-2222-4222-8222-222222222222',status:'uploading',
  public_url:root+'/storage/v1/object/public/blog-media/'+h.tutorialMediaPath(UUID,'b2222222-2222-4222-8222-222222222222','video'),
  storage_path:h.tutorialMediaPath(UUID,'b2222222-2222-4222-8222-222222222222','video')};
 const data=[latest,older];
 const query={select(){return query;},eq(){return query;},order(){return query;},limit(){return query;},maybeSingle:async()=>({data:data[0],error:null})};
 const db={from:()=>query};
 await assert.rejects(h.readyTutorialMedia(db,root,UUID,'video'),/tutorial_media_not_ready/);
 latest.status='removed';
 await assert.rejects(h.readyTutorialMedia(db,root,UUID,'video'),/tutorial_media_not_ready/);
 latest.status='ready';
 assert.equal((await h.readyTutorialMedia(db,root,UUID,'video')).id,latest.id);
});
test('media checks MP4 signature and thumbnail dimensions',()=>{
 const h=helpers();
 const bytes=new Uint8Array([0,0,0,20,102,116,121,112,105,115,111,109,0]);
 assert.doesNotThrow(()=>h.validateTutorialMedia('video',bytes));
 assert.throws(()=>h.validateTutorialMedia('video',new Uint8Array(12)),/tutorial_invalid_mp4/);
 assert.throws(()=>h.validateTutorialMedia('thumbnail',new Uint8Array([4,5])),/tutorial_invalid_thumbnail_dimensions/);
});
test('admin media API requires owner auth, validates signed bytes and never falls back to old media',()=>{
 const code=read('app/api/admin/access-manager/tutorials/media/route.ts');
 assert.match(code,/await seoContext\(request\)/);
 assert.match(code,/createSignedUploadUrl\(storagePath,\{upsert:false\}\)/);
 assert.match(code,/validateTutorialMedia\(kind,first\)/);
 assert.match(code,/current\.id!==media\.id/);
 assert.match(code,/status:'removed'/);
 assert.match(code,/readyTutorialMedia|latestTutorialMedia/);
});
test('tutorial dispatches must be owner approved and reference the newest valid MP4',()=>{
 const code=read('app/api/admin/access-manager/tutorials/route.ts');
 assert.match(code,/await readyTutorialMedia\(db,root,b\.id,'video'\)/);
 assert.match(code,/b\.video_url!==media\.public_url/);
 assert.match(code,/current\.public_url!==job\.video_url/);
 assert.match(code,/job\.approved_at/);
 assert.match(code,/postReddit\(/);
 assert.match(code,/Already claimed/);
 assert.match(code,/status:'unknown'/);
});
test('tutorial panel compiles, selects the current MP4 and exposes explicit publication approval',()=>{
 const path='app/admin/access-manager/WorkbookTutorials.tsx',compiled=transpile(path,true);
 assert.deepEqual(compiled.diagnostics,[]);
 const code=read(path);
 assert.match(code,/type="file" accept="video\/mp4,\.mp4"/);
 assert.match(code,/type="file" accept="image\/jpeg,\.jpg,\.jpeg"/);
 assert.match(code,/XMLHttpRequest/);
 assert.match(code,/URL\.createObjectURL/);
 assert.match(code,/URL\.revokeObjectURL/);
 assert.match(code,/selected\.includes\('reddit'\)/);
 assert.match(code,/Publish approved video to selected platforms/);
 assert.match(code,/approved\[t\.id\]/);
});
test('new tutorial media remains private to owner/service role at the database interface',()=>{
 const sql=read('supabase/migrations/20261218224500_workbook_tutorial_media.sql');
 assert.match(sql,/enable row level security/);
 assert.match(sql,/revoke all .*from public,anon,authenticated/);
 assert.match(sql,/grant select,insert,update,delete .* service_role/);
 assert.match(sql,/storage_path text not null unique/);
});

test('tutorial publisher reuses verified direct-to-Windsor fallback only for definite auth rejection',()=>{
 const source=read('supabase/functions/workbook-tutorial-publish/index.ts');
 assert.match(source,/WindsorPublisher,fallbackAllowed,windsorPermalink/);
 assert.match(source,/const useWindsor=missing\(config,platform\)/);
 assert.match(source,/fallbackAllowed\(e\)/);
 assert.match(source,/provider_state:\{\.\.\.state,phase:'sent',provider,external_id:id\}/);
 assert.match(source,/status:'unknown'/);
 assert.match(source,/if\(!id&&fallbackAllowed\(e\)&&windsor.configured\(\)\)await sendWindsor\(\)/);
});

test('tutorial publisher verifies rotated service JWT just like AI News',()=>{
 const source=read('supabase/functions/workbook-tutorial-publish/index.ts');
 assert.match(source,/claims.role!=='service_role'/);
 assert.match(source,/rest\/v1\/workbook_tutorial_dispatches\?select=id&limit=0/);
 assert.match(source,/if\(!verified.ok\)return reply\(\{error:'forbidden'\},403\)/);
 assert.match(source,/approval_required/);
});
