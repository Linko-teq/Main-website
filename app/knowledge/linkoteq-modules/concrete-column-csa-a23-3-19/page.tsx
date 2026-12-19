import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Column from "./column";
const title="Concrete Column CSA A23.3:19 Candidate Formula Preview | Linkoteq";
const description="Canadian candidate concrete column resistance, biaxial interaction and provisional two-axis stability screening.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-column-csa-a23-3-19";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="concrete-column-csa-a23-3-19"/><ModuleReadinessGuard slug="concrete-column-csa-a23-3-19"><p className={styles.notice}><a href="/knowledge/linkoteq-modules/concrete-column-aci-318-19">US version: ACI 318-19</a> · Canadian edition is a candidate preview, not a certified implementation.</p><Column/></ModuleReadinessGuard><ModuleIdentity slug="concrete-column-csa-a23-3-19"/></main>;}
