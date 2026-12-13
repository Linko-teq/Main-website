import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Punch from "./punch";
const title="Slab Punching Shear — ACI 318-19 Candidate | Linkoteq";
const description="Selected concrete-only direct punching shear checks for interior, flush-edge and flush-corner columns.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/slab-punching-shear";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="slab-punching-shear"/><Punch/><ModuleIdentity slug="slab-punching-shear"/></main>;}
