import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Selector from "./selector";
const title="Slab Punching Shear — ACI 318-19 Candidate | Linkoteq";
const description="Direct punching and advanced elastic moment/opening screens; external reinforcement design inputs and independent CSA research preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/slab-punching-shear";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="slab-punching-shear"/><ModuleReadinessGuard slug="slab-punching-shear"><Selector/></ModuleReadinessGuard><ModuleIdentity slug="slab-punching-shear"/></main>;}
