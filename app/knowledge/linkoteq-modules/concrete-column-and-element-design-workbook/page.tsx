import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import ConcreteColumnElementWorkspace from "./concrete-column-and-element-design-workbook";

const title = "Concrete Column and Element Design Workbook — BS 8110 Preview | Linkoteq";
const description =
  "Calculates cross-sectional axial-flexural interaction, neutral axis depth, symmetrical longitudinal reinforcement, and enhanced shear resistance for rectangular concrete columns per BS 8110-1:1997.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-column-and-element-design-workbook";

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
      <ModuleProposalHeader slug="concrete-column-and-element-design-workbook" />
      <ModuleReadinessGuard slug="concrete-column-and-element-design-workbook">
        <ConcreteColumnElementWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="concrete-column-and-element-design-workbook" />
    </main>
  );
}
