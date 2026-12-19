import "server-only";
import {createCatalogSynchronizer,type CatalogProjection} from "./unified-product-catalog";
import {verifiedEvidenceProducts} from "./unified-product-evidence";
// A brief in-process cooldown avoids unauthenticated traffic exhausting GitHub API quotas.
const sync=createCatalogSynchronizer(fetch,undefined,30_000);
/** One projection shared by website, chat, business/marketing consumers and admin. */
export async function unifiedCatalog():Promise<CatalogProjection>{
  const modules=await sync(process.env.MODULE_CATALOG_READ_TOKEN||process.env.WORKBOOK_GITHUB_TOKEN);
  return {...modules,products:[...verifiedEvidenceProducts,...modules.products]};
}
