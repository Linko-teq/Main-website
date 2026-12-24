import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Wind722Proposal from "./wind-722-proposal";
const title = "Wind Loads ASCE 7-22 Formula Preview | Linkoteq";
const description = "Review a limited flat-roof wall pressure and wall-only wind force preview with user-selected coefficients.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/wind-asce-7-22";
export const metadata: Metadata = {title,description,alternates:{canonical},robots: { index: false, follow: false },openGraph:{title,description,url:canonical}};
export default function Wind722Page(){return <main className={styles.page}><ModuleProposalHeader slug="wind-asce-7-22"/><ModuleReadinessGuard slug="wind-asce-7-22"><Wind722Proposal/></ModuleReadinessGuard><ModuleIdentity slug="wind-asce-7-22"/></main>;}
