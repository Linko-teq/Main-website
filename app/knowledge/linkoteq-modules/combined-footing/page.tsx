import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Footing from "./footing";
const title="Combined Footing ACI 318-19 Formula Preview | Linkoteq";
const description="Two-column rectangular combined footing longitudinal bearing, moment and shear arithmetic preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/combined-footing";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="combined-footing"/><ModuleReadinessGuard slug="combined-footing"><Footing/></ModuleReadinessGuard><ModuleIdentity slug="combined-footing"/></main>;}
