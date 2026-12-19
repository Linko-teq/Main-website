import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import InterfaceShear from "./interface";
const title="Concrete Interface Shear — ACI 318-19 Candidate | Linkoteq";
const description="Preliminary concrete shear-friction resistance and reinforcement sizing for selected concrete interfaces.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-interface-shear";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="concrete-interface-shear"/><ModuleReadinessGuard slug="concrete-interface-shear"><InterfaceShear/></ModuleReadinessGuard><ModuleIdentity slug="concrete-interface-shear"/></main>;}
