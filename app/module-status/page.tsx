"use client";
import {useEffect,useState} from "react";
import {deadline,nextSteps,labels} from "@/lib/module-flow";
export default function Tracking(){
 const [row,set]=useState<Record<string,string>|null>(null);
 useEffect(()=>{const [id,key]=location.hash.slice(1).split(".");
 fetch("/api/module-request/status",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,key})})
 .then(r=>r.ok?r.json():{}).then(set).catch(()=>set({}));},[]);
 return <main style={{maxWidth:600,margin:"10vh auto",padding:24}}><h1>Module request</h1>
 {!row?"Checking…":!row.status?"Request unavailable. Check your private link.":<>
 <h2>{labels[row.status]}</h2><p>Submitted {new Date(row.created_at).toLocaleString()}</p>
 {nextSteps[row.status]&&<p>48-hour publication target: {new Date(deadline(row.created_at)).toLocaleString()}. Release requires validation and owner approval.</p>}
 {row.review_note&&<p>{row.review_note}</p>}
 {row.release_path&&<a href={row.release_path}>Open released module</a>}
 <p>Refresh to check for updates. Keep this link private.</p></>}
 </main>
}