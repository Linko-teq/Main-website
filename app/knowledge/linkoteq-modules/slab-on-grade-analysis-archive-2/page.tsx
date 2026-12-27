import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import { SlabOnGradeWorkspace } from "./slab-on-grade-analysis-archive-2";

const title =
  "Slab-on-Grade Analysis (Archive 2) — ACI 360R & PCA Design | Linkoteq";
const description =
  "Concrete slab-on-grade structural engineering analysis for concentrated post/wheel loads, dowel joint load transfer, continuous wall loads, and uniform storage loading.";
const canonical =
  "https://www.linkoteq.com/knowledge/linkoteq-modules/slab-on-grade-analysis-archive-2";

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
      <ModuleProposalHeader slug="slab-on-grade-analysis-archive-2" />
      <ModuleReadinessGuard slug="slab-on-grade-analysis-archive-2">
        <SlabOnGradeWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="slab-on-grade-analysis-archive-2" />
    </main>
  );
}
