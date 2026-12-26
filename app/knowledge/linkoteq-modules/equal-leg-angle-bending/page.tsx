import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import EqualLegAngleBendingWorkspace from "./equal-leg-angle-bending";

const title = "Equal-Leg Angle Bending — AISC 360 & CSA S16 Preview | Linkoteq";
const description =
  "Structural steel equal-leg angle flexure and shear calculations, lateral-torsional buckling, leg local buckling, and capacity checks per AISC 360-10/16/22 Section F10 and CSA S16:19.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/equal-leg-angle-bending";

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
      <ModuleProposalHeader slug="equal-leg-angle-bending" />
      <ModuleReadinessGuard slug="equal-leg-angle-bending">
        <EqualLegAngleBendingWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="equal-leg-angle-bending" />
    </main>
  );
}
