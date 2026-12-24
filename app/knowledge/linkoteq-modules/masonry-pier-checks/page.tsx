import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Pier from "./pier";
const title="Masonry Pier Checks — Mechanics Preview | Linkoteq";
const description="Selected masonry pier shear, friction sliding and no-tension base contact mechanics with externally verified resistance inputs.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/masonry-pier-checks";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="masonry-pier-checks"/><ModuleReadinessGuard slug="masonry-pier-checks"><Pier/></ModuleReadinessGuard><ModuleIdentity slug="masonry-pier-checks"/></main>;}
