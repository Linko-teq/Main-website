import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Wall from "./wall";
const title="Concrete Shear Wall CSA A23.3:19 Candidate Preview | Linkoteq";
const description="Candidate Canadian wall flexure, sectional shear, seismic boundary review and out-of-plane strip calculations.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-shear-wall-csa-a23-3-19";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="concrete-shear-wall-csa-a23-3-19"/><ModuleReadinessGuard slug="concrete-shear-wall-csa-a23-3-19"><p className={styles.notice}><a href="/knowledge/linkoteq-modules/concrete-shear-wall-aci-318-19">US version: ACI 318-19</a> · CSA candidate preview, not a certified code implementation.</p><Wall/></ModuleReadinessGuard><ModuleIdentity slug="concrete-shear-wall-csa-a23-3-19"/></main>;}
