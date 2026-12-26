import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import crypto from "node:crypto";
import * as flow from "../lib/module-flow.ts";
function load(file,deps,fetch){
 const exports={};
 const code=ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 vm.runInNewContext(code,{exports,require:key=>{if(!deps[key])throw Error(key);return deps[key]},process:{env:{SUPABASE_SERVICE_ROLE_KEY:"fixture",NEXT_PUBLIC_SUPABASE_URL:"https://example.invalid",ACCESS_REQUEST_FROM_EMAIL:"mock@example.invalid",ACCESS_REQUEST_OWNER_EMAIL:"owner@example.invalid",LINKOTEQ_SMTP_APP_PASSWORD:"fixture",VERCEL_ENV:"production",MODULE_CATALOG_READ_TOKEN:"fixture"}},fetch,AbortSignal,Response,Request,Buffer,URL,File});
 return exports;
}
test("module registry exposes only validated records and never grants preview entitlement",async()=>{
 const upstream={schemaVersion:1,synchronization:"live",sourceRevision:"a".repeat(40),lastSuccessfulSync:"2026-12-19T18:00:00Z",error:null,
  products:[{id:"module:example",slug:"example",title:"Example",category:"Steel",
    lifecycle:"Development Preview",url:null,canonicalUrl:null,entitlement:"unverified",liveVerification:"unverified",
    sourceRevision:"a".repeat(40),secret:"must not leak"}]};
 const api=load("lib/module-registry.ts",{"./unified-product-catalog-server":{unifiedCatalog:async()=>upstream}},async()=>{throw Error("unexpected network")});
 const [row]=await api.moduleRows();
 assert.equal(row.available,false);assert.equal(row.synchronization,"live");
 assert.equal(row.sourceRevision,"a".repeat(40));assert.equal(row.lifecycle,"Development Preview");
 assert.ok(!row.secret&&!row.url&&!row.canonicalUrl);
 assert.equal((await api.moduleCatalog()).synchronization,"live");
});
test("isolated submission, two notices, tracking, owner review, P1, validation and release",async()=>{
 const events=[],sent=[],row={id:crypto.randomUUID(),created_at:new Date().toISOString(),revision:0,module_request_events:events};
 const db={storage:{from:()=>({upload:async()=>({})})},from(table){
 const q={select:()=>q,eq:()=>q,neq:()=>q,insert(x){Object.assign(row,x);return q},update(x){
 if(table==="module_request_events")Object.assign(events.at(-1),x);
 else {Object.assign(row,x);if(x.status==="approved")row.status="queued";events.push({owner_mail:"pending",customer_mail:"pending",revision:++row.revision,status:row.status})}
 return q},maybeSingle:async()=>({data:row}),single:async()=>({data:row})};return q}};
 const fetch=async (url,options)=>{
 return new Response('<link rel="canonical" href="'+url+'"></head>',{headers:{"content-type":"text/html"}});
 };
 const deps={"nodemailer":{createTransport(opts){
 assert.equal(opts.host,"mail.privateemail.com");assert.equal(opts.port,465);assert.equal(opts.secure,true);
 return {sendMail:async m=>{assert.equal(m.from,"admin@linkoteq.com");sent.push(m);return {accepted:[m.to]}}}
 }},"node:crypto":crypto,"@supabase/supabase-js":{createClient:()=>db},"./module-flow":flow,"@/lib/module-flow":flow,"@/lib/command-center/server":{requireCommandCenterOwner:async()=>{},commandCenterError:e=>{throw e}}};
 deps["@/lib/module-mail"]=load("lib/module-mail.ts",deps,fetch);
 const intake=load("app/api/module-request/route.ts",deps,fetch);
 const admin=load("app/api/admin/access-manager/module-requests/route.ts",deps,fetch);
 const status=load("app/api/module-request/status/route.ts",deps,fetch);
 const form=new FormData();form.set("sample",new File(["%PDF-1.4\n%%EOF"],"test.pdf"));form.set("details","Sample drawing");form.set("email","sample@example.invalid");form.set("consent","yes");
 const post=body=>new Request("https://example.invalid/api",{method:"POST",body,headers:{origin:"https://example.invalid","content-length":"999","x-module-intake":"1"}});
 const result=await intake.POST(post(form));assert.equal(result.status,201);
 const [id,key]=(await result.json()).tracking.split("#")[1].split(".");
 await deps["@/lib/module-mail"].notify(id,row.revision);assert.equal(sent.length,2);assert.ok(sent.some(m=>m.text.includes("moduleRequest="+id)));
 assert.equal((await status.POST(post(JSON.stringify({id,key:"bad"})))).status,404);
 const path="/knowledge/linkoteq-modules/sample";
 for(const step of ["approved","in_progress","validation","ready","released"]){
 const res=await admin.POST(post(JSON.stringify({id,status:step,revision:row.revision,path})));assert.equal(res.status,200);
 if(step==="approved")assert.equal(row.status,"queued");
 }
 assert.equal(sent.length,12);assert.ok(sent.at(-1).text.includes(path));
 assert.equal((await (await status.POST(post(JSON.stringify({id,key})))).json()).release_path,path);
});
