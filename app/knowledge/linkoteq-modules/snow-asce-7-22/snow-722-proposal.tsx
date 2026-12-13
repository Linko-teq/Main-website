"use client";
import {useState} from "react";
import {calculateSnow722Proposal,DEFAULT_SNOW_722,type Snow722Inputs} from "@/lib/linkoteq-modules/snow-722-proposal";
import styles from "../modules.module.css";
const fields:ReadonlyArray<[keyof Snow722Inputs,string,string]>=[["groundKpa","Strength-level ground snow pg","kPa"],["ce","Exposure factor Ce","—"],["ct","Thermal factor Ct","—"],["w2","Winter wind parameter W2","—"],["upperM","Upper roof fetch Lu","m"],["lowerM","Lower roof fetch Ll","m"],["stepM","Roof step height H","m"]];
const example=()=>Object.fromEntries(fields.map(([k])=>[k,String(DEFAULT_SNOW_722[k])])) as Record<keyof Snow722Inputs,string>;
const fmt=(v:number)=>v.toLocaleString("en-CA",{maximumFractionDigits:3});
type Result=ReturnType<typeof calculateSnow722Proposal>;type Direction="leeward"|"windward";
function Diagram({i,r,d}:{i:Snow722Inputs;r:Result;d:Direction}){
 const s=r[d],base=175,roof=70,stepScale=105/i.stepM;
 const hb=Math.min(85,r.balancedDepthM*stepScale),hd=Math.min(105,s.heightM*stepScale),w=s.widthM>0?Math.min(1,s.widthM/i.lowerM)*215:0;
 const residual=s.widthM>0?hd*Math.max(0,1-i.lowerM/s.widthM):0;
 const poly=`M155 ${base-hb} V${base-hb-hd} L${155+w} ${base-hb-residual} V${base-hb}Z`;
 const profile=s.profile.map((p,n)=>(n?"L":"M")+(155+215*p.xM/i.lowerM)+" "+(310-(s.totalPeakKpa>0?70*p.loadKpa/s.totalPeakKpa:0))).join(" ");
 return <figure style={{margin:0}}><svg viewBox="0 0 450 365" className={styles.moduleDiagram} role="img" aria-label={`Original roof step cross section with upper and lower roof fetch Lu and Ll, step H, balanced depth hb and ${d} drift height hd, width w, wind arrow and pressure profile.`}>
 <title>Roof step and selected snow drift</title><defs><marker id="s722-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#1769a6"/></marker></defs>
 <path d="M35 175V70H155V175H370V200H35Z" fill="#edf4f7" stroke="#254b61" strokeWidth="2"/>
 <rect x="35" y={roof-hb} width="120" height={hb} fill="#bad8ef"/><rect x="155" y={base-hb} width="215" height={hb} fill="#bad8ef"/>
 {w>0&&<path d={poly} fill="#6ba8d9" fillOpacity=".75" stroke="#1769a6"/>}
 <path d={d==="leeward"?"M45 18H138":"M352 18H259"} stroke="#1769a6" strokeWidth="2" markerEnd="url(#s722-arrow)"/><text x="160" y="22">{d} wind</text>
 <path d="M22 70V175" stroke="#1769a6" markerStart="url(#s722-arrow)" markerEnd="url(#s722-arrow)"/><text x="7" y="122">H</text><text x="38" y="135">{fmt(i.stepM)} m</text>
 <path d="M35 210H155M155 210H370" stroke="#1769a6" markerStart="url(#s722-arrow)" markerEnd="url(#s722-arrow)"/>
 <text x="45" y="225">Lu = {fmt(i.upperM)} m</text><text x="217" y="225">Ll = {fmt(i.lowerM)} m</text>
 <text x="175" y="49">hd = {fmt(s.heightM)} m</text><text x="175" y="64">hb = {fmt(r.balancedDepthM)} m</text><text x="175" y="79">w = {fmt(s.widthM)} m</text>
 {w>0&&<path d={`M155 ${base-hb-7} H${155+w}`} stroke="#1769a6" markerStart="url(#s722-arrow)" markerEnd="url(#s722-arrow)"/>}
 {Array.from({length:4},(_,n)=><path key={n} d={`M${200+n*45} 105v22`} stroke="#1769a6" markerEnd="url(#s722-arrow)"/>)}
 <text x="175" y="155">pf = {fmt(r.flatKpa)} kPa</text>
 <path d="M155 240V310H370" fill="none" stroke="#60758a"/><path d={profile} fill="none" stroke="#1769a6" strokeWidth="2"/>
 <text x="16" y="249">p(x) kPa</text><text x="16" y="265">Peak {fmt(s.totalPeakKpa)}</text><text x="145" y="328">x=0</text><text x="325" y="328">x=Ll</text><text x="170" y="348">Lower roof total load · vertical gravity</text>
 </svg><figcaption>Original schematic, not to scale. Light blue = balanced layer; dark blue = selected drift, clipped at lower roof edge. Leeward and windward are separate cases, not combined.</figcaption></figure>;
}
export default function Snow722Proposal(){
 const [draft,setDraft]=useState(example),[direction,setDirection]=useState<Direction>("leeward");
 let i:Snow722Inputs|undefined,r:Result|undefined,error="";
 try{if(fields.some(([k])=>!draft[k].trim()))throw Error("Enter a value in every input.");i=Object.fromEntries(fields.map(([k])=>[k,Number(draft[k])])) as Snow722Inputs;r=calculateSnow722Proposal(i);}catch(e){error=e instanceof Error?e.message:"Invalid input";}
 return <><section className={styles.workspace}><form className={styles.panel} onSubmit={e=>e.preventDefault()}><h2>Inputs</h2><p className={styles.panelIntro}>Two flat roofs, user-supplied strength-level pg and factors. SI units; updates live.</p><div className={styles.inputGrid}>{fields.map(([k,label,unit])=><label key={k}><span>{label} ({unit})</span><input type="number" step="any" required value={draft[k]} onChange={e=>setDraft(s=>({...s,[k]:e.target.value}))}/></label>)}<label><span>Displayed direction</span><select value={direction} onChange={e=>setDirection(e.target.value==="windward"?"windward":"leeward")}><option value="leeward">Leeward</option><option value="windward">Windward</option></select></label></div><div className={styles.actions}><button type="button" onClick={()=>{setDraft(example());setDirection("leeward");}}>Reset source example</button></div>{error&&<p role="alert" className={styles.notice}>{error}</p>}</form>
 <section className={styles.panel} aria-live="polite"><h2>Results</h2><p className={styles.panelIntro}>Geometry and strength-level load arithmetic only. No minimum load or applicability determination.</p><span className={styles.badge}>Formula preview</span>{r&&i?<><div className={styles.resultGrid}>{[["Balanced pf",r.flatKpa,"kPa"],["Snow density",r.densityKnM3,"kN/m³"],["Leeward peak total",r.leeward.totalPeakKpa,"kPa"],["Windward peak total",r.windward.totalPeakKpa,"kPa"]].map(([a,b,c])=><div className={styles.resultCard} key={String(a)}><span>{a}</span><strong>{fmt(Number(b))} {c}</strong></div>)}</div><Diagram i={i} r={r} d={direction}/>
 <h3>Separate drift cases</h3><div className={styles.moduleTable} tabIndex={0} aria-label="Scrollable drift results"><table><thead><tr>{["Case","Full hd (m)","hd (m)","w (m)","pd (kPa)","End pd (kPa)","Truncated"].map(x=><th scope="col" key={x}>{x}</th>)}</tr></thead><tbody>{(["leeward","windward"] as const).map(k=>{const s=r[k];return <tr key={k}><th scope="row">{k}</th><td>{fmt(s.fullM)}</td><td>{fmt(s.heightM)}</td><td>{fmt(s.widthM)}</td><td>{fmt(s.peakKpa)}</td><td>{fmt(s.endKpa)}</td><td>{s.truncated?"Yes":"No"}</td></tr>;})}</tbody></table></div><h3>{direction} lower roof profile</h3><div className={styles.moduleTable} tabIndex={0} aria-label="Scrollable snow load profile"><table><thead><tr><th scope="col">x (m)</th><th scope="col">Total load (kPa)</th></tr></thead><tbody>{r[direction].profile.map(p=><tr key={p.xM}><td>{fmt(p.xM)}</td><td>{fmt(p.loadKpa)}</td></tr>)}</tbody></table></div></>:<p className={styles.notice}>Results and diagram unavailable until inputs are valid.</p>}</section></section>
 {r&&<section className={styles.identityPanel}><h2>Calculation Trace</h2><p>pf = 0.7 Ce Ct pg = {fmt(r.flatKpa)} kPa. Density = min(0.13 pg + 14, 30) in pcf with pg in psf; converted to {fmt(r.densityKnM3)} kN/m³.</p><p>hb = pf / density = {fmt(r.balancedDepthM)} m; hc = H − hb = {fmt(r.clearanceM)} m; hc/hb = {r.clearanceRatio===null?"undefined":fmt(r.clearanceRatio)} (informational only).</p><p>Full drift height uses the source empirical US-unit equation; windward multiplier 0.75. Height capped by positive clearance; widths use slopes 4 and 8 with the source truncation expression. pd = density × hd; p(x) = pf + triangular surcharge. Windward truncation needs independent engineering verification.</p></section>}<p className={styles.notice}><strong>Not approved for professional engineering use.</strong> No minimum load, rain-on-snow, sliding, parapet, sloped-roof, partial-load or code eligibility check. Zero geometric drift is not a design clearance or PASS/FAIL.</p></>;
}
