import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import CanadianColumnBasePlateWorkspace from "./canadian-column-base-plate-design";

const title = "Canadian Column Base Plate Design — CSA S16 & CSA A23.3 Preview | Linkoteq";
const description =
  "Calculates Canadian column base plate bearing confinement, yield-line flexure (Cantilever, Fling, Thornton, Box), and CSA A23.3 two-way punching shear on concrete caps, footings, and slabs per CAN/CSA S16-01 and CSA A23.3-94.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/canadian-column-base-plate-design";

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
      <ModuleProposalHeader slug="canadian-column-base-plate-design" />
      <ModuleReadinessGuard slug="canadian-column-base-plate-design">
        <CanadianColumnBasePlateWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="canadian-column-base-plate-design" />
    </main>
  );
}
