import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Selector from "./selector";
const title="Concrete Beam ACI 318-19 Check, Design and Detailing Preview | Linkoteq";
const description="Existing concrete beam analysis plus selected positive-flexure reinforcement sizing and layered section checks.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-beam-aci-318-19";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="concrete-beam-aci-318-19"/><ModuleReadinessGuard slug="concrete-beam-aci-318-19"><Selector/></ModuleReadinessGuard><ModuleIdentity slug="concrete-beam-aci-318-19"/></main>;}
