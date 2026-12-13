import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Weld from "./weld";
const title="Steel Weld Group AISC 360-22 Formula Preview | Linkoteq";
const description="Elastic in-plane equal-leg fillet weld group analysis under direct force and eccentric moment.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/steel-weld-group";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="steel-weld-group"/><Weld/><ModuleIdentity slug="steel-weld-group"/></main>;}
