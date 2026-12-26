"use client";

import { useState, useRef } from "react";
import { Send, MessagesSquare } from "lucide-react";

import {answer, type Item} from "@/lib/catalog-chat";

const questions = [
  "Which tools can I use today?",
  "Is there a CSA concrete shear wall module?",
  "Can I turn structural drawings into a 3D model?",
];

export default function HomeAgent() {
  const [history,setHistory]=useState<(ReturnType<typeof answer>&{question:string})[]>([]);
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const log=useRef<HTMLDivElement>(null);

  async function ask(value:string) {
    const question=value.trim();
    if(!question || busy) return;
    setBusy(true);
    try {
      const r=await fetch("/api/catalog-chat",{cache:"no-store",signal:AbortSignal.timeout(10000)});
      const revision=r.headers.get("X-Catalog-Revision");
      const synchronization=r.headers.get("X-Catalog-Synchronization");
      if(!r.ok || !revision || !/^[a-f0-9]{64}$/.test(revision) ||
        revision!==r.headers.get("X-Linkoteq-Catalog-Revision") ||
        !["live","stale","unavailable"].includes(synchronization??"")) throw Error("unverified catalog");
      const rows:Item[]=await r.json();
      if(!Array.isArray(rows)) throw Error("invalid catalog");
      const result=answer(question,rows,history[history.length-1]?.topic);
      const notice=synchronization==="live"?"": synchronization==="stale"
        ?"Catalog synchronization is stale; results may not reflect recent changes. / فهرست ممکن است به‌روز نباشد. "
        :"Source synchronization unavailable; only known catalog entries are shown. / همگام‌سازی منبع در دسترس نیست. ";
      setHistory(h=>[...h.slice(-19),{question,...result,text:notice+result.text}]);
      setInput("");
    } catch {
      setHistory(h=>[...h.slice(-19),{question,text:"Catalog unavailable. Please try again. / دریافت فهرست ممکن نشد.",links:[],topic:""}]);
    } finally {
      setBusy(false);
      requestAnimationFrame(()=>log.current?.lastElementChild?.scrollIntoView({block:"nearest"}));
    }
  }

  return (
    <section className="homeModelCard" aria-labelledby="home-agent-title"
      style={{padding:"clamp(16px, 2vw, 28px)", display:"grid", gap:14, minWidth:0,fontSize:"1rem"}}>
      <div style={{display:"flex", alignItems:"center", gap:12}}>
        <MessagesSquare size={28} color="var(--home-teal)" aria-hidden="true" />
        <h2 id="home-agent-title" style={{fontSize:"clamp(1.4rem, 2.3vw, 2rem)"}}>Linkoteq Tool</h2>
      </div>
      <div ref={log} role="log" aria-label="Catalog conversation" style={{maxHeight:300,overflowY:"auto",overflowWrap:"anywhere"}}>
        <p>Search our engineering tools, modules and calculation resources. This chat doesn’t run calculations.</p>
        {history.map(({question,text,links},i)=><div key={i} style={{marginTop:12}}>
          <div dir="auto" style={{background:"var(--home-action)",color:"white",borderRadius:12,padding:"8px 12px",marginInlineStart:"10%"}}>{question}</div>
          <div dir="auto" style={{paddingBlock:10}}>{text}</div>
          {links.map((l,j)=><a key={j} href={l.url} rel="nofollow noreferrer" style={{display:"block",color:"var(--home-teal)",textDecoration:"underline",paddingBlock:5}}>{l.title}</a>)}
        </div>)}
      </div>
      {!history.length && <div style={{display:"grid",gap:6}}>
        {questions.map(q=><button key={q} type="button" disabled={busy} onClick={()=>ask(q)}
          style={{textAlign:"start",cursor:"pointer",minHeight:44,padding:"8px 12px",font:"inherit",background:"transparent",color:"var(--home-teal)",border:"1px solid var(--home-line)",borderRadius:10}}>{q}</button>)}
      </div>}
      <form style={{display:"flex",gap:6,minWidth:0}} onSubmit={e=>{e.preventDefault();void ask(input)}}>
        <input aria-label="Catalog question" dir="auto" placeholder="Ask about a tool…" maxLength={350} disabled={busy}
          style={{font:"inherit",minWidth:0,flex:1,borderRadius:8,border:"1px solid var(--home-line)",padding:10}}
          value={input} onChange={e=>setInput(e.target.value)} />
        <button className="homeButton homePrimary" type="submit" aria-label="Send question" disabled={busy||!input.trim()}>{busy?"…":<Send size={18}/>}</button>
      </form>
      <small>Your questions here stay on this page.</small>
    </section>
  );
}
