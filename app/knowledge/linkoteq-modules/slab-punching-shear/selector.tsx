"use client";
import {useState} from "react";
import Punch from "./punch";
import Advanced from "./advanced";
import styles from "../modules.module.css";
export default function Selector(){const [mode,setMode]=useState(false);return <><section className={styles.panel}><h2>Punching workflow</h2><div className={styles.actions}><button type="button" aria-pressed={!mode} onClick={()=>setMode(false)}>Original direct shear</button><button type="button" aria-pressed={mode} onClick={()=>setMode(true)}>Advanced moment / openings / reinforcement</button></div><p>Original direct shear is unchanged. Advanced mode is an independent numerical screen.</p></section>{mode?<Advanced/>:<Punch/>}</>;}
