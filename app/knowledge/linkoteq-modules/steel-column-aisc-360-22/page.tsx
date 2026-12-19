import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Column from "./column";
const title="Steel Column AISC 360-22 Formula Preview | Linkoteq";
const description="Limited non-slender W axial compression and buckling arithmetic preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/steel-column-aisc-360-22";
export const metadata:Metadata={title,description,alternates:{canonical},robots: { index: false, follow: false },openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="steel-column-aisc-360-22"/><ModuleReadinessGuard slug="steel-column-aisc-360-22"><Column/></ModuleReadinessGuard><ModuleIdentity slug="steel-column-aisc-360-22"/></main>;}
