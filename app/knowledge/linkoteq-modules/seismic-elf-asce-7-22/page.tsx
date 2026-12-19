import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import SeismicElfProposal from "./seismic-elf-proposal";
const title = "Seismic ELF ASCE 7-22 Formula Preview | Linkoteq";
const description = "Review a limited seismic base shear and vertical force distribution arithmetic preview with user-supplied period and system factors.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/seismic-elf-asce-7-22";
export const metadata: Metadata = { title, description, alternates: {canonical}, robots: { index: false, follow: false }, openGraph: {title,description,url:canonical} };
export default function SeismicElfPage() {
  return <main className={styles.page}><ModuleProposalHeader slug="seismic-elf-asce-7-22"/><ModuleReadinessGuard slug="seismic-elf-asce-7-22"><SeismicElfProposal/></ModuleReadinessGuard><ModuleIdentity slug="seismic-elf-asce-7-22"/></main>;
}
