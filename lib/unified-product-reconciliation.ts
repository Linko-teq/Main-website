import { createHash } from "node:crypto";
import { sanitizeModules, type CatalogProduct, type CatalogProjection } from "./unified-product-catalog.ts";

import { isOwnerApprovedPublicBeta } from "./linkoteq-modules/public-beta-cohort.ts";

export type WebsiteModule = { slug: string; title: string; category: string; route: string; engineeringReadiness?: string; lifecycleStatus?: string };
export type WorkbookMetadata = { id: string; title: string; category: string };
export type Reconciliation = {
  upstream: number|null; classifiedWebsite: number; matched: number|null;
  websiteOnly: number|null; upstreamOnly: number|null; metadataDifferences: number|null;
  workbooks: number; upstreamComplete: boolean;
};
export type UnifiedCatalogProjection = CatalogProjection & {
  revision: string;
  reconciliation: Reconciliation;
  cacheScope: "shared" | "process" | "none";
};
/**
 * Verify a fresh successful source read, independently of cache durability.
 * Owner decision 2026-12-26: process-local cache is sufficient for CAT-001
 * live observation. It is NOT evidence of cross-instance LKG availability.
 * Missing, stale or failed live reads always fail closed.
 */
export function hasVerifiedLiveCatalogSource(projection: Pick<UnifiedCatalogProjection,
  "schemaVersion" | "synchronization" | "cacheScope" | "sourceRevision" | "lastSuccessfulSync" | "error" | "reconciliation">,
  now = Date.now()): boolean {
  const observed = typeof projection.lastSuccessfulSync === "string" ? Date.parse(projection.lastSuccessfulSync) : NaN;
  return projection.schemaVersion === 1 && projection.synchronization === "live" &&
    (projection.cacheScope === "process" || projection.cacheScope === "shared") &&
    typeof projection.sourceRevision === "string" && /^[a-f0-9]{40}$/.test(projection.sourceRevision) &&
    projection.error === null && projection.reconciliation?.upstreamComplete === true &&
    Number.isFinite(observed) && observed <= now + 60_000 && observed >= now - 86_400_000;
}

/** Hash the semantic, allowlisted projection; timestamps, errors and input order do not change the revision. */
export function catalogRevision(products: readonly CatalogProduct[]): string {
  const rows = products.map(p => [
    p.id, p.slug, p.title, p.category, p.lifecycle, p.url, p.canonicalUrl,
    p.entitlement, p.liveVerification, p.sourceRevision,
  ]).sort((a,b) => String(a[0]) < String(b[0]) ? -1 : String(a[0]) > String(b[0]) ? 1 : 0);
  return createHash("sha256").update(JSON.stringify({schemaVersion:1,products:rows})).digest("hex");
}

/**
 * The private upstream owns its generated candidates; Website owns its classified routes
 * (including regional variants). Neither source can assert access. Product Beta is
 * restricted to the explicit owner-approved Website cohort, never upstream metadata.
 * Workbook identity is namespaced, so related module/workbook IDs never collide.
 */
export function reconcileCatalogue(
  upstream: CatalogProjection,
  classified: readonly WebsiteModule[],
  workbooks: readonly WorkbookMetadata[],
  evidence: readonly CatalogProduct[],
  cacheScope: UnifiedCatalogProjection["cacheScope"] = "none",
): UnifiedCatalogProjection {
  const website = classified.length ? sanitizeModules(classified.map(r => ({
    slug:r.slug,title:r.title,category:r.category,path:r.route,status:"preview",
  })), null) : [];
  const upstreamBySlug = new Map(upstream.products.map(p=>[p.slug,p]));
  const websiteSlugs = new Set(website.map(p=>p.slug));
  const matched = website.filter(p=>upstreamBySlug.has(p.slug));
  const websiteOnly = website.filter(p=>!upstreamBySlug.has(p.slug));
  const upstreamOnly = upstream.products.filter(p=>!websiteSlugs.has(p.slug));
  const metadataDifferences = matched.filter(p=>{
    const u=upstreamBySlug.get(p.slug)!;
    return p.title!==u.title || p.category!==u.category;
  }).length;
  // Website metadata wins for an actual classified route; the upstream SHA is evidence,
  // not an indication that its metadata/engine authorizes the website module.
  const recordsBySlug = new Map(classified.map(record=>[record.slug,record]));
  const modules: CatalogProduct[] = website.map(p=>{
    const record=recordsBySlug.get(p.slug);
    const beta=record?.lifecycleStatus==="Beta" && isOwnerApprovedPublicBeta(p.slug,record.engineeringReadiness??"");
    return {...p,lifecycle:beta?"Beta":"Development Preview",sourceRevision:upstreamBySlug.get(p.slug)?.sourceRevision??null};
  });
  const workbookProducts: CatalogProduct[] = workbooks.map(w=>{
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(w.id) || !w.title || !w.category) throw Error("invalid_workbook_metadata");
    return {id:"workbook:"+w.id,slug:w.id,title:w.title,category:w.category,
      lifecycle:null,url:"/learning/workbooks/"+w.id,canonicalUrl:"https://www.linkoteq.com/learning/workbooks/"+w.id,
      entitlement:"unverified",liveVerification:"unverified",sourceRevision:null};
  });
  const products=[...evidence,...modules,...upstreamOnly,...workbookProducts].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  if(new Set(products.map(p=>p.id)).size!==products.length) throw Error("duplicate_catalog_id");
  const observed=upstream.synchronization!=="unavailable";
  return {...upstream,products,revision:catalogRevision(products),cacheScope,reconciliation:{
    upstream:observed?upstream.products.length:null,classifiedWebsite:website.length,matched:observed?matched.length:null,
    websiteOnly:observed?websiteOnly.length:null,upstreamOnly:observed?upstreamOnly.length:null,metadataDifferences:observed?metadataDifferences:null,
    workbooks:workbooks.length,upstreamComplete:upstream.synchronization==="live",
  }};
}
