import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { sanitizeModules } from "../lib/unified-product-catalog.ts";
import { reconcileCatalogue, catalogRevision, hasVerifiedLiveCatalogSource } from "../lib/unified-product-reconciliation.ts";
import { decodeSourceSnapshot, refreshSharedSource } from "../lib/unified-product-snapshot.ts";
import { OWNER_APPROVED_PUBLIC_BETA_SLUGS } from "../lib/linkoteq-modules/public-beta-cohort.ts";
import { MODULE_READINESS_RECORDS } from "../lib/linkoteq-modules/readiness.ts";
import { LINKOTEQ_MODULE_PROPOSALS } from "../lib/linkoteq-modules/catalog.ts";
import { workbooks } from "../lib/workbooks/catalog.ts";
import { verifiedEvidenceProducts } from "../lib/unified-product-evidence.ts";
import { fetchDeployedCatalogRevision,buildCatalogObservation,persistCatalogObservation } from "../scripts/sync-catalog-observation.mjs";

const sha="a".repeat(40);
const raw=(slug,title=slug)=>({slug,title,category:"Steel",status:"preview",path:"/knowledge/linkoteq-modules/"+slug});
const source=(rows,synchronization="live")=>({schemaVersion:1,synchronization,sourceRevision:sha,lastSuccessfulSync:"2026-12-25T12:00:00.000Z",error:null,products:sanitizeModules(rows,sha)});
test("canonical inventory: every current and future classified route and workbook appears once; regional ID distinct",()=>{
  const upstream=source([raw(MODULE_READINESS_RECORDS[0].slug),raw("future-source-only")]);
  const p=reconcileCatalogue(upstream,MODULE_READINESS_RECORDS,workbooks,verifiedEvidenceProducts);
  assert.equal(p.reconciliation.classifiedWebsite,MODULE_READINESS_RECORDS.length);
  assert.equal(p.reconciliation.workbooks,workbooks.length);
  assert.equal(p.reconciliation.matched,1);
  assert.equal(p.reconciliation.upstreamOnly,1);
  assert.equal(p.reconciliation.websiteOnly,MODULE_READINESS_RECORDS.length-1);
  assert.equal(new Set(p.products.map(r=>r.id)).size,p.products.length);
  for(const r of MODULE_READINESS_RECORDS)assert.ok(p.products.find(x=>x.id==="module:"+r.slug));
  for(const r of LINKOTEQ_MODULE_PROPOSALS)assert.ok(p.products.find(x=>x.id==="module:"+r.slug));
  for(const w of workbooks)assert.ok(p.products.find(x=>x.id==="workbook:"+w.id));
  const ca=p.products.find(r=>r.id==="module:beam-ledge/csa");
  assert.ok(ca);assert.equal(ca.lifecycle,OWNER_APPROVED_PUBLIC_BETA_SLUGS.includes(ca.slug)?"Beta":"Development Preview");assert.equal(ca.url,null);
  assert.ok(p.products.some(r=>r.id==="module:beam-ledge"));
  for(const r of p.products.filter(r=>r.id.startsWith("module:"))){
    assert.equal(r.lifecycle,OWNER_APPROVED_PUBLIC_BETA_SLUGS.includes(r.slug)?"Beta":"Development Preview");assert.equal(r.url,null);assert.equal(r.entitlement,"unverified");
  }
});
test("semantic revision stable across ordering/timestamps, changes on product additions and regional variants",()=>{
  const p=source([raw("beam-ledge"),raw("beam-ledge/csa")]);
  const first=reconcileCatalogue(p,[],[],[]);
  const second=reconcileCatalogue({...p,products:[...p.products].reverse(),lastSuccessfulSync:"other"},[],[],[]);
  assert.equal(first.revision,second.revision);
  assert.notEqual(first.revision,reconcileCatalogue(source([raw("beam-ledge")]),[],[],[]).revision);
  assert.throws(()=>sanitizeModules([raw("beam-ledge/../csa")],sha),/invalid_source/);
  assert.throws(()=>sanitizeModules([raw("beam-ledge"),raw("beam-ledge")],sha),/invalid_source/);
});
test("two cold instances read the same shared LKG without falsely reporting live",async()=>{
  let row=null;
  const store={read:async()=>({snapshot:row?decodeSourceSnapshot(row):null,reachable:true}),
    write:async p=>{row={source_revision:p.sourceRevision,observed_at:p.lastSuccessfulSync,source_rows:[raw("beam-ledge")]};return true}};
  const live=source([raw("beam-ledge")]);
  const first=await refreshSharedSource(store,async()=>live,true);
  assert.equal(first.cacheScope,"shared");
  const bad={...live,products:[],sourceRevision:null,lastSuccessfulSync:null,synchronization:"unavailable",error:"missing_credentials"};
  const second=await refreshSharedSource(store,async()=>bad,false);
  assert.equal(second.source.synchronization,"stale");assert.equal(second.cacheScope,"shared");
  assert.deepEqual(second.source.products,first.source.products);
  const third=await refreshSharedSource(store,async()=>bad,false);
  assert.deepEqual(second,third);
  assert.equal((await refreshSharedSource(null,async()=>bad,false)).cacheScope,"none");
});
test("deployed readback validates full digest, refuses legacy/body hash, stale and missing host evidence",async()=>{
  const products=source([raw("beam-ledge")]).products;
  const revision=catalogRevision(products);
  const body={schemaVersion:1,revision,products,synchronization:"live",cacheScope:"process",sourceRevision:sha,
    lastSuccessfulSync:new Date().toISOString(),error:null,reconciliation:{upstreamComplete:true}};
  const respond=(b,h=revision)=>async()=>Response.json(b,{headers:{"x-linkoteq-catalog-revision":h}});
  assert.equal(await fetchDeployedCatalogRevision(undefined,respond(body)),revision);
  assert.equal(await fetchDeployedCatalogRevision(undefined,respond({...body,cacheScope:"shared"})),revision);
  for(const b of [{...body,synchronization:"stale"},{...body,synchronization:"unavailable"},
    {...body,cacheScope:"none"},{...body,cacheScope:"unknown"},{...body,products:[]},
    {...body,error:"http_error"},{...body,sourceRevision:null},{...body,lastSuccessfulSync:null},
    {...body,lastSuccessfulSync:new Date(Date.now()-86_401_000).toISOString()},
    {...body,lastSuccessfulSync:new Date(Date.now()+61_000).toISOString()},
    {...body,reconciliation:{upstreamComplete:false}}])
    await assert.rejects(fetchDeployedCatalogRevision(undefined,respond(b)),/unverified/);
  await assert.rejects(fetchDeployedCatalogRevision(undefined,respond(body,"a".repeat(16))),/unverified/);
  assert.throws(()=>buildCatalogObservation({canonicalRevision:revision,deployedRevision:revision,businessAgentRevision:revision,sourceProvenance:"test"}),/missing_business_agent_evidence/);
});
test("runtime source verification permits fresh process reads, refuses stale and missing source; no shared store is required",()=>{
  const now=Date.parse("2026-12-26T12:00:00Z");
  const p=reconcileCatalogue({...source([raw("beam-ledge")]),lastSuccessfulSync:new Date(now).toISOString()},[],[],[],"process");
  assert.equal(hasVerifiedLiveCatalogSource(p,now),true);
  assert.equal(hasVerifiedLiveCatalogSource({...p,cacheScope:"shared"},now),true);
  assert.equal(hasVerifiedLiveCatalogSource({...p,cacheScope:"none"},now),false);
  assert.equal(hasVerifiedLiveCatalogSource({...p,synchronization:"stale"},now),false);
  assert.equal(hasVerifiedLiveCatalogSource({...p,sourceRevision:null},now),false);
  assert.equal(hasVerifiedLiveCatalogSource({...p,reconciliation:{...p.reconciliation,upstreamComplete:false}},now),false);
  assert.equal(hasVerifiedLiveCatalogSource(p,now+86_401_000),false);
  const route=fs.readFileSync("app/api/admin/access-manager/runtime-acceptance/route.ts","utf8");
  assert.match(route,/!hasVerifiedLiveCatalogSource\(projection\)/);
  assert.match(route,/catalog_sync_observations/);
  assert.match(route,/canonical_catalog_revision_mismatch/);
});

