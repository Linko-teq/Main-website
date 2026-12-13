"use client";
import {useState} from "react";
import Punch from "./punch";
import Advanced from "./advanced";
import StudRails from "./stud-rails";
import styles from "../modules.module.css";
export default function Selector(){const [mode,setMode]=useState<"direct"|"advanced"|"stud">("direct");return <><section className={styles.panel}><h2>Punching workflow</h2><div className={styles.actions}><button type="button" aria-pressed={mode==="direct"} onClick={()=>setMode("direct")}>Original direct shear</button><button type="button" aria-pressed={mode==="advanced"} onClick={()=>setMode("advanced")}>Advanced moment / openings / reinforcement</button><button type="button" aria-pressed={mode==="stud"} onClick={()=>setMode("stud")}>Stud rail layout search (US preview)</button></div><p>Original direct shear and advanced screens are unchanged. Stud rail search requires external design limits.</p></section>{mode==="direct"?<Punch/>:mode==="advanced"?<Advanced/>:<StudRails/>}</>;}
