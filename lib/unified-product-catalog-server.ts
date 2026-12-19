import "server-only";
import {createCatalogSynchronizer,type CatalogProjection} from "./unified-product-catalog";
const sync=createCatalogSynchronizer(fetch);
export async function unifiedCatalog():Promise<CatalogProjection>{
  return sync(process.env.MODULE_CATALOG_READ_TOKEN||process.env.WORKBOOK_GITHUB_TOKEN);
}
