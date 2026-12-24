import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import BoltGroup from "./group";
const title="Steel Bolt Group CSA S16:19 Candidate Preview | Linkoteq";
const description="Canadian candidate elastic bolt group, tension-shear, slip and plate resistance review.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/steel-bolt-group-csa-s16";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="steel-bolt-group-csa-s16"/><ModuleReadinessGuard slug="steel-bolt-group-csa-s16"><p className={styles.notice}><a href="/knowledge/linkoteq-modules/steel-bolt-group">US version: AISC 360-22</a> · Canadian candidate, not certified.</p><BoltGroup/></ModuleReadinessGuard><ModuleIdentity slug="steel-bolt-group-csa-s16"/></main>;}
