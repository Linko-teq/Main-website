import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Column from "./column";
const title="Concrete Column ACI 318-19 Formula Preview | Linkoteq";
const description="Preliminary biaxial concrete column interaction and two-axis slenderness checks for rectangular and circular sections.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-column-aci-318-19";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="concrete-column-aci-318-19"/><ModuleReadinessGuard slug="concrete-column-aci-318-19"><p className={styles.notice}><a href="/knowledge/linkoteq-modules/concrete-column-csa-a23-3-19">Canadian version: CSA A23.3:19 candidate preview</a></p><Column/></ModuleReadinessGuard><ModuleIdentity slug="concrete-column-aci-318-19"/></main>;}
