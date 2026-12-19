import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Plate from "./plate";
const title="Steel Base Plate AISC 360-22 Formula Preview | Linkoteq";
const description="Concentric compression W-section base plate bearing and conservative thickness formula preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/steel-base-plate";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="steel-base-plate"/><ModuleReadinessGuard slug="steel-base-plate"><Plate/></ModuleReadinessGuard><ModuleIdentity slug="steel-base-plate"/></main>;}
