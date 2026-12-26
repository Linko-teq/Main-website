import "server-only";
import { createCatalogSynchronizer } from "./unified-product-catalog";
import { verifiedEvidenceProducts } from "./unified-product-evidence";
import { MODULE_READINESS_RECORDS } from "./linkoteq-modules/readiness";
import { workbooks } from "./workbooks/catalog";
import { reconcileCatalogue, type UnifiedCatalogProjection } from "./unified-product-reconciliation";
import { sharedSourceSnapshot, refreshSharedSource } from "./unified-product-snapshot";

// Local cooldown is only an optimization. A configured shared store is read before
// fallback, so a cold instance can recover the same sanitized last-known-good source.
const sync = createCatalogSynchronizer(fetch,undefined,30_000);
export async function unifiedCatalog(): Promise<UnifiedCatalogProjection> {
  const token=process.env.MODULE_CATALOG_READ_TOKEN||process.env.WORKBOOK_GITHUB_TOKEN;
  // Protected previews must never write the production database, even if a
  // credential is accidentally bound. Preview can exercise a dedicated test store only.
  const sharedEnabled=process.env.VERCEL_ENV==="production" && process.env.CAT001_SHARED_SNAPSHOT_WRITE_ENABLED==="true";
  const store=sharedEnabled ? sharedSourceSnapshot(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY) : null;
  const {source,cacheScope}=await refreshSharedSource(store,()=>sync(token),!!token);
  return reconcileCatalogue(source,MODULE_READINESS_RECORDS,workbooks,verifiedEvidenceProducts,cacheScope);
}
