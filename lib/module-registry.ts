import {unifiedCatalog} from "./unified-product-catalog-server";
/** Backward-compatible reader; synchronization errors are exposed, never silently replaced. */
export async function moduleCatalog(){return unifiedCatalog();}
export async function moduleRows(){
  const projection=await moduleCatalog();
  return projection.products.filter(p=>p.id.startsWith("module:")).map(p=>({
    slug:p.slug,title:p.title,category:p.category,available:false,
    lifecycle:p.lifecycle,liveVerification:p.liveVerification,
    synchronization:projection.synchronization,sourceRevision:projection.sourceRevision
  }));
}
