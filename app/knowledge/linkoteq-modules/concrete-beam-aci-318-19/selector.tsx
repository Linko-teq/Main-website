"use client";
import {useState} from "react";
import Beam from "./beam";
import Reinforcement from "./reinforcement";
import styles from "../modules.module.css";
export default function Selector(){const [mode,setMode]=useState<"check"|"design"|"detailing">("check");return <><section className={styles.panel}><h2>Beam workflow</h2><div className={styles.actions}>{(["check","design","detailing"] as const).map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>setMode(m)}>{m==="check"?"Analysis / Check":m==="design"?"Design":"Detailing"}</button>)}</div><p>Modes have separate input state. The existing check remains unchanged; Design and Detailing evaluate positive flexure only.</p></section>{mode==="check"?<Beam/>:<Reinforcement key={mode} mode={mode}/>}</>;}
