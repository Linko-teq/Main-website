"use client";
import {useEffect,useState} from "react";
import {stages,type Dashboard,type Entry,type Prospect} from "@/lib/command-center/accounting/fundraising";
import InvestorStudio from "./InvestorStudio";
import css from "./fundraising.module.css";

const blank:Prospect={firm:"",stage:"research",action:"",due:""};
const path="/api/admin/access-manager/accounting/fundraising";
export default function Fundraising({token,language}:{token:string;language:"en"|"fa"}){
 const fa=language==="fa";
 const t=(en:string,per:string)=>fa?per:en;
 const [studio,setStudio]=useState(false);
 const [data,setData]=useState<Dashboard|null>(null);
 const [lead,setLead]=useState<Prospect|Entry>(blank);
 const [error,setError]=useState(0);
 const [busy,setBusy]=useState(false);
 const [rev,refresh]=useState(0);
 const headers={Authorization:"Bearer "+token,"Content-Type":"application/json"};
 useEffect(()=>{
   const c=new AbortController();
   setBusy(true);setData(null);setLead(blank);
   fetch(path,{cache:"no-store",headers,signal:c.signal}).then(async r=>{
     if(!r.ok)throw r.status;
     const d=await r.json();
     if(!c.signal.aborted){setData(d);setError(0)}
   }).catch(e=>{if(!c.signal.aborted){setData(null);setError(Number(e)||503)}})
     .finally(()=>{if(!c.signal.aborted)setBusy(false)});
   return ()=>c.abort();
 },[token,rev]);
 async function save(body:object){
   setBusy(true);setError(0);
   try{
     const r=await fetch(path,{method:"POST",headers,body:JSON.stringify(body)});
     if(!r.ok)throw r.status;
     if("firm" in body)setLead(blank);
     refresh(n=>n+1);
   }catch(e){setError(Number(e)||503);setBusy(false)}
 }
 const names=fa?["پژوهش","واجد شرایط","تماس گرفته شد","جلسه","بررسی موشکافانه","مذاکره","نهایی‌شده","رد شده"]:["Research","Qualified","Contacted","Meeting","Due diligence","Terms","Closed","Declined"];
 const active=data?.leads?.filter(x=>!["declined","closed"].includes(x.stage));
 const report=data?.report;
 return <section className={css.panel} dir={fa?"rtl":"ltr"} aria-busy={busy}>
   <div className={css.line}><h3>{t("Fundraising","جذب سرمایه‌گذار")}</h3>
   <button type="button" disabled={busy} onClick={()=>refresh(n=>n+1)}>{t("Refresh","به‌روزرسانی")}</button></div>
   <nav className={css.line}>
   <button type="button" aria-pressed={!studio} onClick={()=>setStudio(false)}>{t("Pipeline & weekly reviews","پیگیری و مرور هفتگی")}</button>
   <button type="button" aria-pressed={studio} onClick={()=>setStudio(true)}>{t("GPT-11 · Pitch, finance & investors","GPT-11 · ارائه، مالی و سرمایه‌گذاران")}</button>
   </nav>
   <div hidden={!studio}><InvestorStudio updateDashboard={setData} token={token} fa={fa} active={studio} dashboard={data} addFirm={(firm,action)=>{if(lead.firm&&!window.confirm(t("Replace unsaved lead?","پیش‌نویس مؤسسه جایگزین شود؟")))return;setLead({...blank,firm,action});setStudio(false)}}/></div>
   <div hidden={studio}>
   {error!==0&&<p role="alert">{error} · {error===409?t("Refresh and check for duplicate firms or changes.","اطلاعات را تازه کنید و نام تکراری یا تغییرات هم‌زمان را بررسی کنید."):t("Check owner access or storage. Refresh before retrying.","دسترسی مالک و ذخیره‌سازی را بررسی و پیش از تلاش مجدد صفحه را تازه کنید.")}</p>}
   {data&&<>
     <h4>{t("Weekly review","مرور هفتگی")} · <bdi>{data.week}</bdi></h4>
     {report?<><p>GA4 · <bdi>{report.start} – {report.end}</bdi> · {t("Collected","تاریخ دریافت")} <bdi>{report.generated}</bdi></p>
       {report.stale&&<strong role="status">{t("Historical data only","فقط دادهٔ تاریخی")}</strong>}
       <div className={css.grid}>{report.values.map((v,i)=><div key={v.key}>
         {t(["Active users","Sessions","Engaged sessions","Key events"][i],["کاربران فعال","نشست‌ها","نشست‌های همراه با تعامل","رویدادهای کلیدی"][i])}
         <b>{v.current??"—"}</b>{t("Prior week","هفتهٔ قبل")} {v.previous??"—"}
       </div>)}</div></>:<p>{t("No verified GA4 report available.","گزارش تأییدشدهٔ GA4 در دسترس نیست.")}</p>}
     {active&&<p>{t("Open","باز")} {active.length} · {t("Overdue","سررسید گذشته")} {active.filter(x=>x.due<data.today).length}</p>}
     {data.reviewed?<p role="status">{t("Weekly review saved","مرور هفتگی ثبت شد")} <bdi>{data.reviewed}</bdi></p>:
     <button type="button" disabled={busy||!active||!report||report.stale||report.values.some(v=>v.current===null)}
       onClick={()=>save({op:"review",week:data.week,generated:report?.generated})}>{t("Save weekly review","ثبت مرور هفتگی")}</button>}
     <h4>{t("Investor pipeline","پیگیری سرمایه‌گذاران")}</h4>
     {!data.leads?<p role="status">{t("Pipeline storage is unavailable. No changes saved.","ذخیره‌سازی فهرست در دسترس نیست. تغییری ثبت نشد.")}</p>:<>
       <p>{t("Internal tracking only. Saving does not contact anyone.","ثبت داخلی است و پیامی ارسال نمی‌کند.")}</p>
       <form onSubmit={e=>{e.preventDefault();if(!busy)void save({...lead,op:"lead"})}}>
         <fieldset disabled={busy} className={css.grid}>
         <label>{t("Firm","نام مؤسسه")}<input required maxLength={100} value={lead.firm} onChange={e=>setLead({...lead,firm:e.target.value})}/></label>
         <label>{t("Stage","مرحله")}<select value={lead.stage} onChange={e=>setLead({...lead,stage:e.target.value as Prospect["stage"]})}>{stages.map((s,i)=><option value={s} key={s}>{names[i]}</option>)}</select></label>
         <label>{t("Next step or outcome","اقدام بعدی یا نتیجه")}<input required maxLength={300} value={lead.action} onChange={e=>setLead({...lead,action:e.target.value})}/></label>
         <label>{t("Follow-up or close date","تاریخ پیگیری یا پایان")}<input required type="date" value={lead.due} onChange={e=>setLead({...lead,due:e.target.value})}/></label>
         <button type="submit">{"id" in lead?t("Save changes","ذخیره تغییرات"):t("Add firm","افزودن مؤسسه")}</button>
         {"id" in lead&&<button type="button" onClick={()=>setLead(blank)}>{t("Cancel","انصراف")}</button>}
         </fieldset>
       </form>
       {data.leads.map(x=><article className={css.line} key={x.id}>
         <strong>{x.firm}</strong><span>{names[stages.indexOf(x.stage)]}</span><span>{x.action}</span>
         <bdi>{x.due}</bdi>{active?.includes(x)&&x.due<data.today&&<strong>{t("Overdue","معوق")}</strong>}
         <button type="button" disabled={busy} onClick={()=>setLead(x)}>{t("Edit","ویرایش")}</button>
       </article>)}
     </>}
   </>}
 </div></section>
}
