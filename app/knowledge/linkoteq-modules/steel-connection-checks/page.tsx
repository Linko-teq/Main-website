import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import ConnectionSelector from "./selector";
const title="Steel Connection Checks AISC 360-22 Formula Preview | Linkoteq";
const description="Selected AISC steel shear and moment connection checks: bolted plate, end plate and welded flange/web force transfer.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/steel-connection-checks";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="steel-connection-checks"/><ModuleReadinessGuard slug="steel-connection-checks"><ConnectionSelector/></ModuleReadinessGuard><ModuleIdentity slug="steel-connection-checks"/></main>;}
