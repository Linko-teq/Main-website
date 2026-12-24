"use client";
import {useEffect,useState} from "react";
import {services,result,type Service} from "@/lib/command-center/health";

type Row=Partial<ReturnType<typeof result>> & {busy?:boolean; success?:string; source?:string};
type Publishing = {busy?:boolean; error?:string; checked?:string;
  accounts?:Record<string,{direct:string;windsor:string;route:string}|null>};
const labels:Partial<Record<Service,string>>={
  Vercel:"Vercel project API", "Command Center Runner":"External runner",
  "LinkedIn Organic":"LinkedIn · direct read",Facebook:"Facebook · direct read",
  Instagram:"Instagram · direct read","Windsor.ai":"Windsor · GA4 read"
};
type Rows=Partial<Record<Service,Row>>;
const display=(value?:string)=>value?new Date(value).toLocaleString():"—";

export default function ConnectionHealth({token}:{token:string}){
  const [rows,setRows]=useState<Rows>({});
  const [publishing,setPublishing]=useState<Publishing>({});
  async function checkRoutes(){
    setPublishing({busy:true});
    try{
      const r=await fetch("/api/admin/access-manager/connection-health?service=publisher",{
        method:"POST",headers:{Authorization:"Bearer "+token},cache:"no-store",signal:AbortSignal.timeout(28000)
      });
      const data=r.ok?await r.json():{error:result(r.status).status};
      setPublishing(data?.accounts || data?.error ? data : {error:"Invalid response"});
    }catch(e){setPublishing({error:e instanceof Error && e.name==="TimeoutError"?"Timeout":"Check unavailable"});}
  }
  useEffect(()=>{
    setPublishing({});
    const previous:Rows={};
    try {
      for(const id of services){
        const value=localStorage.getItem("connection-success:"+id);
        if(value && Number.isFinite(Date.parse(value))) previous[id]={success:value};
      }
    } catch { /* Storage may be disabled. */ }
    setRows(previous);
  },[token]);
  async function test(id:Service){
    setRows(old=>({...old,[id]:{...old[id],busy:true}}));
    let row:Row=result(503);
    try {
      const response=await fetch("/api/admin/access-manager/connection-health?service="+encodeURIComponent(id),{
        method:"POST",headers:{Authorization:"Bearer "+token},cache:"no-store",signal:AbortSignal.timeout(18000)
      });
      row=response.ok?await response.json():result(response.status);
    } catch(e){row=result(e instanceof Error && e.name==="TimeoutError"?408:503);}
    if(row.status==="Connected" && row.checked){
      row.success=row.checked;
      try {localStorage.setItem("connection-success:"+id,row.checked);} catch {}
    }
    setRows(old=>({...old,[id]:{success:old[id]?.success,...row,busy:false}}));
  }
  const busy=publishing.busy||services.some(id=>rows[id]?.busy);
  return <section aria-label="Connection Health" dir="ltr" style={{padding:16,border:"1px solid #cadbe4",borderRadius:12,marginBottom:16,background:"white",color:"#17334b"}}>
    <h2>Connection Health</h2>
    <p>Last successful read on this browser. A missing direct connection does not rule out a publishing route.</p>
    <button type="button" disabled={busy} onClick={()=>{void checkRoutes(); services.forEach(id=>void test(id));}}>Test all connections</button>
    <h3>News publishing routes</h3>
    <p>Read-only account and image action checks. Posting permissions and video delivery are untested.</p>
    <button type="button" disabled={publishing.busy} onClick={()=>void checkRoutes()}>Check publishing routes</button>
    <p aria-live="polite">{publishing.busy?"Checking routes…":publishing.error||display(publishing.checked)}</p>
    {publishing.accounts && <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,220px),1fr))",gap:12}}>
      {["LinkedIn","Facebook","Instagram"].map(name=>{
        const account=publishing.accounts?.[name];
        return <article key={name} style={{border:"1px solid #cadbe4",borderRadius:10,padding:12}}>
          <strong>{name}</strong>
          {account?<><p>Direct · {account.direct}</p><p>Windsor · {account.windsor}</p><b>{account.route}</b></>:<p>Check unavailable</p>}
        </article>;
      })}
    </div>}
    <h3>API reads and external services</h3>
    <p>Vercel API access and the current build source are checked separately. The external runner requires a configured endpoint.</p>
    <div style={{overflowX:"auto"}}><table style={{width:"100%",textAlign:"left",borderSpacing:"10px"}}>
      <thead><tr>{["Service","Status","Permission","Last success","Checked","Error","Action"].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{services.map(id=>{
        const row=rows[id],ok=row?.status==="Connected";
        return <tr key={id}>
          <th scope="row">{labels[id]||id}{row?.source && <div>{row.source}</div>}</th>
          <td aria-live="polite" style={{color:ok?"#146344":"#854214"}}>{row?.busy?"Testing…":ok?"Connected":row?.status==="Missing configuration"?"Not configured":row?.status?"Failed":"Untested"}</td>
          <td>{row?.permission||"Unknown"}</td><td>{display(row?.success)}</td><td>{display(row?.checked)}</td>
          <td>{ok?"—":row?.status||"—"}</td>
          <td><button type="button" disabled={row?.busy} onClick={()=>void test(id)}>Test Connection</button></td>
        </tr>;
      })}</tbody>
    </table></div>
  </section>;
}
