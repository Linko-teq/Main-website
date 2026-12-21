import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import ConcreteBeamSelectionTableWorkspace from "./concrete-beam-selection-table";

const title = "Concrete Beam Selection Table — ACI 318 & CSA A23.3 Preview | Linkoteq";
const description =
  "Multi-span reinforced concrete beam preliminary sizing and selection table with factored flexural design, single-layer bar fit, ductility, shear stirrups, and Bischoff cracked deflection.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-beam-selection-table";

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
      <ModuleProposalHeader slug="concrete-beam-selection-table" />
      <ModuleReadinessGuard slug="concrete-beam-selection-table">
        <ConcreteBeamSelectionTableWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="concrete-beam-selection-table" />
    </main>
  );
}
