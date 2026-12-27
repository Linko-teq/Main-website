import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import { ConcretePileWorkspace } from "./concrete-pile-in-cohesive-soil";

const title =
  "Concrete Pile in Cohesive Soil — Laterally Loaded Drilled Shaft & Caisson Design | Linkoteq";
const description =
  "Laterally loaded concrete pile and drilled shaft design in cohesive soils per CSA S6 / CFEM / Broms / CSA A23.3 with rotation limits and frost depth inactive zones.";
const canonical =
  "https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-pile-in-cohesive-soil";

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
      <ModuleProposalHeader slug="concrete-pile-in-cohesive-soil" />
      <ModuleReadinessGuard slug="concrete-pile-in-cohesive-soil">
        <ConcretePileWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="concrete-pile-in-cohesive-soil" />
    </main>
  );
}
