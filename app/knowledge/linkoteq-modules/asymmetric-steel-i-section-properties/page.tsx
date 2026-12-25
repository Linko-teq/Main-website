import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import AsymmetricSteelISectionWorkspace from "./asymmetric-steel-i-section-properties";

const title = "Asymmetric Steel I-Section Properties — CAN/CSA S16 Preview | Linkoteq";
const description =
  "Calculates cross-sectional, bending, torsional, warping (Cw, J), and monosymmetric stability properties for asymmetric and singly-symmetric steel I-sections per CAN/CSA S16-01 / S16:19.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/asymmetric-steel-i-section-properties";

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
      <ModuleProposalHeader slug="asymmetric-steel-i-section-properties" />
      <ModuleReadinessGuard slug="asymmetric-steel-i-section-properties">
        <AsymmetricSteelISectionWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="asymmetric-steel-i-section-properties" />
    </main>
  );
}
