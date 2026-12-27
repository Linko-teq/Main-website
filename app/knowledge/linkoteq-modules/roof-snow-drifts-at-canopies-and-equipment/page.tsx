import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import RoofSnowDriftsWorkspace from "./roof-snow-drifts-at-canopies-and-equipment";

const title = "Roof Snow Drifts at Canopies and Equipment — NBCC 2005 Preview | Linkoteq";
const description =
  "Calculates multi-level roof step drifts, canopy accumulations, and rooftop equipment obstruction snow load distributions per NBCC 2005 Commentary G.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/roof-snow-drifts-at-canopies-and-equipment";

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
      <ModuleProposalHeader slug="roof-snow-drifts-at-canopies-and-equipment" />
      <ModuleReadinessGuard slug="roof-snow-drifts-at-canopies-and-equipment">
        <RoofSnowDriftsWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="roof-snow-drifts-at-canopies-and-equipment" />
    </main>
  );
}
