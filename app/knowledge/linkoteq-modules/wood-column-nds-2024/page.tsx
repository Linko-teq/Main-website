import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Column from "./column";
const title="Wood Column NDS 2024 Formula Preview | Linkoteq";
const description="Limited rectangular wood column ASD compression, stability and plate bearing arithmetic.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/wood-column-nds-2024";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="wood-column-nds-2024"/><ModuleReadinessGuard slug="wood-column-nds-2024"><Column/></ModuleReadinessGuard><ModuleIdentity slug="wood-column-nds-2024"/></main>;}
