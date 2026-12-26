"use client";
import {useEffect,useState} from "react";
import type {UnifiedCatalogProjection} from "@/lib/unified-product-reconciliation";
/** Read-only visibility into the same public projection consumed by agents. */
export default function ProductCatalogHealth(){
  const [state,setState]=useState<UnifiedCatalogProjection|null>(null);
  const [error,setError]=useState(false);
  useEffect(()=>{
    const ctl=new AbortController();
    fetch("/api/product-catalog",{cache:"no-store",signal:ctl.signal})
      .then(async r=>{if(!r.ok)throw Error("unavailable");return r.json() as Promise<UnifiedCatalogProjection>})
      .then(v=>{if(!ctl.signal.aborted)setState(v)})
      .catch(()=>{if(!ctl.signal.aborted)setError(true)});
    return ()=>ctl.abort();
  },[]);
  const modules=state?.products.filter(p=>p.id.startsWith("module:"))||[];
  const other=state?(state.products.length-modules.length-state.reconciliation.workbooks):0;
  return <section aria-label="CAT-001 unified product catalog synchronization" style={{padding:16,border:"1px solid currentColor",borderRadius:8,marginBottom:16}}>
    <h3>CAT-001 · Unified Product Catalog</h3>
    {error?<p role="alert">Catalog endpoint unavailable; synchronization cannot be verified.</p>:
    !state?<p role="status">Checking catalog synchronization…</p>:<>
      <p>Synchronization: <strong>{state.synchronization}</strong>{state.error?<> ({state.error})</>:null} · Module candidates: {modules.length} · Excel references: {state.reconciliation.workbooks} · Reviewed tools/products/importers: {other} · All records: {state.products.length}</p>
      <p>Module source revision: <code>{state.sourceRevision||"Unverified"}</code></p>
      <p>Unified catalog revision: <code>{state.revision}</code></p>
      <p>Last successful synchronization: {state.lastSuccessfulSync||"None verified"}</p>
      <p>Cache: {state.cacheScope}. Classified routes: {state.reconciliation.classifiedWebsite}; upstream: {state.reconciliation.upstream??"unverified"}; matched: {state.reconciliation.matched??"unverified"}; website-only: {state.reconciliation.websiteOnly??"unverified"}; upstream-only: {state.reconciliation.upstreamOnly??"unverified"}. Catalog listings do not grant access. Module prototypes are not production releases.</p>
      <a href="/api/product-catalog">Inspect sanitized catalog JSON</a>
    </>}
  </section>;
}
