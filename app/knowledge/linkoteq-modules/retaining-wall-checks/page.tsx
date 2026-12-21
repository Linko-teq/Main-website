import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import RetainingWallChecksWorkspace from "./retaining-wall";

const title = "Retaining Wall Stability Checks — Geotechnical Limit States Preview | Linkoteq";
const description =
  "Comprehensive cantilever and gravity retaining wall geotechnical stability checks: overturning, base bearing pressure distribution, and base sliding resistance against active and passive earth pressures.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/retaining-wall-checks";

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
      <ModuleProposalHeader slug="retaining-wall-checks" />
      <ModuleReadinessGuard slug="retaining-wall-checks">
        <RetainingWallChecksWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="retaining-wall-checks" />
    </main>
  );
}
