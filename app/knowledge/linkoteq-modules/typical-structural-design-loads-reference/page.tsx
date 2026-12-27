import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import TypicalLoadsWorkspace from "./typical-structural-design-loads-reference";

const title =
  "Typical Structural Design Loads Reference — Multi-Layer Assemblies & Takeoff | Linkoteq";
const description =
  "Evaluates multi-layer structural dead load schedules, occupancy live loads, composite floors, cavity walls, and limit states load combinations per OBC, NBCC Part 4, CPCA, and OCBA.";
const canonical =
  "https://www.linkoteq.com/knowledge/linkoteq-modules/typical-structural-design-loads-reference";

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
      <ModuleProposalHeader slug="typical-structural-design-loads-reference" />
      <ModuleReadinessGuard slug="typical-structural-design-loads-reference">
        <TypicalLoadsWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="typical-structural-design-loads-reference" />
    </main>
  );
}
