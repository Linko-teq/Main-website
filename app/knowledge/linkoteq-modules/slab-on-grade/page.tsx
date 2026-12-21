import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import SlabOnGradeWorkspace from "./slab-on-grade";

const title = "Slab-on-Grade Analysis — ACI 360R & PCA Westergaard Preview | Linkoteq";
const description =
  "Industrial concrete slab-on-ground engineering checks for concentrated wheel loads, rack post punching shear, uniform storage aisle flexure, and subgrade drag reinforcement per ACI 360R-10 and PCA methods.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/slab-on-grade";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  robots: { index: false, follow: false },
  openGraph: { title, description, url: canonical },
};

export default function Page() {
  return (
    <main className={styles.page}>
      <ModuleProposalHeader slug="slab-on-grade" />
      <ModuleReadinessGuard slug="slab-on-grade">
        <SlabOnGradeWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="slab-on-grade" />
    </main>
  );
}
