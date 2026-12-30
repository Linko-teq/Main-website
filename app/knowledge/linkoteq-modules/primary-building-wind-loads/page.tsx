import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import { PrimaryBuildingWindLoadsWorkspace } from "./primary-building-wind-loads";

const title =
  "Primary Building Wind Loads — NBCC Part 4 Cl. 4.1.7 Static Procedure | Linkoteq";
const description =
  "Structural engineering calculation tool for primary building external, internal, and net wind pressures, base shear, overturning moment, and roof uplift per NBCC Part 4 Cl. 4.1.7.";
const canonical =
  "https://www.linkoteq.com/knowledge/linkoteq-modules/primary-building-wind-loads";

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
      <ModuleProposalHeader slug="primary-building-wind-loads" />
      <ModuleReadinessGuard slug="primary-building-wind-loads">
        <PrimaryBuildingWindLoadsWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="primary-building-wind-loads" />
    </main>
  );
}
