import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import SteelAndAluminumMemberCapacityWorkspace from "./steel-and-aluminum-member-capacity-archive-1";

const title = "Steel and Aluminum Member Capacity — CSA S16, AISC 360 & CSA S157 Preview | Linkoteq";
const description =
  "Structural steel and aluminum member cross-section classification, flexural lateral-torsional buckling (LTB), column axial compression, shear resistance, and combined interaction checks per CSA S16:19, AISC 360-22, and CSA S157:17.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/steel-and-aluminum-member-capacity-archive-1";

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
      <ModuleProposalHeader slug="steel-and-aluminum-member-capacity-archive-1" />
      <ModuleReadinessGuard slug="steel-and-aluminum-member-capacity-archive-1">
        <SteelAndAluminumMemberCapacityWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="steel-and-aluminum-member-capacity-archive-1" />
    </main>
  );
}
