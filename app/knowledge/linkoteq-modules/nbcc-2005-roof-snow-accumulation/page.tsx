import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import NbccRoofSnowAccumulationWorkspace from "./nbcc-2005-roof-snow-accumulation";

const title = "NBCC 2005 Roof Snow Accumulation — Canadian Code Preview | Linkoteq";
const description =
  "Calculates Canadian roof snow accumulation scenarios across valley areas, gable and shed roofs, stepped multi-level roofs, and rooftop obstructions per NBCC 2005 Subsection 4.1.6 and Commentary G.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/nbcc-2005-roof-snow-accumulation";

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
      <ModuleProposalHeader slug="nbcc-2005-roof-snow-accumulation" />
      <ModuleReadinessGuard slug="nbcc-2005-roof-snow-accumulation">
        <NbccRoofSnowAccumulationWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="nbcc-2005-roof-snow-accumulation" />
    </main>
  );
}
