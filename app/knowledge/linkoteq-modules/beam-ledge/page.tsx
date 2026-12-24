import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Ledge from "./ledge";
const title="Reinforced Concrete Beam Ledge — Mechanics Preview | Linkoteq";
const description="Beam ledge bearing, shear, punching, idealized strut-and-tie, hanger and anchorage screens with separate external ACI and CSA design inputs.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/beam-ledge";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="beam-ledge"/><ModuleReadinessGuard slug="beam-ledge"><p><a href="/knowledge/linkoteq-modules/beam-ledge/csa">Open independent Canadian CSA research preview</a></p><Ledge/></ModuleReadinessGuard><ModuleIdentity slug="beam-ledge"/></main>;}
