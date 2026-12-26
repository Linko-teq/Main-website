import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import SpreadFootingWorkspace from "./spread-footing-design-template";

const title = "Spread Footing Design Template — CSA A23.3 & NBCC Preview | Linkoteq";
const description =
  "Calculates soil bearing pressures (LC1, LC2, LC3), one-way shear, two-way punching shear with moment transfer, overturning stability, and flexural reinforcement detailing for reinforced concrete spread footings per CAN/CSA-A23.3 and NBCC.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/spread-footing-design-template";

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
      <ModuleProposalHeader slug="spread-footing-design-template" />
      <ModuleReadinessGuard slug="spread-footing-design-template">
        <SpreadFootingWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="spread-footing-design-template" />
    </main>
  );
}
