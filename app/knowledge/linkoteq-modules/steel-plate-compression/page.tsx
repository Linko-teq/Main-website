import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import SteelPlateCompressionWorkspace from "./steel-plate-compression";

const title = "Steel Plate Compression — CSA S16 & AISC 360 Preview | Linkoteq";
const description =
  "Factored axial compressive resistance for rectangular steel plates and flat bars, column buckling curves, and local slenderness limits per CSA S16:19 and AISC 360-22.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/steel-plate-compression";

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
      <ModuleProposalHeader slug="steel-plate-compression" />
      <ModuleReadinessGuard slug="steel-plate-compression">
        <SteelPlateCompressionWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="steel-plate-compression" />
    </main>
  );
}
