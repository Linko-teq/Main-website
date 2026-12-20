"use client";
import {useEffect,useState} from "react";
import {services,result,type Service} from "@/lib/command-center/health";

type Row=Partial<ReturnType<typeof result>> & {busy?:boolean; success?:string};
type Rows=Partial<Record<Service,Row>>;
const display=(value?:string)=>value?new Date(value).toLocaleString():"—";

export default function ConnectionHealth({token}:{token:string}){
  const [rows,setRows]=useState<Rows>({});
  useEffect(()=>{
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
    setRows(old=>({...old,[id]:{...old[id],...row,busy:false}}));
  }
  const busy=services.some(id=>rows[id]?.busy);
  return <section aria-label="Connection Health" dir="ltr" style={{padding:16,border:"1px solid #cadbe4",borderRadius:12,marginBottom:16,background:"white",color:"#17334b"}}>
    <h2>Connection Health</h2>
    <p>Read checks only · Last success on this browser · Windsor.ai checks backup GA4 reads only.</p>
    <button type="button" disabled={busy} onClick={()=>services.forEach(id=>void test(id))}>Test all connections</button>
    <div style={{overflowX:"auto"}}><table style={{width:"100%",textAlign:"left",borderSpacing:"10px"}}>
      <thead><tr>{["Service","Status","Permission","Last success","Checked","Error","Action"].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{services.map(id=>{
        const row=rows[id],ok=row?.status==="Connected";
        return <tr key={id}>
          <th scope="row">{id}</th>
          <td aria-live="polite" style={{color:ok?"#146344":"#854214"}}>{row?.busy?"Testing…":ok?"Connected":row?.status?"Failed":"Untested"}</td>
          <td>{row?.permission||"Unknown"}</td><td>{display(row?.success)}</td><td>{display(row?.checked)}</td>
          <td>{ok?"—":row?.status||"—"}</td>
          <td><button type="button" disabled={row?.busy} onClick={()=>void test(id)}>Test Connection</button></td>
        </tr>;
      })}</tbody>
    </table></div>
  </section>;
}
