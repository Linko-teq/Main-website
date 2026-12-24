"use client";
import {useState} from "react";
import Punch from "./punch";
import Advanced from "./advanced";
import StudRails from "./stud-rails";
import StudLayoutExtended from "./stud-layout-extended";
import CsaResearch from "./csa-research";
import styles from "../modules.module.css";
export default function Selector(){const [mode,setMode]=useState<"direct"|"advanced"|"stud"|"extended"|"csaResearch">("direct");return <><section className={styles.panel}><h2>Punching workflow</h2><div className={styles.actions}><button type="button" aria-pressed={mode==="direct"} onClick={()=>setMode("direct")}>Original direct shear</button><button type="button" aria-pressed={mode==="advanced"} onClick={()=>setMode("advanced")}>Advanced moment / openings / reinforcement</button><button type="button" aria-pressed={mode==="stud"} onClick={()=>setMode("stud")}>Stud rail layout search (US interior)</button><button type="button" aria-pressed={mode==="extended"} onClick={()=>setMode("extended")}>Extended layout (ACI / CSA evidence screen)</button><button type="button" aria-pressed={mode==="csaResearch"} onClick={()=>setMode("csaResearch")}>Independent CSA research preview</button></div><p>Previous workflows retained. Extended search requires independent design limits and product evidence for the selected edition.</p></section>{mode==="direct"?<Punch/>:mode==="advanced"?<Advanced/>:mode==="stud"?<StudRails/>:mode==="extended"?<StudLayoutExtended/>:<CsaResearch/>}</>;}