test("local Postgres snapshot SQL: scoped grants, sanitized real-shaped readback, old write cannot replace newer",async()=>{
  const db=new PGlite();
  try{
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    await db.exec(fs.readFileSync("supabase/sql/cat_001_source_snapshot.sql","utf8"));
    const newer="2026-12-25T12:00:00Z", older="2026-12-25T11:00:00Z";
    await db.exec("set role service_role");
    await db.query("select public.linkoteq_record_catalog_source_snapshot($1,$2,$3::jsonb)",[sha,newer,JSON.stringify([raw("beam-ledge/csa")])]);
    await db.query("select public.linkoteq_record_catalog_source_snapshot($1,$2,$3::jsonb)",["b".repeat(40),older,JSON.stringify([raw("other")])]);
    const result=await db.query("select source_revision,source_rows from public.catalog_source_snapshots");
    assert.equal(result.rows[0].source_revision,sha);
    assert.equal(result.rows[0].source_rows[0].slug,"beam-ledge/csa");
    await assert.rejects(db.query("select public.linkoteq_record_catalog_source_snapshot($1,$2,$3::jsonb)",[sha,newer,JSON.stringify([{...raw("beam-ledge"),secret:"bad"}])]));
    await assert.rejects(db.query("update public.catalog_source_snapshots set source_rows=$1::jsonb,observed_at=$2",[JSON.stringify([{...raw("beam-ledge"),secret:"leak"}]),"2026-12-25T13:00:00Z"]));
    await assert.rejects(db.query("update public.catalog_source_snapshots set observed_at=$1",[older]));
    await db.exec("reset role; set role anon");
    await assert.rejects(db.query("select * from public.catalog_source_snapshots"));
    await assert.rejects(db.query("select public.linkoteq_record_catalog_source_snapshot($1,$2,$3::jsonb)",[sha,newer,JSON.stringify([raw("beam-ledge")])]));
  }finally{await db.close()}
});

