"use client";
import {useState, type FormEvent} from "react";
import {Paperclip, ArrowRight} from "lucide-react";
import styles from "./module-request.module.css";

export default function ModuleRequest(){
  const [tracking,setTracking]=useState("");
  const [name,setName]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(busy) return;
    const form=event.currentTarget;
    const body=new FormData(form);
    setTracking("");setBusy(true);
    setMessage("Uploading privately…");
    try{
      const r=await fetch("/api/module-request",{method:"POST",headers:{"x-module-intake":"1"},body});
      if(!r.ok){
        setMessage(r.status===429?"Too many submissions. Please try later.":r.status===413?"Choose a file up to 3 MB.":r.status===415?"Check the file format or export your sample as a PDF.":r.status===400?"Check your email, sample and description.":"Could not confirm receipt. Please try later.");
        return;
      }
      const result=await r.json();
      if(!result.ok||!result.id) throw Error();
      setMessage("Received for validation. Reference: "+result.id);
      setTracking(result.tracking);form.reset();
      setName("");
    } catch {setMessage("Upload could not be confirmed. Check your connection.");}
    finally {setBusy(false);}
  }
  return <section className={styles.panel} aria-labelledby="request-heading">
    <h2 id="request-heading">Repeat the same calculation? Request a module</h2>
    <p><strong>Search existing modules with Linkoteq Tool above first. Only submit a request if you can’t find the tool you need.</strong> Share an Excel, Mathcad or PDF example, even if it’s unfinished. We aim to publish within 48 hours of submission, subject to engineering validation and owner approval. Track progress with your private link.</p>
    <form onSubmit={submit}>
      <fieldset disabled={busy}>
        <label className={styles.file}><Paperclip size={18} aria-hidden="true"/><span>{name||"Attach sample · 3 MB max"}</span>
          <input aria-label="Attach calculation sample" name="sample" type="file" required accept=".xlsx,.xls,.xlsm,.mcdx,.xmcd,.mcd,.pdf" onChange={e=>{
            const f=e.target.files?.[0];
            e.target.setCustomValidity(f&&f.size>3145728?"Choose a file up to 3 MB.":"");
            setName(f?.name||""); setMessage("");
          }}/>
        </label>
        <textarea dir="auto" name="details" rows={2} required minLength={8} maxLength={1200} aria-label="Inputs and expected outputs" placeholder="What goes in? What result do you need?"/>
        <input type="email" name="email" autoComplete="email" maxLength={254} required aria-label="Contact email" placeholder="Your email"/>
        <button type="submit" className="homeButton homePrimary">{busy?"Sending…":"Request module"} <ArrowRight size={16}/></button>
      </fieldset>
      <label className={styles.consent}><input type="checkbox" name="consent" required value="yes" disabled={busy}/> I have permission to share this sample, removed confidential data and agree to be contacted about this request. <a href="/privacy-policy">Privacy</a></label>
      <div role="status">{message} {tracking&&<a href={tracking}>Save your private tracking link</a>}</div>
    </form>
  </section>
}