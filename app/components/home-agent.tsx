"use client";

import { useState, useRef, type MouseEvent } from "react";
import { Send, ExternalLink, MessagesSquare } from "lucide-react";

import {answer, type Item} from "@/lib/catalog-chat";

const questions = [
  "Which tools can I use today?",
  "Is there a CSA concrete shear wall module?",
  "Can I turn structural drawings into a 3D model?",
];

function openAgent(event: MouseEvent<HTMLAnchorElement>) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      window.innerWidth < 861 || window.innerHeight < 520) return;
  const width = Math.min(520, window.innerWidth - 32);
  const height = Math.min(760, window.innerHeight - 48);
  const left = Math.round(window.screenX + (window.innerWidth - width) / 2);
  const top = Math.round(window.screenY + (window.innerHeight - height) / 2);
  const popup = window.open("about:blank", "_blank",
    `popup=yes,resizable=yes,scrollbars=yes,width=${width},height=${height},left=${left},top=${top}`);
  if (!popup) return; // Allow the normal link when popups are blocked.
  try {
    popup.opener = null;
    popup.location.replace(event.currentTarget.href);
    event.preventDefault();
  } catch {
    popup.close();
  }
}

export default function HomeAgent() {
  const [history,setHistory]=useState<(ReturnType<typeof answer>&{question:string})[]>([]);
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const data=useRef<Item[]|null>(null);
  const log=useRef<HTMLDivElement>(null);

  async function ask(value:string) {
    const question=value.trim();
    if(!question || busy) return;
    setBusy(true);
    try {
      if(!data.current) {
        const r=await fetch("/api/catalog-chat",{signal:AbortSignal.timeout(10000)});
        if(!r.ok) throw Error();
        const rows=await r.json();
        if(!Array.isArray(rows)) throw Error();
        data.current=rows;
      }
      const result=answer(question,data.current,history[history.length-1]?.topic);
      setHistory(h=>[...h.slice(-19),{question,...result}]);
      setInput("");
    } catch {
      setHistory(h=>[...h.slice(-19),{question,text:"Catalog unavailable. Try again or open ChatGPT. / دریافت فهرست ممکن نشد.",links:[],topic:""}]);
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
        <h2 id="home-agent-title" style={{fontSize:"clamp(1.4rem, 2.3vw, 2rem)"}}>Ask Linkoteq AI</h2>
      </div>
      <div ref={log} role="log" aria-label="Catalog conversation" style={{maxHeight:300,overflowY:"auto",overflowWrap:"anywhere"}}>
        <p>Search our catalog in English or فارسی. This chat finds resources and doesn’t run calculations.</p>
        {history.map(({question,text,links},i)=><div key={i} style={{marginTop:12}}>
          <div dir="auto" style={{background:"var(--home-action)",color:"white",borderRadius:12,padding:"8px 12px",marginInlineStart:"10%"}}>{question}</div>
          <div dir="auto" style={{paddingBlock:10}}>{text}</div>
          {links.map((l,j)=><a key={j} href={l.url} style={{display:"block",color:"var(--home-teal)",textDecoration:"underline",paddingBlock:5}}>{l.title}</a>)}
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
      <a className="homeTextLink" href="https://chatgpt.com/b/linkoteq" target="_blank" rel="noopener noreferrer" onClick={openAgent}>
        Open full chat in ChatGPT <ExternalLink size={16} aria-hidden="true"/>
      </a>
      <small>Opens separately. Your questions here stay on this page.</small>
    </section>
  );
}