test("observation writeback returns ID only on exact readback; rejects denial and mismatch",async()=>{
  const revision="c".repeat(64);
  const obs=buildCatalogObservation({canonicalRevision:revision,deployedRevision:revision,businessAgentRevision:revision,
    sourceProvenance:"fixture:canonical",businessAgentEvidence:"fixture:host"});
  let row;
  const fetcher=async(url,init)=>{
    if(init.method==="POST"){row={id:42,...JSON.parse(init.body)};return Response.json([row]);}
    assert.match(url,/id=eq\.42$/);return Response.json([row]);
  };
  assert.equal(await persistCatalogObservation(obs,{root:"https://example.invalid",key:"fixture",fetcher}),42);
  const mismatch=async(url,init)=>init.method==="POST"?fetcher(url,init):Response.json([{...row,deployed_revision:"d".repeat(64)}]);
  await assert.rejects(persistCatalogObservation(obs,{root:"https://example.invalid",key:"fixture",fetcher:mismatch}),/readback_mismatch/);
  await assert.rejects(persistCatalogObservation(obs,{root:"https://example.invalid",key:"fixture",fetcher:async()=>new Response("",{status:403})}),/write_failed_403/);
});

test("missing upstream never becomes mass deletion or a count of zero",()=>{
  const absent={schemaVersion:1,synchronization:"unavailable",sourceRevision:null,lastSuccessfulSync:null,error:"missing_credentials",products:[]};
  const report=reconcileCatalogue(absent,MODULE_READINESS_RECORDS,workbooks,verifiedEvidenceProducts);
  assert.equal(report.reconciliation.upstream,null);
  assert.equal(report.reconciliation.websiteOnly,null);
  assert.equal(report.reconciliation.upstreamComplete,false);
  assert.equal(report.products.filter(r=>r.id.startsWith("module:")).length,MODULE_READINESS_RECORDS.length);
});


