"use client";
import {useState} from "react";
import {calculateElfProposal, DEFAULT_ELF_INPUTS, type ElfInputs} from "@/lib/linkoteq-modules/seismic-elf-proposal";
import styles from "../modules.module.css";

type Key = Exclude<keyof ElfInputs, "stories">;
const fields: ReadonlyArray<[Key,string,string]> = [
  ["sds","Short-period design acceleration SDS","g ratio"],["sd1","One-second design acceleration SD1","g ratio"],
  ["s1","Mapped one-second acceleration S1","g ratio"],["tlS","Long-period transition TL","s"],
  ["periodS","User-checked period T","s"],["r","Response modification factor R","—"],["ie","Importance factor Ie","—"],
];
const scalarExample = () => Object.fromEntries(fields.map(([k])=>[k,String(DEFAULT_ELF_INPUTS[k])])) as Record<Key,string>;
const storyExample = () => DEFAULT_ELF_INPUTS.stories.map(s=>({heightM:String(s.heightM),weightKn:String(s.weightKn)}));
const fmt = (v:number,d=3) => v.toLocaleString("en-CA",{maximumFractionDigits:d});

function Diagram({result}: {result:ReturnType<typeof calculateElfProposal>}) {
  const levels=result.levels;
  const base=levels.length*62+40;
  const maxF=Math.max(...levels.map(l=>l.forceKn));
  return <figure style={{margin:0}}>
    <svg className={styles.moduleDiagram} viewBox={`0 0 480 ${base+55}`} role="img" aria-label="Building elevation schematic showing story height h, level elevation hx, downward effective weight wx and horizontal lateral force Fx at every level above fixed base datum.">
      <title>ELF story weights, heights and lateral forces</title>
      <defs><marker id="elf-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#1769a6"/></marker></defs>
      <g stroke="#254b61" strokeWidth="2" fill="none">
        <path d={`M148 40 V${base} M278 40 V${base}`}/>
        <path d={`M116 ${base} H310`} strokeWidth="4"/>
        {Array.from({length:12},(_,i)=><path key={i} d={`M${120+i*16} ${base} l-9 10`} strokeWidth="1"/>)}
      </g>
      {levels.map((l,i)=>{
        const y=base-(i+1)*62;
        const h=l.hxM-(i?levels[i-1].hxM:0);
        return <g key={l.level}>
          <path d={`M148 ${y} H278`} stroke="#254b61" strokeWidth="3"/>
          <path d={`M105 ${y} V${y+62} M98 ${y} H114 M98 ${y+62} H114`} stroke="#60758a" fill="none"/>
          <text x="12" y={y+32}>h = {fmt(h)} m</text>
          <text x="12" y={y-5}>hx = {fmt(l.hxM)} m</text>
          <path d={`M213 ${y-25} V${y-3}`} markerEnd="url(#elf-arrow)" stroke="#1769a6" strokeWidth="2"/>
          <text x="151" y={y-29}>wx = {fmt(l.weightKn)} kN</text>
          <path d={`M282 ${y} H${282+35+85*l.forceKn/maxF}`} stroke="#1769a6" strokeWidth="3" markerEnd="url(#elf-arrow)"/>
          <text x="286" y={y-9}>Fx = {fmt(l.forceKn)} kN</text>
          <text x="156" y={y+17}>Level {l.level}</text>
        </g>;
      })}
      <path d={`M342 ${base} v-29 M342 ${base} h37`} stroke="#1769a6" markerEnd="url(#elf-arrow)" fill="none"/>
      <text x="328" y={base-32}>z</text><text x="383" y={base+4}>x</text>
      <text x="148" y={base+28}>Base datum · V = {fmt(result.baseShearKn)} kN</text>
    </svg>
    <figcaption>Original Linkoteq schematic, not to scale. h = incremental story height; hx = cumulative elevation; wx = effective seismic weight; Fx = lateral level force. Blue arrows show load direction.</figcaption>
  </figure>;
}

