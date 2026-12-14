"use client";

import { useState, type MouseEvent } from "react";
import { Copy, ExternalLink, MessagesSquare } from "lucide-react";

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
  const [notice, setNotice] = useState("");
  async function copyQuestion(question: string) {
    try {
      await navigator.clipboard.writeText(question);
      setNotice("Copied. Paste your question in ChatGPT.");
    } catch {
      setNotice("Select the question text and copy it manually.");
    }
  }

  return (
    <section className="homeModelCard" aria-labelledby="home-agent-title"
      style={{padding:"clamp(18px, 2.2vw, 32px)", display:"grid", gap:16, minWidth:0}}>
      <div style={{display:"flex", alignItems:"center", gap:12}}>
        <MessagesSquare size={30} color="var(--home-teal)" aria-hidden="true" />
        <h2 id="home-agent-title" style={{fontSize:"clamp(1.4rem, 2.3vw, 2rem)"}}>Ask Linkoteq AI</h2>
      </div>
      <p>Find a calculator, check which standards it covers, or explore modules in development.</p>
      <div style={{display:"grid", gap:8, fontSize:"1rem"}}>
        <strong>Copy a suggested question</strong>
        {questions.map(question => (
          <div key={question} style={{display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, borderBottom:"1px solid var(--home-line)"}}>
            <span>{question}</span>
            <button type="button" aria-label={"Copy: " + question} onClick={() => copyQuestion(question)}
              style={{background:"transparent", color:"var(--home-teal)", border:0, minWidth:44, minHeight:44, cursor:"pointer"}}>
              <Copy size={18} aria-hidden="true" />
            </button>
          </div>
        ))}
        <span role="status">{notice}</span>
      </div>
      <a className="homeButton homePrimary" href="https://chatgpt.com/b/linkoteq"
        target="_blank" rel="noopener noreferrer" onClick={openAgent}>
        Start chat <ExternalLink size={18} aria-hidden="true" />
      </a>
      <small>Opens ChatGPT in a separate window or tab. Sign-in may be required.</small>
    </section>
  );
}