test("Excel audit distinguishes public IDs vs files and unknown private mapping; aliases do not expose paths",async()=>{
  const {reconcileWorkbookInventory}=await import("../scripts/audit-catalog-workbooks.mjs");
  const tree=[{type:"blob",path:"Excell Spreadsheets/one.xls"},{type:"blob",path:"Excell Spreadsheets/two.xlsx"},{type:"blob",path:"Excell Spreadsheets/addin.xla"}];
  const catalog=[{id:"one"},{id:"other"}];
  assert.equal(reconcileWorkbookInventory(catalog,tree,null).orphanSourceFiles,null);
  const present=reconcileWorkbookInventory(catalog,tree,{one:{workbook:{path:tree[0].path,ref:sha}}});
  assert.equal(present.sourceWorkbookFiles,2);assert.equal(present.sourceAddIns,1);
  assert.equal(present.mappedReferenceIds,1);assert.equal(present.unmappedReferenceIds,1);
  assert.equal(present.orphanSourceFiles,1);assert.equal(JSON.stringify(present).includes("Excell Spreadsheets"),false);
});


test("production snapshot and hosted observation activation are fail-closed",()=>{
  const server=fs.readFileSync("lib/unified-product-catalog-server.ts","utf8");
  assert.match(server,/VERCEL_ENV==="production"\s*&&\s*process\.env\.CAT001_SHARED_SNAPSHOT_WRITE_ENABLED==="true"/);
  const producer=fs.readFileSync("scripts/sync-catalog-observation.mjs","utf8");
  assert.doesNotMatch(producer,/process\.env\.BUSINESS_AGENT_CATALOG_(REVISION|EVIDENCE)/);
  assert.match(producer,/business_agent_host_adapter_unavailable/);
});

test("chat validates current revision for every ask and declares degraded sources; CI covers catalog inputs",()=>{
  const chat=fs.readFileSync("app/components/home-agent.tsx","utf8");
  assert.match(chat,/fetch\("\/api\/catalog-chat",\{cache:"no-store"/);
  assert.match(chat,/X-Catalog-Revision/);
  assert.match(chat,/X-Catalog-Synchronization/);
  assert.match(chat,/Source synchronization unavailable/);
  assert.match(chat,/Catalog synchronization is stale/);
  assert.doesNotMatch(chat,/900000|refreshed\.current/);
  const ci=fs.readFileSync(".github/workflows/cat-001-catalog.yml","utf8");
  for(const path of ["lib/linkoteq-modules/catalog.ts","lib/linkoteq-modules/readiness.ts","lib/workbooks/**","lib/tool-access/catalog.ts","lib/tool-discovery.ts","app/components/home-agent.tsx"]) assert.ok(ci.includes(path),path);
});

test("only the exact owner-approved website cohort has product Beta; future and incomplete products stay preview",()=>{
  const a=MODULE_READINESS_RECORDS.find(r=>r.lifecycleStatus==="Beta");
  assert.ok(a);
  const unknown={...a,slug:"future-unapproved-beta",route:"/knowledge/linkoteq-modules/future-unapproved-beta"};
  const upstream=source([raw(a.slug),raw("upstream-unverified-beta")]);
  const p=reconcileCatalogue(upstream,[...MODULE_READINESS_RECORDS,unknown],workbooks,verifiedEvidenceProducts);
  const beta=p.products.filter(r=>r.id.startsWith("module:")&&r.lifecycle==="Beta").map(r=>r.slug);
  assert.deepEqual(beta.sort(),[...OWNER_APPROVED_PUBLIC_BETA_SLUGS].sort());
  assert.equal(p.products.find(r=>r.slug===unknown.slug).lifecycle,"Development Preview");
  assert.equal(p.products.find(r=>r.slug==="upstream-unverified-beta").lifecycle,"Development Preview");
  const regressed=reconcileCatalogue(upstream,[{...a,engineeringReadiness:"INCOMPLETE"}],[],[]);
  assert.equal(regressed.products.find(r=>r.slug===a.slug).lifecycle,"Development Preview");
  assert.equal(regressed.products.find(r=>r.slug===a.slug).entitlement,"unverified");
  assert.equal(regressed.products.find(r=>r.slug===a.slug).url,null);
  const stale={...upstream,synchronization:"stale"};
  assert.equal(reconcileCatalogue(stale,MODULE_READINESS_RECORDS,[],[]).products.filter(r=>r.lifecycle==="Beta").length,44);
});
