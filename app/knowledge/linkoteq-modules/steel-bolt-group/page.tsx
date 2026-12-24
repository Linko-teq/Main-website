import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import BoltGroup from "./group";
const title="Steel Bolt Group AISC 360-22 Elastic Formula Preview | Linkoteq";
const description="Elastic bolt group shear and candidate tension-shear interaction, slip-critical and connected-plate limit states.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/steel-bolt-group";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="steel-bolt-group"/><ModuleReadinessGuard slug="steel-bolt-group"><p className={styles.notice}><a href="/knowledge/linkoteq-modules/steel-bolt-group-csa-s16">Canadian version: CSA S16:19 candidate preview</a></p><BoltGroup/></ModuleReadinessGuard><ModuleIdentity slug="steel-bolt-group"/></main>;}
