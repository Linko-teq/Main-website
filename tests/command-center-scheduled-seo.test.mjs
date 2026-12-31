import test from "node:test";
import assert from "node:assert/strict";
import {generateKeyPair,SignJWT} from "jose";
import {scheduledIdentity,reportStart} from "../lib/seo/scheduled.ts";

test("scheduled refresh only accepts this repository's scheduled main workflow",async()=>{
 const {privateKey,publicKey}=await generateKeyPair("RS256");
 const repo="Linko-teq/Main-website",ref="refs/heads/main";
 const claims={iss:"https://token.actions.githubusercontent.com",repository:repo,
  sub:"repo:"+repo+":ref:"+ref,ref,repository_id:"1325830788",repository_owner_id:"363791166",
  workflow_ref:repo+"/.github/workflows/seo-weekly-audit.yml@"+ref,
  event_name:"schedule",runner_environment:"github-hosted",
  aud:"https://www.linkoteq.com/api/admin/access-manager/seo/scheduled"};
 const verify=async changes=>{
  const jwt=await new SignJWT({...claims,...changes}).setProtectedHeader({alg:"RS256"})
   .setIssuedAt().setNotBefore("0s").setExpirationTime("2m").sign(privateKey);
  return scheduledIdentity("Bearer "+jwt,async()=>publicKey);
 };
 assert.equal(await verify({}),true);
 for(const changes of [{event_name:"pull_request"},{event_name:"push"},{event_name:"workflow_dispatch"},
  {repository_id:"1"},{repository_owner_id:"2"},{ref:"refs/heads/staging"},{workflow_ref:"other"},
  {job_workflow_ref:"other"},{runner_environment:"self-hosted"},{aud:"other"},{iss:"other"},{sub:"other"}])
  assert.equal(await verify(changes),false);
 assert.equal(await scheduledIdentity(null),false);
});
test("collector period follows the Toronto calendar across midnight",()=>{
 assert.equal(reportStart(new Date("2027-01-04T10:00:00Z")),"2026-12-26");
 assert.equal(reportStart(new Date("2027-01-04T01:00:00Z")),"2026-12-25");
});

import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
test("scheduled endpoint is production-only, reads back the period and returns no private data",async()=>{
 const src=fs.readFileSync("app/api/admin/access-manager/seo/scheduled/route.ts","utf8");
 const code=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 let authorized=false,calls=0;
 const data={status:"partial",generated_at:new Date().toISOString(),sources:{ga4:{status:"ready"},searchConsole:{status:"ready"}}};
 const db={from(t){assert.equal(t,"seo_weekly_reports");return this;},select(){return this;},
  eq(k,v){assert.equal(k,"period_start");assert.equal(v,"2026-12-26");return this;},
  abortSignal(){return this;},maybeSingle(){return {data};}};
 const env={VERCEL_ENV:"preview",NEXT_PUBLIC_SUPABASE_URL:"https://example.test",SUPABASE_SERVICE_ROLE_KEY:"test"};
 const ctx={exports:{},process:{env},Response,AbortSignal,require:name=>name==="@supabase/supabase-js"?{createClient:()=>db}:
  {scheduledIdentity:()=>authorized,reportStart:()=>"2026-12-26"},
  fetch:async(url,o)=>{calls++;assert.equal(url,"https://example.test/functions/v1/seo-weekly-report");assert.equal(o.body,"{}");return {ok:true};}};
 vm.runInNewContext(code,ctx);
 const post=()=>ctx.exports.POST(new Request("https://example.test",{method:"POST"}));
 authorized=true;assert.equal((await post()).status,401);
 env.VERCEL_ENV="production";authorized=false;assert.equal((await post()).status,401);assert.equal(calls,0);
 authorized=true;assert.deepEqual(await (await post()).json(),{status:"partial"});
 data.sources.ga4.status="unavailable";assert.equal((await post()).status,503);
 data.sources.ga4.status="ready";data.generated_at="2020-01-01";assert.equal((await post()).status,503);
});
