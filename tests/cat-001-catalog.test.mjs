import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import vm from "node:vm";
const exports={};
const code=ts.transpileModule(fs.readFileSync("lib/unified-product-catalog.ts","utf8"),{
 compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText;
vm.runInNewContext(code,{exports,Response,AbortSignal,Date,Set,Error});
const {sanitizeModules,createCatalogSynchronizer,selectCatalogItems}=exports;
const row=(slug="sample")=>({slug,title:"Sample module",category:"Steel",status:"preview",summary:"private source",path:"/knowledge/linkoteq-modules/"+slug,secret:"hidden"});
const valid=(rows)=>new Response(JSON.stringify(rows),{status:200});
const head=(sha="a".repeat(40))=>Response.json({object:{sha}});
const respond=(data,revision="a".repeat(40))=>async url=>url.includes("/git/ref/")?head(revision):data;
test("sanitized versioned schema, stable ID, new and updated records",async()=>{
 const first=sanitizeModules([row()], "a".repeat(40));
 assert.equal(first[0].id,"module:sample");
 assert.equal(first[0].lifecycle,"Development Preview");
 assert.equal(first[0].entitlement,"unverified");
 assert.equal(first[0].url,null);
 assert.equal(first[0].secret,undefined);
 assert.equal(first[0].path,undefined);
 assert.equal(first[0].canonicalUrl,null);
 const revised=sanitizeModules([{...row(),title:"Updated"},{...row("new-module")}], "b".repeat(40));
 assert.equal(revised[0].id,first[0].id);
 assert.equal(revised[1].id,"module:new-module");
 assert.equal(selectCatalogItems({products:revised})[1].url,"");
});
test("atomic duplicate, invalid slug, status, and malformed data rejection",()=>{
 for(const rows of [[row(),row()],[row("BAD")],[{...row(),status:"released"}],[{...row(),path:"/wrong"}],[{...row(),path:undefined}],[{...row(),title:"<script>"}],[]]){
  assert.throws(()=>sanitizeModules(rows,null),/invalid_source/);
 }
});
test("missing token -> unavailable and 401/403/404/429/500 -> unavailable",async()=>{
 for(const code of [401,403,404,429,500]){
  const sync=createCatalogSynchronizer(respond(new Response("",{status:code})));
  const state=await sync("secret");assert.equal(state.synchronization,"unavailable");assert.equal(state.error,"http_error");
 }
 let called=false;const sync=createCatalogSynchronizer(async url=>{called=true;return url.includes("/git/ref/")?head():valid([row()])});
 const unavailable=await sync(undefined);assert.equal(unavailable.error,"missing_credentials");assert.equal(called,false);
});
test("last-known-good staleness and cache recovery",async()=>{
 let mode="ok";const sync=createCatalogSynchronizer(async url=>{
  if(url.includes("/git/ref/"))return head(mode==="new"?"b".repeat(40):"a".repeat(40));
  if(mode==="fail")return new Response("",{status:503});
  if(mode==="malformed")return new Response("{bad",{status:200});
  return valid([row()]);
 });
 const live=await sync("secret",()=> "2026-12-19T18:00:00.000Z");
 assert.equal(live.synchronization,"live");
 mode="fail";const stale=await sync("secret");
 assert.equal(stale.synchronization,"stale");assert.equal(stale.lastSuccessfulSync,live.lastSuccessfulSync);
 assert.equal(stale.sourceRevision,live.sourceRevision);
 mode="malformed";assert.equal((await sync("secret")).synchronization,"stale");
 mode="new";const recovered=await sync("secret",()=> "2026-12-19T18:01:00.000Z");
 assert.equal(recovered.synchronization,"live");assert.notEqual(recovered.sourceRevision,live.sourceRevision);
});
test("oversized payload rejects atomically",async()=>{
 const sync=createCatalogSynchronizer(respond(new Response("x".repeat(1_000_001),{status:200})));
 const result=await sync("secret");assert.equal(result.synchronization,"unavailable");
});

test("source HEAD invalid, malformed, and revision pinning",async()=>{
 const malformed=createCatalogSynchronizer(async()=>Response.json({object:{sha:"invalid"}}));
 assert.equal((await malformed("secret")).synchronization,"unavailable");
 let pinned=false;
 const sync=createCatalogSynchronizer(async url=>{
  if(url.includes("/git/ref/"))return head("c".repeat(40));
  pinned=url.includes("ref="+"c".repeat(40));return valid([row()]);
 });
 const result=await sync("secret");assert.equal(result.synchronization,"live");
 assert.equal(result.sourceRevision,"c".repeat(40));assert.equal(pinned,true);
});

test("concurrent read coalescing, freshness interval, and credential removal",async()=>{
  let calls=0;
  const sync=createCatalogSynchronizer(async url=>{
    calls++;
    return url.includes("/git/ref/")?head():valid([row()]);
  },undefined,60_000);
  const stamp=()=> "2026-12-19T18:00:00.000Z";
  const [first,second]=await Promise.all([sync("secret",stamp),sync("secret",stamp)]);
  assert.equal(calls,2);assert.equal(first.sourceRevision,second.sourceRevision);
  assert.equal((await sync("secret",()=> "2026-12-19T18:00:30.000Z")).synchronization,"live");
  assert.equal(calls,2);
  const stale=await sync(undefined,stamp);
  assert.equal(stale.synchronization,"stale");assert.equal(stale.error,"missing_credentials");
  assert.equal(calls,2);
  assert.equal((await sync("secret",()=> "2026-12-19T18:01:01.000Z")).synchronization,"live");
  assert.equal(calls,4);
});
test("timeout is explicit and keeps prior verified snapshot",async()=>{
  let broken=false;
  const sync=createCatalogSynchronizer(async url=>{
    if(broken)throw Object.assign(new Error("timed out"),{name:"TimeoutError"});
    return url.includes("/git/ref/")?head():valid([row()]);
  });
  assert.equal((await sync("secret")).synchronization,"live");
  broken=true;
  const failed=await sync("secret");
  assert.equal(failed.synchronization,"stale");assert.equal(failed.error,"timeout");
});
test("second identical sync run produces identical records and no duplicates",async()=>{
  let calls=0;
  const sync=createCatalogSynchronizer(async url=>{
    calls++;
    return url.includes("/git/ref/")?head("d".repeat(40)):valid([row("alpha"),row("beta")]);
  },undefined,60_000);
  const first=await sync("secret",()=> "2026-12-25T11:00:00.000Z");
  const second=await sync("secret",()=> "2026-12-25T11:00:10.000Z");
  assert.deepEqual(second,first);
  assert.equal(calls,2);
  const third=await sync("secret",()=> "2026-12-25T11:02:00.000Z");
  assert.equal(third.synchronization,"live");
  assert.equal(third.sourceRevision,first.sourceRevision);
  assert.deepEqual(Array.from(third.products,p=>p.id),["module:alpha","module:beta"]);
  assert.equal(calls,4);
});
test("consumer routes share schema and revision contract",()=>{
 const code=p=>fs.readFileSync(p,"utf8");
 assert.match(code("app/api/product-catalog/route.ts"),/unifiedCatalog\(/);
 assert.match(code("app/api/product-catalog/route.ts"),/Cache-Control.*no-store/);
 assert.match(code("app/linkoteq-product-catalog.json/route.ts"),/from "@\/app\/api\/product-catalog\/route"/);
 assert.match(code("app/linkoteq-product-catalog.json/route.ts"),/dynamic,\s*GET/);
 assert.match(code("app/knowledge/linkoteq-modules/page.tsx"),/export const dynamic = "force-dynamic"/);
 assert.match(code("app/api/catalog-chat/route.ts"),/unifiedCatalog\(/);
 assert.match(code("app/api/catalog-chat/route.ts"),/X-Catalog-Revision/);
 assert.match(code("lib/module-registry.ts"),/unifiedCatalog\(/);
 assert.match(code("app/admin/access-manager/ProductCatalogHealth.tsx"),/\/api\/product-catalog/);
 assert.match(code("app/learning/tutorials/page.tsx"),/unifiedCatalog\(/);
 assert.match(code("docs/SEO_COMMAND_CENTER.md"),/CAT-001 unified catalog consumption/);
});

