import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import ts from "typescript";

function load(path){
  const exports={};
  const {outputText}=ts.transpileModule(readFileSync(path,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
  new Function("exports",outputText)(exports);
  return exports;
}
const {probe}=load("lib/command-center/probe.ts");
const {services,result}=load("lib/command-center/health.ts");
test("independent checks fail closed on missing configuration",async()=>{
  assert.equal(services.length,11);
  assert.deepEqual(await Promise.all(services.map(s=>probe(s,{}))),services.map(()=>424));
});
test("classifies upstream errors without returning credentials or raw responses",async()=>{
  for(const [status,name] of [[401,"Authentication"],[403,"Permission"],[429,"Quota"],[504,"Timeout"],[500,"Server Error"]]){
    const code=await probe("GitHub",{LINKOTEQ_ORG_GITHUB_TOKEN:"secret"},async()=>new Response("secret",{status}));
    assert.equal(result(code).status,name);
    assert.ok(!JSON.stringify(result(code)).includes("secret"));
  }
});
test("direct reads stay isolated and check canonical repository",async()=>{
  const env={LINKOTEQ_ORG_GITHUB_TOKEN:"test",SUPABASE_SERVICE_ROLE_KEY:"test",NEXT_PUBLIC_SUPABASE_URL:"https://example.org"};
  const read=async url=>{
    if(url==="https://api.github.com/repos/Linko-teq/Main-website") return Response.json({id:1325830788,default_branch:"main",archived:false,full_name:"Linko-teq/Main-website",permissions:{pull:true}});
    if(url.endsWith("?service=GA4")) return Response.json({status:429});
    throw Error("unavailable");
  };
  assert.deepEqual(await Promise.all(["GitHub","GA4","Supabase"].map(id=>probe(id,env,read))),[200,429,503]);
});
test("operational integrations stay canonical",()=>{
  for(const path of ["scripts/command-center-core-monitor.mjs","lib/command-center/development-tools.ts","lib/command-center/github-maintenance.ts","app/admin/access-manager/SeoWorkspace.tsx","app/admin/access-manager/NewsWorkspace.tsx","app/admin/access-manager/CompetitorWorkspace.tsx","lib/structural-labeling/gpt7-handoff-server.ts","app/admin/access-manager/OperationsWorkspace.tsx","lib/command-center/repository-snapshot.json","contracts/command-center/core-integration-v1.json"]) assert.doesNotMatch(readFileSync(path,"utf8"),/dehghoon\//i);
});

test("Edge rejects unverified, wrong-project and user credentials",async()=>{
  let handler;
  const root="https://example.supabase.co";
  const Deno={serve:fn=>{handler=fn},env:{get:key=>({SUPABASE_URL:root,SUPABASE_SERVICE_ROLE_KEY:"current"})[key]}};
  const {outputText}=ts.transpileModule(readFileSync("supabase/functions/connection-health/index.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
  let verified=false;
  new Function("exports","require","Deno","fetch",outputText)({},()=>({}),Deno,async(url,init)=>{
    assert.equal(init.method,"HEAD");
    return new Response(null,{status:verified?200:401});
  });
  const check=async(role,ref)=>{
    const token="test."+Buffer.from(JSON.stringify({role,ref})).toString("base64url")+".test";
    return (await handler(new Request(root,{headers:{authorization:"Bearer "+token}}))).status;
  };
  assert.equal(await check("service_role","example"),403);
  verified=true;
  assert.equal(await check("authenticated","example"),403);
  assert.equal(await check("service_role","other"),403);
  assert.equal(await check("service_role","example"),200);
});

test("provider identity drift cannot pass a successful HTTP read",async()=>{
  const env={LINKOTEQ_ORG_GITHUB_TOKEN:"test",VERCEL_TOKEN:"test"};
  const check=(service,payload)=>probe(service,env,async(_url,init)=>{
    assert.equal(init.cache,"no-store");
    assert.equal(init.redirect,"error");
    return Response.json(payload);
  });
  const repo={id:1325830788,full_name:"Linko-teq/Main-website",archived:false,default_branch:"main",permissions:{pull:true}};
  for(const delta of [{id:1},{archived:true},{default_branch:"preview"},{full_name:"other/Main-website"}])
    assert.equal(await check("GitHub",{...repo,...delta}),409);
  assert.equal(await check("GitHub",{...repo,permissions:{}}),403);
  const link={type:"github",org:"Linko-teq",repo:"Main-website",repoId:repo.id,productionBranch:"main"};
  const project={id:"prj_qLUl4n2dzoBVfGlUxTbDn1FL4YoI",accountId:"team_bV90SLU0vv6rMFv3oM5KitHb",link};
  assert.equal(await check("Vercel",project),200);
  assert.equal(await check("Vercel",{...project,accountId:"other"}),409);
  for(const delta of [{org:"other"},{repo:"fork"},{repoId:1},{productionBranch:"dev"},{type:"gitlab"}])
    assert.equal(await check("Vercel",{...project,link:{...link,...delta}}),409);
});
test("knowledge workflow image uses the deployed site asset",()=>{
  assert.ok(readFileSync("app/knowledge/[slug]/page.tsx","utf8").includes('src="/marketing/Nov26/Linkoteq_Collage.jpg"'));
});

test("publisher health is read-only and keeps direct and Windsor evidence separate",async()=>{
  const {checkPublisher}=load("lib/command-center/probe.ts");
  const env={NEXT_PUBLIC_SUPABASE_URL:"https://example.org",SUPABASE_SERVICE_ROLE_KEY:"private-marker"};
  const direct={configured:true,verified:true,missing:[],windsor_configured:true,windsor_action_available:true};
  const alternate={...direct,configured:false,verified:false,missing:["LINKEDIN_ACCESS_TOKEN"]};
  const check=async linkedin=>{
    let sent;
    const reply=await checkPublisher(env,async(url,init)=>{
      sent={url,init};
      return Response.json({provider:"direct-with-windsor-fallback",connections:{
        linkedin,instagram:direct,facebook:null},extra:"private-marker"});
    });
    assert.equal(sent.url,"https://example.org/functions/v1/news-manual-publish");
    assert.deepEqual(JSON.parse(sent.init.body),{health:true,verify:true});
    assert.equal(sent.init.redirect,"error");
    assert.equal(sent.init.cache,"no-store");
    assert.ok(!JSON.stringify(reply).includes("private-marker"));
    assert.equal(reply.accounts.Instagram.direct,"Account verified");
    assert.equal(reply.accounts.Facebook,null);
    return reply.accounts.LinkedIn;
  };
  assert.equal((await check(alternate)).route,"Windsor");
  assert.equal((await check({...alternate,missing:["NEWS_DIRECT_PUBLISH_ENABLED"]})).route,"Disabled");
  assert.equal((await check({...alternate,windsor_action_available:false})).route,"Windsor unverified");
  assert.equal((await check({...direct,verified:false,error:"timeout"})).route,"Direct unverified");
  assert.equal((await check({...direct,verified:false,error:"publish_permission_denied"})).route,"Windsor fallback possible");
  assert.equal(await check({...alternate,verified:true}),null);
  assert.equal((await checkPublisher({})).status,424);
  assert.equal((await checkPublisher(env,async()=>Response.json({}))).status,502);
  assert.equal((await checkPublisher(env,async()=>new Response(null,{status:429}))).status,429);
});
test("build origin is distinct from a Vercel API read",()=>{
  const {deploymentSource}=load("lib/command-center/probe.ts");
  const env={VERCEL_ENV:"production",VERCEL_GIT_REPO_OWNER:"Linko-teq",VERCEL_GIT_REPO_SLUG:"Main-website",
    VERCEL_GIT_REPO_ID:"1325830788",VERCEL_GIT_COMMIT_REF:"main",VERCEL_GIT_COMMIT_SHA:"abc"};
  assert.match(deploymentSource(env),/matches main/);
  assert.match(deploymentSource({...env,VERCEL_ENV:"preview"}),/Non-production/);
  assert.match(deploymentSource({...env,VERCEL_GIT_REPO_ID:"1"}),/mismatch/);
  assert.match(deploymentSource({}),/unavailable/);
});
