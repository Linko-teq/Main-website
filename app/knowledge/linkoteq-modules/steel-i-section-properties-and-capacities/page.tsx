import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import SteelISectionWorkspace from "./steel-i-section-properties-and-capacities";

const title = "Steel I-Section Properties and Capacities — CAN/CSA S16 Preview | Linkoteq";
const description =
  "Calculates cross-sectional properties, CAN/CSA S16 section classification, flexural resistance (Mrx), axial compression (Cr), and shear capacities for hot-rolled wide-flange shapes and welded plate girders.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/steel-i-section-properties-and-capacities";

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
      <ModuleProposalHeader slug="steel-i-section-properties-and-capacities" />
      <ModuleReadinessGuard slug="steel-i-section-properties-and-capacities">
        <SteelISectionWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="steel-i-section-properties-and-capacities" />
    </main>
  );
}