export default function SeismicElfProposal() {
  const [draft,setDraft]=useState(scalarExample);
  const [stories,setStories]=useState(storyExample);
  let result: ReturnType<typeof calculateElfProposal> | undefined;
  let error="";
  try {
    if (fields.some(([k])=>!draft[k].trim()) || stories.some(s=>!s.heightM.trim()||!s.weightKn.trim())) throw new Error("Enter a value in every input.");
    const scalars=Object.fromEntries(fields.map(([k])=>[k,Number(draft[k])])) as Omit<ElfInputs,"stories">;
    result=calculateElfProposal({...scalars,stories:stories.map(s=>({heightM:Number(s.heightM),weightKn:Number(s.weightKn)}))});
  } catch (e) { error=e instanceof Error?e.message:"Cannot calculate this preview."; }
  function change(i:number,key:"heightM"|"weightKn",value:string) {setStories(old=>old.map((s,j)=>i===j?{...s,[key]:value}:s));}
  return <>
    <section className={styles.workspace} aria-label="Seismic ELF preview">
      <form className={styles.panel} onSubmit={e=>e.preventDefault()}>
        <h2>Inputs</h2><p className={styles.panelIntro}>ASCE 7-22 source profile only. Enter independently selected T, R, Ie and effective weights. SI units. Updates live.</p>
        <h3>Spectrum and system parameters</h3>
        <div className={styles.inputGrid}>{fields.map(([key,label,unit])=><label key={key}><span>{label} ({unit})</span><input type="number" step="any" required value={draft[key]} onChange={e=>setDraft(s=>({...s,[key]:e.target.value}))}/></label>)}</div>
        <h3>Story inputs (base upward)</h3>
        {stories.map((s,i)=><fieldset className={styles.storyFields} key={i}><legend>Level {i+1}</legend><div className={styles.inputGrid}>
          <label><span>Story height h (m)</span><input type="number" step="any" required value={s.heightM} onChange={e=>change(i,"heightM",e.target.value)}/></label>
          <label><span>Effective weight wx (kN)</span><input type="number" step="any" required value={s.weightKn} onChange={e=>change(i,"weightKn",e.target.value)}/></label>
        </div></fieldset>)}
        <div className={styles.actions}><button type="button" disabled={stories.length>=20} onClick={()=>setStories(s=>[...s,{heightM:"3",weightKn:"100"}])}>Add level</button><button type="button" disabled={stories.length<=1} onClick={()=>setStories(s=>s.slice(0,-1))}>Remove top level</button><button type="button" onClick={()=>{setDraft(scalarExample());setStories(storyExample());}}>Reset example</button></div>
        {error&&<p className={styles.notice} role="alert">{error}</p>}
      </form>
      <section className={styles.panel} aria-live="polite">
        <div className={styles.resultsHeader}><div><h2>Results</h2><p className={styles.panelIntro}>Strength-level load demand only; not a design verdict.</p></div><span className={styles.badge}>Formula preview</span></div>
        {result?<><div className={styles.resultGrid}>
          <div className={styles.resultCard}><span>Base shear V</span><strong>{fmt(result.baseShearKn)} kN</strong></div>
          <div className={styles.resultCard}><span>Seismic coefficient Cs</span><strong>{fmt(result.cs,4)}</strong></div>
          <div className={styles.resultCard}><span>Total effective weight W</span><strong>{fmt(result.totalWeightKn)} kN</strong></div>
          <div className={styles.resultCard}><span>Base overturning moment</span><strong>{fmt(result.baseMomentKnm)} kN·m</strong></div>
        </div><Diagram result={result}/>
        <h3>Level results</h3><div className={styles.moduleTable} tabIndex={0} aria-label="Scrollable seismic level results"><table><thead><tr>{["Level","hx (m)","wx (kN)","Cvx","Fx (kN)","Vx (kN)","Mx (kN·m)"].map(x=><th scope="col" key={x}>{x}</th>)}</tr></thead><tbody>{[...result.levels].reverse().map(l=><tr key={l.level}><th scope="row">{l.level}</th><td>{fmt(l.hxM)}</td><td>{fmt(l.weightKn)}</td><td>{fmt(l.cvx,4)}</td><td>{fmt(l.forceKn)}</td><td>{fmt(l.shearKn)}</td><td>{fmt(l.overturningKnm)}</td></tr>)}</tbody></table></div></>:<p className={styles.notice}>Results and diagram unavailable until inputs are valid.</p>}
      </section>
    </section>
    {result&&<section className={styles.identityPanel}><h2>Calculation Trace</h2><p>Cs short = SDS/(R/Ie) = {fmt(result.csShort,5)}; upper bound = {fmt(result.csUpper,5)}; lower bound = {fmt(result.csLower,5)}.</p><p>Cs = max(min(short, upper), lower) = {fmt(result.cs,5)}; V = Cs × W = {fmt(result.baseShearKn)} kN. Distribution exponent k = {fmt(result.k)}.</p><p>Cvx = wx hx^k / Σ(wi hi^k); Fx = Cvx V; Vx = sum of forces at and above the level; Mx is overturning about the base of the story.</p></section>}
    <p className={styles.notice}><strong>Not approved for professional engineering use.</strong> No ELF eligibility, selected period cap, system limits, seismic design category, capacity, drift, torsion or combinations are checked. No PASS/FAIL conclusion.</p>
  </>;
}
