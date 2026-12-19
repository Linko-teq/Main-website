import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Weld from "./weld";
const title="Steel Weld Group CSA S16:19 Candidate Preview | Linkoteq";
const description="Canadian candidate elastic weld group, research ICR branches and base-metal checks.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/steel-weld-group-csa-s16";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="steel-weld-group-csa-s16"/><ModuleReadinessGuard slug="steel-weld-group-csa-s16"><p className={styles.notice}><a href="/knowledge/linkoteq-modules/steel-weld-group">US version: AISC 360-22</a> · CSA candidate, not certified.</p><Weld/></ModuleReadinessGuard><ModuleIdentity slug="steel-weld-group-csa-s16"/></main>;}
