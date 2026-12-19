import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Snow722Proposal from "./snow-722-proposal";
const title="Snow Loads ASCE 7-22 Formula Preview | Linkoteq";
const description="Review a limited flat roof snow and roof-step drift geometry and pressure profile with user-supplied factors.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/snow-asce-7-22";
export const metadata:Metadata={title,description,alternates:{canonical},robots: { index: false, follow: false },openGraph:{title,description,url:canonical}};
export default function Snow722Page(){return <main className={styles.page}><ModuleProposalHeader slug="snow-asce-7-22"/><ModuleReadinessGuard slug="snow-asce-7-22"><Snow722Proposal/></ModuleReadinessGuard><ModuleIdentity slug="snow-asce-7-22"/></main>;}
