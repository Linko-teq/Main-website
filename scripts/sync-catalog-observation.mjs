#!/usr/bin/env node
/**
 * Fail-closed automated producer for public.catalog_sync_observations.
 * NEVER falls back to canonical revision when deployed or Business Agent evidence is missing.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export function computeCanonicalCatalogRevision(repoRoot = process.cwd()) {
  const catalogPath = path.resolve(repoRoot, "lib/linkoteq-modules/catalog.ts");
  const raw = fs.readFileSync(catalogPath, "utf8");
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
}

export async function fetchDeployedCatalogRevision(endpoint = "https://www.linkoteq.com/api/catalog-chat") {
  const res = await fetch(endpoint, { method: "GET", headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`deployed_catalog_http_${res.status}`);
  const headerRev = res.headers.get("x-linkoteq-catalog-revision")?.trim();
  if (headerRev) return headerRev;
  const text = await res.text();
  if (!text.trim()) throw new Error("deployed_catalog_empty_response");
  return crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);
}

export function buildCatalogObservation({ repoRoot = process.cwd(), deployedRevision, businessAgentRevision, sourceProvenance, producer = "automated-catalog-sync-producer" }) {
  const canonicalRevision = computeCanonicalCatalogRevision(repoRoot);
  if (typeof deployedRevision !== "string" || !deployedRevision.trim()) {
    throw new Error("missing_deployed_catalog_revision");
  }
  if (typeof businessAgentRevision !== "string" || !businessAgentRevision.trim()) {
    throw new Error("missing_business_agent_catalog_revision");
  }
  if (typeof sourceProvenance !== "string" || !sourceProvenance.trim()) {
    throw new Error("missing_source_provenance");
  }
  return {
    canonical_revision: canonicalRevision,
    deployed_revision: deployedRevision.trim(),
    business_agent_revision: businessAgentRevision.trim(),
    source_provenance: sourceProvenance.trim(),
    producer,
    synchronized: canonicalRevision === deployedRevision.trim() && canonicalRevision === businessAgentRevision.trim(),
    observed_at: new Date().toISOString(),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const deployedRevision = process.env.DEPLOYED_CATALOG_REVISION || (await fetchDeployedCatalogRevision());
  const obs = buildCatalogObservation({
    deployedRevision,
    businessAgentRevision: process.env.BUSINESS_AGENT_CATALOG_REVISION,
    sourceProvenance: process.env.GITHUB_SHA ? `github:${process.env.GITHUB_SHA}` : "",
  });
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/catalog_sync_observations`, {
      method: "POST",
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        canonical_revision: obs.canonical_revision,
        deployed_revision: obs.deployed_revision,
        business_agent_revision: obs.business_agent_revision,
        source_provenance: obs.source_provenance,
        producer: obs.producer,
        observed_at: obs.observed_at,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`supabase_persist_failed_${res.status}`);
  }
  console.log(JSON.stringify(obs, null, 2));
}
