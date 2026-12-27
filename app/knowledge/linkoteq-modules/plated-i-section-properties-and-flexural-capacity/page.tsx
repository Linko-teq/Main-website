import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import PlatedISectionWorkspace from "./plated-i-section-properties-and-flexural-capacity";

const title = "Plated I-Section Properties and Flexural Capacity — CAN/CSA S16 Preview | Linkoteq";
const description =
  "Calculates cross-sectional properties, CAN/CSA S16 classification, multi-material plastic modulus Zx, factored moment resistance Mrx, and interface shear weld detailing for I-sections with four internal cover plates.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/plated-i-section-properties-and-flexural-capacity";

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
      <ModuleProposalHeader slug="plated-i-section-properties-and-flexural-capacity" />
      <ModuleReadinessGuard slug="plated-i-section-properties-and-flexural-capacity">
        <PlatedISectionWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="plated-i-section-properties-and-flexural-capacity" />
    </main>
  );
}
