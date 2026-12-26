import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import HollowSteelSectionWorkspace from "./hollow-steel-section-properties-and-capacities";

const title = "Hollow Steel Section Properties and Capacities — CAN/CSA S16 Preview | Linkoteq";
const description =
  "Calculates cross-sectional properties, CAN/CSA S16 section classification, flexural resistance (Mrx), axial compression (Cr), and dual-web shear capacities for hollow structural sections and built-up box girders.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/hollow-steel-section-properties-and-capacities";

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
      <ModuleProposalHeader slug="hollow-steel-section-properties-and-capacities" />
      <ModuleReadinessGuard slug="hollow-steel-section-properties-and-capacities">
        <HollowSteelSectionWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="hollow-steel-section-properties-and-capacities" />
    </main>
  );
}
