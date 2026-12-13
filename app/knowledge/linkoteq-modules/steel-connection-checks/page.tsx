import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Connection from "./connection";
const title="Steel Connection Checks AISC 360-22 Formula Preview | Linkoteq";
const description="Single-row bolted plate shear, bearing, tearout and selected block shear limit-state formula preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/steel-connection-checks";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="steel-connection-checks"/><Connection/><ModuleIdentity slug="steel-connection-checks"/></main>;}
