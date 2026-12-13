import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Beam from "./beam";
const title="Concrete Beam ACI 318-19 Formula Preview | Linkoteq";
const description="Limited singly reinforced rectangular and T-beam positive flexure, shear and immediate deflection formula preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-beam-aci-318-19";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="concrete-beam-aci-318-19"/><Beam/><ModuleIdentity slug="concrete-beam-aci-318-19"/></main>;}
