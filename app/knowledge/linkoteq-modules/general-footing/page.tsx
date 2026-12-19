import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Footing from "./footing";
const title="General Footing ACI 318-19 Formula Preview | Linkoteq";
const description="Isolated rectangular footing service bearing and separate concentric structural flexure and shear preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/general-footing";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="general-footing"/><ModuleReadinessGuard slug="general-footing"><Footing/></ModuleReadinessGuard><ModuleIdentity slug="general-footing"/></main>;}
