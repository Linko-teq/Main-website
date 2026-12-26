/**
 * CAT-001: versioned, sanitized projection. Never use this public data as an
 * entitlement or release signal. Source metadata is strictly allowlisted.
 */
export const CATALOG_SCHEMA_VERSION = 1 as const;
export const LIFECYCLES = ["Released","Beta","Development Preview","In Development","Planned","Unavailable"] as const;
export type Lifecycle = typeof LIFECYCLES[number];
export type SyncState = "live" | "stale" | "unavailable";
export type LiveVerification = "verified" | "unverified";
export type CatalogProduct = {
  id:string; slug:string; title:string; category:string; lifecycle:Lifecycle|null;
  url:string|null; canonicalUrl:string|null; entitlement:"unverified"; liveVerification:LiveVerification;
  sourceRevision:string|null;
};
export type CatalogProjection = {
  schemaVersion:1; synchronization:SyncState; sourceRevision:string|null;
  lastSuccessfulSync:string|null; error:"missing_credentials"|"http_error"|"invalid_source"|"timeout"|null;
  products:CatalogProduct[];
};
type SourceRow={slug?:unknown;title?:unknown;category?:unknown;status?:unknown;path?:unknown};
const validText=(s:unknown)=>typeof s==="string" && s.length>0 && s.length<=150 &&
  !/[<>@]|https?:|private|secret|token|confidential/i.test(s);
const validSlug=(s:unknown)=>typeof s==="string" && /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(s) && s.length<=100;
const revision=(s:string|null)=>s && /^[a-f0-9]{40}$/.test(s)?s:null;
/** Returns only public metadata; ignores source summary, path, workbook or queue fields. */
export function sanitizeModules(input:unknown, sourceRevision:string|null):CatalogProduct[] {
  if(!Array.isArray(input)||!input.length||input.length>2000)throw Error("invalid_source");
  const used=new Set<string>();
  return input.map((value:SourceRow)=>{
    if(!value || typeof value!=="object" || !validSlug(value.slug) ||
      !validText(value.title)||!validText(value.category)|| value.status!=="preview" ||
      used.has(value.slug as string) ||
      value.path!=="/knowledge/linkoteq-modules/"+value.slug)throw Error("invalid_source");
    const slug=value.slug as string;used.add(slug);
    return {id:"module:"+slug,slug,title:value.title as string,category:value.category as string,
      lifecycle:"Development Preview" as const,url:null,canonicalUrl:null,entitlement:"unverified" as const,
      liveVerification:"unverified" as const,sourceRevision:revision(sourceRevision)};
  });
}
export type CatalogFetch=(url:string,init:RequestInit)=>Promise<Response>;
export type SyncCache={snapshot:CatalogProjection|null};
const empty=():CatalogProjection=>({schemaVersion:CATALOG_SCHEMA_VERSION,synchronization:"unavailable",sourceRevision:null,lastSuccessfulSync:null,error:null,products:[]});
/** A validated last-known-good snapshot is process-local; cross-instance persistence needs a separately approved store. */
export function createCatalogSynchronizer(fetcher:CatalogFetch,cache:SyncCache={snapshot:null},cooldownMs=0){
  let inFlight:Promise<CatalogProjection>|null=null;
  let lastAttempt=0;
  let lastResult:CatalogProjection|null=null;
  return async function synchronize(token:string|undefined,now:()=>string=()=>new Date().toISOString()):Promise<CatalogProjection>{
    // Revalidate immediately when credentials disappear, never report a cached live result.
    if(!token)return attempt(token,now);
    if(inFlight)return inFlight;
    const stamp=Date.parse(now());
    if(cooldownMs>0 && lastResult && Number.isFinite(stamp) &&
       stamp>=lastAttempt && stamp-lastAttempt<cooldownMs)return lastResult;
    inFlight=attempt(token,now);
    try{
      const result=await inFlight;
      if(Number.isFinite(stamp)){lastAttempt=stamp;lastResult=result;}
      return result;
    }finally{inFlight=null;}
  };
  async function attempt(token:string|undefined,now:()=>string):Promise<CatalogProjection>{
    let error:CatalogProjection["error"]=null;
    const startedAt=now();
    if(!token)error="missing_credentials";
    else try{
      const head=await fetcher("https://api.github.com/repos/Linko-teq/linkoteq-modules/git/ref/heads/main",{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(4000)});
      if(!head.ok){error="http_error";throw Error("http_error");}
      const refPayload=await head.json();
      const pinnedRevision=revision(refPayload?.object?.sha);
      if(!pinnedRevision)throw Error("invalid_source");
      const response=await fetcher("https://api.github.com/repos/Linko-teq/linkoteq-modules/contents/catalog.json?ref="+pinnedRevision,{
        headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github.raw+json"},
        cache:"no-store",redirect:"error",signal:AbortSignal.timeout(4000)
      });
      if(!response.ok){error="http_error";}
      else{
        const bytes=await response.text();
        if(bytes.length>1_000_000)throw Error("invalid_source");
        // Pin source fetch to the independently retrieved branch-head commit.
        const sourceRevision=pinnedRevision;
        const products=sanitizeModules(JSON.parse(bytes),sourceRevision);
        const valid:CatalogProjection={schemaVersion:1,synchronization:"live",sourceRevision,
          lastSuccessfulSync:startedAt,error:null,products};
        cache.snapshot=valid;return valid;
      }
    }catch(e){if(error!=="http_error")error=e instanceof Error && (e.name==="TimeoutError"||e.name==="AbortError")?"timeout":"invalid_source";}
    const old=cache.snapshot;
    return old?{...old,synchronization:"stale",error}: {...empty(),error};
  };
}
export const selectCatalogItems=(projection:CatalogProjection)=>projection.products.map(x=>({
  kind:x.id.startsWith("module:")?"module":x.id.startsWith("workbook:")?"workbook":"tool",title:x.title,
  status:x.lifecycle||"Lifecycle pending verification",url:x.url||"",id:x.id,
  sourceRevision:x.sourceRevision
}));
