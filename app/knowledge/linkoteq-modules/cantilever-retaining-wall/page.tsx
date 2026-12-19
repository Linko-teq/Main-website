import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Wall from "./wall";
const title="Cantilever Retaining Wall ACI 318-19 Formula Preview | Linkoteq";
const description="Dry level backfill retaining wall service stability and limited stem flexure and shear preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/cantilever-retaining-wall";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="cantilever-retaining-wall"/><ModuleReadinessGuard slug="cantilever-retaining-wall"><Wall/></ModuleReadinessGuard><ModuleIdentity slug="cantilever-retaining-wall"/></main>;}
