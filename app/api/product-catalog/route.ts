import {unifiedCatalog} from "@/lib/unified-product-catalog-server";
export const dynamic="force-dynamic";
/** Public metadata only. Never grants module access or exposes source private URLs. */
export async function GET(){
  const projection=await unifiedCatalog();
  return Response.json(projection,{headers:{"Cache-Control":"no-store, max-age=0","X-Linkoteq-Catalog-Revision":projection.revision,"X-Catalog-Revision":projection.revision,"X-Catalog-Source-Revision":projection.sourceRevision||"unavailable","X-Catalog-Synchronization":projection.synchronization}});
}
