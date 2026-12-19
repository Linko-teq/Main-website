import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Weld from "./weld";
const title="Steel Weld Group AISC 360-22 Formula Preview | Linkoteq";
const description="Elastic weld group and pre-peak ICR candidate with base-metal limit-state review and engineering handoff.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/steel-weld-group";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="steel-weld-group"/><ModuleReadinessGuard slug="steel-weld-group"><p className={styles.notice}><a href="/knowledge/linkoteq-modules/steel-weld-group-csa-s16">Canadian version: CSA S16:19 candidate preview</a></p><Weld/></ModuleReadinessGuard><ModuleIdentity slug="steel-weld-group"/></main>;}
