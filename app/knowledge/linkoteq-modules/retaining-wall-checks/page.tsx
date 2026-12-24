import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import RetainingWallWorkspace from "./retaining-wall-checks";

const title = "Retaining Wall Stability Checks — CFEM & NBCC Preview | Linkoteq";
const description =
  "Cantilever reinforced concrete retaining wall stability, bearing capacity, middle-third kern uplift, and stem structural design checks per CFEM Limit States, NBCC 2020, and CSA A23.3:19.";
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
        <RetainingWallWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="retaining-wall-checks" />
    </main>
  );
}
