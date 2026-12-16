"use client";
import {useState,useEffect} from "react";
import {deadline,queueFor,labels,nextSteps} from "@/lib/module-flow";
type Row={id:string;revision:number;email:string;details:string;extension:string;status:string;created_at:string;review_note:string;release_path:string;module_request_events:{revision:number;recorded_at:string;status:string;owner_mail:string;customer_mail:string}[]};
const api="/api/admin/access-manager/module-requests";
export default function ModuleInbox({token}:{token:string}){
 const [reports,showReports]=useState<{slug:string;kind:string;reporters:number}[]>([]);
 const [filter,choose]=useState("All");
 const [rows,set]=useState<Row[]>([]),[error,err]=useState(""),[busy,lock]=useState(false),[mail,configured]=useState<boolean>(),[now,tick]=useState(Date.now);
 const headers={Authorization:"Bearer "+token,"Content-Type":"application/json"};
 async function run(body?:object){
  lock(true);err("");
  try{
   if(body){const res=await fetch(api,{method:"POST",headers,body:JSON.stringify(body)});if(!res.ok)throw Error((await res.json()).error||"Unable to update request.")}
   const r=await fetch(api,{headers,cache:"no-store"});if(!r.ok)throw Error("Inbox unavailable.");
   const data=await r.json();const focus=new URLSearchParams(location.search).get("moduleRequest");
   set(data.rows.sort((a:Row,b:Row)=>Number(b.id===focus)-Number(a.id===focus)||Date.parse(a.created_at)-Date.parse(b.created_at)));configured(data.mail);showReports(data.reports||[]);
  }catch(e){err(e instanceof Error?e.message:"Please refresh.")}finally{lock(false)}
 }
 useEffect(()=>{void run();const timer=setInterval(()=>tick(Date.now()),60000);return ()=>clearInterval(timer)},[token]);
 async function download(r:Row){
  try{const res=await fetch(api+"?download="+r.id,{headers});if(!res.ok)throw Error();
   const a=document.createElement("a");a.href=URL.createObjectURL(await res.blob());a.download="sample."+r.extension+".bin";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }catch{err("Download unavailable.")}
 }
 function change(r:Row,status:string){
  const note=status==="rejected"?prompt("Reason visible to requester")?.trim():null;
  if(status==="rejected"&&!note)return;
  const path=status==="released"?prompt("Validated production module path /knowledge/linkoteq-modules/…"):null;
  if(status==="released"&&!path)return;
  if(confirm("Confirm "+labels[status]+" for "+r.id.slice(0,8)+"? This updates tracking and attempts email notifications."))void run({id:r.id,revision:r.revision,status,note,path});
 }
 function matches(r:Row,f:string){
  return f==="All"||queueFor(r.status)===f||(f==="Overdue"&&!!nextSteps[r.status]&&deadline(r.created_at)<=now);
 }
 return <section style={{marginBlock:18}}><h3>Module requests ({rows.length})</h3>
 <button disabled={busy} onClick={()=>void run()}>Refresh requests</button>
 <details><summary>Module feedback by category</summary>{reports.map(x=><p key={x.slug+x.kind}>{x.slug} · {x.kind} · {x.reporters}</p>)}</details>
 {mail===false&&<p role="alert">Email unavailable. Check Namecheap Private Email credentials in Production.</p>}
 {error&&<p role="alert">{error}</p>}
 <p>Release target is 48 hours from receipt, subject to validation and owner approval.</p>
 <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
 {["All","Review","GPT10 P1","Development","Release queue","Overdue","History"].map(f=>
  <button key={f} aria-pressed={filter===f} onClick={()=>choose(f)}>{f} ({rows.filter(r=>matches(r,f)).length})</button>)}
 </div>
 {rows.filter(r=>matches(r,filter)).map(r=>{
 const events=r.module_request_events.slice().sort((a,b)=>a.revision-b.revision),last=events[events.length-1];
 const hours=Math.ceil((deadline(r.created_at)-now)/3600000);
 return <article key={r.id} style={{border:"1px solid #9ababb",padding:16,borderRadius:12,marginBlock:12,overflowWrap:"anywhere"}}>
 <h4>{labels[r.status]||r.status} · {r.id}</h4>
 <p>{r.email} · {new Date(r.created_at).toLocaleString()}</p>
 {nextSteps[r.status]&&<strong style={{color:hours<=4?"#ad3216":"inherit"}}>{hours<=0?"Overdue":"Due in "+hours+"h"} · Target {new Date(deadline(r.created_at)).toLocaleString()}</strong>}
 <p style={{whiteSpace:"pre-wrap"}}>{r.details}</p>
 <button onClick={()=>void download(r)}>Download quarantined sample (.{r.extension}.bin)</button>
 <p>Untrusted attachment. Scan before opening. Never enable macros.</p>
 <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{nextSteps[r.status]?.map(s=><button key={s} disabled={busy} onClick={()=>change(r,s)}>{s==="approved"?"Approve & queue P1":s==="rejected"?"Reject":s==="released"?"Approve published link":labels[s]}</button>)}</div>
 {r.review_note&&<p>{r.review_note}</p>}{r.release_path&&<a href={r.release_path}>Released module</a>}
 <details><summary>History · owner email {last?.owner_mail} · requester email {last?.customer_mail}</summary>
 {events.map(e=><p key={e.revision}>{new Date(e.recorded_at).toLocaleString()} · {labels[e.status]} · {e.owner_mail} / {e.customer_mail}</p>)}
 {mail&&nextSteps[r.status]&&last&&(last.owner_mail!=="accepted"||last.customer_mail!=="accepted")&&<button disabled={busy} onClick={()=>{if(confirm("Send missing notifications for current status?"))void run({id:r.id,revision:r.revision,retry:true})}}>Send missing notifications</button>}
 </details></article>})}</section>
}