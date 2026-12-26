#!/usr/bin/env node
/** CAT-001: an observation is never synthesized from missing evidence.
 * This producer is intended for the existing authorized server-side workflow.
 * No schedule or credential is created here.
 */
import { pathToFileURL } from "node:url";
import { createCatalogSynchronizer } from "../lib/unified-product-catalog.ts";
import { catalogRevision, reconcileCatalogue } from "../lib/unified-product-reconciliation.ts";
import { MODULE_READINESS_RECORDS } from "../lib/linkoteq-modules/readiness.ts";
import { workbooks } from "../lib/workbooks/catalog.ts";
import { verifiedEvidenceProducts } from "../lib/unified-product-evidence.ts";

const isRevision=value=>typeof value==="string" && /^[a-f0-9]{64}$/.test(value);
export const computeCanonicalCatalogRevision = products => catalogRevision(products);
export async function readCanonicalCatalog(token, fetcher=fetch){
  const source=await createCatalogSynchronizer(fetcher)(token);
  if(source.synchronization!=="live")throw Error("canonical_source_unverified");
  return reconcileCatalogue(source,MODULE_READINESS_RECORDS,workbooks,verifiedEvidenceProducts);
}
export async function fetchDeployedCatalogRevision(endpoint="https://www.linkoteq.com/linkoteq-product-catalog.json",fetcher=fetch){
  const res=await fetcher(endpoint,{headers:{Accept:"application/json"},redirect:"error",cache:"no-store",signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error("deployed_catalog_http_"+res.status);
  const revision=res.headers.get("x-linkoteq-catalog-revision");
  const body=await res.json();
  if(!isRevision(revision)||body.schemaVersion!==1||body.synchronization!=="live"||body.cacheScope!=="shared"
      ||body.revision!==revision||!Array.isArray(body.products)||catalogRevision(body.products)!==revision)
    throw Error("deployed_catalog_revision_unverified");
  return revision;
}
export function buildCatalogObservation({canonicalRevision,deployedRevision,businessAgentRevision,sourceProvenance,businessAgentEvidence,producer="automated-catalog-sync-producer"}){
  if(!isRevision(canonicalRevision))throw Error("missing_canonical_catalog_revision");
  if(!isRevision(deployedRevision))throw Error("missing_deployed_catalog_revision");
  if(!isRevision(businessAgentRevision))throw Error("missing_business_agent_catalog_revision");
  if(typeof sourceProvenance!=="string"||!sourceProvenance.trim())throw Error("missing_source_provenance");
  // Business Agent evidence must be supplied by the authorized host/owner
  // readback. An env value or website response alone is not an observation.
  if(typeof businessAgentEvidence!=="string"||!businessAgentEvidence.trim())throw Error("missing_business_agent_evidence");
  return {canonical_revision:canonicalRevision,deployed_revision:deployedRevision,business_agent_revision:businessAgentRevision,
    source_provenance:sourceProvenance.trim()+";agent:"+businessAgentEvidence.trim(),producer,
    synchronized:canonicalRevision===deployedRevision&&canonicalRevision===businessAgentRevision,observed_at:new Date().toISOString()};
}
/** Existing authorized write path only. Return success only after exact database readback.
 * The current production service_role is read-only on this table; do not widen it.
 */
export async function persistCatalogObservation(obs,{root,key,fetcher=fetch}){
  if(!root||!key)throw Error("observation_writer_not_configured");
  const headers={apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"};
  const row={canonical_revision:obs.canonical_revision,deployed_revision:obs.deployed_revision,
    business_agent_revision:obs.business_agent_revision,source_provenance:obs.source_provenance,
    producer:obs.producer,observed_at:obs.observed_at};
  const response=await fetcher(root+"/rest/v1/catalog_sync_observations",{
    method:"POST",headers:{...headers,Prefer:"return=representation"},body:JSON.stringify(row),
    redirect:"error",signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error("observation_write_failed_"+response.status);
  const inserted=await response.json();
  if(!Array.isArray(inserted)||inserted.length!==1||!Number.isSafeInteger(inserted[0].id))
    throw Error("observation_insert_unverified");
  const readback=await fetcher(root+"/rest/v1/catalog_sync_observations?id=eq."+inserted[0].id,{
    headers,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
  if(!readback.ok)throw Error("observation_readback_failed");
  const actual=await readback.json();
  if(!Array.isArray(actual)||actual.length!==1||Object.keys(row).some(k=>k==="observed_at"?
      Date.parse(actual[0][k])!==Date.parse(row[k]):actual[0][k]!==row[k]))throw Error("observation_readback_mismatch");
  return inserted[0].id;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const projection=await readCanonicalCatalog(process.env.MODULE_CATALOG_READ_TOKEN||process.env.WORKBOOK_GITHUB_TOKEN);
  const deployedRevision=await fetchDeployedCatalogRevision();
  // The Business Agent's authenticated knowledge/answer readback is not exposed
  // through an approved machine-readable host adapter yet. Environment strings,
  // a website response, or an owner-facing draft cannot attest to that host.
  if(process.argv.includes("--writeback"))throw Error("business_agent_host_adapter_unavailable");
  console.log(JSON.stringify({canonical_revision:projection.revision,deployed_revision:deployedRevision,
    business_agent_revision:null,synchronized:false,source_provenance:"modules:"+projection.sourceRevision,
    writeback:"blocked_business_agent_host_adapter"},null,2));
}
