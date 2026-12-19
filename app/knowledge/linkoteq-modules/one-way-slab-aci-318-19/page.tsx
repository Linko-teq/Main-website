import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Slab from "./slab";
const title="One-Way Slab ACI 318-19 Formula Preview | Linkoteq";
const description="Single layer one-way slab strip flexure, concrete shear, minimum reinforcement and spacing preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/one-way-slab-aci-318-19";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="one-way-slab-aci-318-19"/><ModuleReadinessGuard slug="one-way-slab-aci-318-19"><Slab/></ModuleReadinessGuard><ModuleIdentity slug="one-way-slab-aci-318-19"/></main>;}
