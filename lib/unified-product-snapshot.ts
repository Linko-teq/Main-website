import { sanitizeModules, type CatalogProjection } from "./unified-product-catalog.ts";
import {catalogRevision,type UnifiedCatalogProjection} from "./unified-product-reconciliation.ts";

type ReadResult = {snapshot:CatalogProjection|null; reachable:boolean};
export interface SourceSnapshotStore {
  read():Promise<ReadResult>;
  write(source:CatalogProjection):Promise<boolean>;
}
type SnapshotRow={source_revision:unknown;observed_at:unknown;source_rows:unknown};
export function decodeSourceSnapshot(row:SnapshotRow):CatalogProjection {
  if(typeof row.source_revision!=="string"||!/^[a-f0-9]{40}$/.test(row.source_revision)
    ||typeof row.observed_at!=="string"||!Number.isFinite(Date.parse(row.observed_at))) throw Error("invalid_snapshot");
  return {schemaVersion:1,synchronization:"stale",sourceRevision:row.source_revision,
    lastSuccessfulSync:row.observed_at,error:null,products:sanitizeModules(row.source_rows,row.source_revision)};
}
export function sharedSourceSnapshot(root:string|undefined,key:string|undefined,fetcher=fetch):SourceSnapshotStore|null {
  // Values come only from server environment, never an incoming request.
  if(!root||!key)return null;
  const headers={apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"};
  return {
    async read(){
      try{
        const response=await fetcher(root+"/rest/v1/catalog_source_snapshots?source=eq.modules&select=source_revision,observed_at,source_rows",{headers,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(3000)});
        if(!response.ok)return {snapshot:null,reachable:false};
        const rows=await response.json();
        if(!Array.isArray(rows)||rows.length>1)return {snapshot:null,reachable:false};
        return {snapshot:rows.length?decodeSourceSnapshot(rows[0]):null,reachable:true};
      }catch{return {snapshot:null,reachable:false};}
    },
    async write(source){
      if(source.synchronization!=="live"||!source.sourceRevision||!source.lastSuccessfulSync)return false;
      // Reconstruct strictly allowlisted source candidates: never persist tokens,
      // summaries, private source paths, workbook content, or user information.
      const rows=source.products.map(p=>({slug:p.slug,title:p.title,category:p.category,
        status:"preview",path:"/knowledge/linkoteq-modules/"+p.slug}));
      try{
        const sanitized=sanitizeModules(rows,source.sourceRevision);
        if(sanitized.length!==source.products.length)return false;
        const response=await fetcher(root+"/rest/v1/rpc/linkoteq_record_catalog_source_snapshot",{
          method:"POST",headers,body:JSON.stringify({p_revision:source.sourceRevision,p_observed_at:source.lastSuccessfulSync,p_rows:rows}),
          cache:"no-store",redirect:"error",signal:AbortSignal.timeout(3000),
        });
        return response.ok;
      }catch{return false;}
    }
  };
}
/** Shared immutable-source LKG, with explicit degraded state if DB or source is unavailable. */
export async function refreshSharedSource(store:SourceSnapshotStore|null, refresh:()=>Promise<CatalogProjection>,hasCredential:boolean):
  Promise<{source:CatalogProjection;cacheScope:UnifiedCatalogProjection["cacheScope"]}>{
  const shared=store?await store.read():{snapshot:null,reachable:false};
  // No local token, no live claim; even recently recorded shared data is stale.
  const source=await refresh();
  if(source.synchronization==="live"&&hasCredential){
    if(store&&shared.reachable){
      if(shared.snapshot?.sourceRevision===source.sourceRevision && shared.snapshot.lastSuccessfulSync &&
         source.lastSuccessfulSync && Date.parse(shared.snapshot.lastSuccessfulSync)>=Date.parse(source.lastSuccessfulSync) &&
         catalogRevision(shared.snapshot.products)===catalogRevision(source.products))
        return {source,cacheScope:"shared"};
      if(await store.write(source)){
        const readback=await store.read();
        if(readback.reachable && readback.snapshot?.sourceRevision===source.sourceRevision &&
           catalogRevision(readback.snapshot.products)===catalogRevision(source.products))
          return {source,cacheScope:"shared"};
        // Another instance may have published a newer successful observation.
        if(readback.reachable && readback.snapshot)
          return {source:{...readback.snapshot,error:null},cacheScope:"shared"};
      }
    }
    return {source,cacheScope:"process"};
  }
  // Prefer the shared verified snapshot, never a local result that might have
  // been superseded by a different instance.
  if(shared.snapshot)return {source:{...shared.snapshot,synchronization:"stale",error:source.error},cacheScope:"shared"};
  return {source,cacheScope:source.products.length?"process":"none"};
}
