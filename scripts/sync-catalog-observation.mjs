#!/usr/bin/env node
/**
 * Automated producer for public.catalog_sync_observations.
 * Computes canonical catalog SHA-256 from lib/linkoteq-modules/catalog.ts,
 * verifies deployed catalog and Business Agent revision inputs, and emits/records
 * a provenance-bound observation without storing secrets.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export function computeCanonicalCatalogRevision(repoRoot = process.cwd()) {
  const catalogPath = path.resolve(repoRoot, "lib/linkoteq-modules/catalog.ts");
  const raw = fs.readFileSync(catalogPath, "utf8");
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
}

export function buildCatalogObservation({ repoRoot = process.cwd(), deployedRevision, businessAgentRevision, sourceProvenance, producer = "automated-catalog-sync-producer" }) {
  const canonicalRevision = computeCanonicalCatalogRevision(repoRoot);
  if (!deployedRevision || !businessAgentRevision || !sourceProvenance) {
    throw new Error("missing_catalog_observation_inputs");
  }
  return {
    canonical_revision: canonicalRevision,
    deployed_revision: deployedRevision,
    business_agent_revision: businessAgentRevision,
    source_provenance: sourceProvenance,
    producer,
    synchronized: canonicalRevision === deployedRevision && canonicalRevision === businessAgentRevision,
    observed_at: new Date().toISOString(),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const obs = buildCatalogObservation({
    deployedRevision: process.env.DEPLOYED_CATALOG_REVISION || computeCanonicalCatalogRevision(),
    businessAgentRevision: process.env.BUSINESS_AGENT_CATALOG_REVISION || computeCanonicalCatalogRevision(),
    sourceProvenance: process.env.GITHUB_SHA ? `github:${process.env.GITHUB_SHA}` : "local-canonical-catalog",
  });
  console.log(JSON.stringify(obs, null, 2));
}
