import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Beam from "./beam";
const title="Multi-Span Beam Analysis Formula Preview | Linkoteq";
const description="Linear elastic continuous beam analysis with varying span stiffness, distributed and point loads.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/multi-span-beam-analysis";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="multi-span-beam-analysis"/><ModuleReadinessGuard slug="multi-span-beam-analysis"><Beam/></ModuleReadinessGuard><ModuleIdentity slug="multi-span-beam-analysis"/></main>;}
