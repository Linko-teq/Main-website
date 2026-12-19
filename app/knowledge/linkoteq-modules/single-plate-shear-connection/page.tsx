import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import ShearTab from "./shear-tab";
const title="Single-Plate Shear Connection | Linkoteq Formula Preview";
const description="Selected bolt, plate, beam web and eccentric double fillet weld limit-state checks.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/single-plate-shear-connection";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="single-plate-shear-connection"/><ModuleReadinessGuard slug="single-plate-shear-connection"><ShearTab/></ModuleReadinessGuard><ModuleIdentity slug="single-plate-shear-connection"/></main>;}
