"use client";
import {useState} from "react";
import Connection from "./connection";
import MomentConnection from "./moment";
import MomentFamilies from "./families";
import styles from "../modules.module.css";
export default function ConnectionSelector(){
 const [mode,setMode]=useState<"shear"|"moment"|"families">("shear");
 return <><section className={styles.panel}><h2>Connection type</h2><label><span>Analysis family</span><select value={mode} onChange={e=>setMode(e.target.value as "shear"|"moment"|"families")}><option value="shear">Shear connection — single-row bolted plate</option><option value="moment">Moment connection — bolted end plate / welded flange and web</option><option value="families">Named moment families — 4E / 4ES / 8ES / BFP / RBS / WUF-W (candidate)</option></select></label><p>Choose the load-transfer model. Each family is a selected-limit-state preview, not a complete connection design.</p></section>{mode==="shear"?<Connection/>:mode==="moment"?<MomentConnection/>:<MomentFamilies/>}</>;
}
