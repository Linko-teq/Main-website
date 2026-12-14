"use client";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";

export default function Report({slug}:{slug:string}) {
 const [status,setStatus]=useState("");
 return <details><summary>Report an issue</summary>
 <form onSubmit={async event=>{
   event.preventDefault();
   const form=event.currentTarget;
   const data=new FormData(form);
   setStatus("Sending…");
   try {
     const client=getSupabase();
     if(!client) throw Error();
     if(!(await client.auth.getSession()).data.session) return setStatus("Sign in to send a report.");
     const {error}=await client.rpc("report_module_issue",{module_slug:slug,issue_kind:String(data.get("kind")),details:String(data.get("note")).trim()});
     if(error) throw error;
     form.reset();
     setStatus("Report saved for review.");
   } catch {setStatus("Could not save. Please try again later.");}
 }}>
 <label>Issue <select name="kind"><option>Link</option><option>Calculation</option><option>Interface</option><option>AI answer</option></select></label>
 <p>Signed-in reports replace your previous report for this category. Omit personal and project data.</p>
 <label>What happened? Include expected results and units.<textarea required name="note" minLength={4} maxLength={800}/></label>
 <button disabled={status==="Sending…"}>Send report</button>
 <p role="status">{status}</p></form></details>;
}
