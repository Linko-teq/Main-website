import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import { SteelBeamColumnWorkspace } from "./csa-s16-01-steel-beam-column-design";

const title =
  "CSA S16-01 Steel Beam-Column Design — CAN/CSA S16 Interaction & Buckling | Linkoteq";
const description =
  "Factored axial compression and biaxial bending interaction analysis for structural steel columns and beams per CAN/CSA S16-01 with section classification and member stability.";
const canonical =
  "https://www.linkoteq.com/knowledge/linkoteq-modules/csa-s16-01-steel-beam-column-design";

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
      <ModuleProposalHeader slug="csa-s16-01-steel-beam-column-design" />
      <ModuleReadinessGuard slug="csa-s16-01-steel-beam-column-design">
        <SteelBeamColumnWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="csa-s16-01-steel-beam-column-design" />
    </main>
  );
}
