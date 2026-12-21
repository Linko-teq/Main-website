import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import LiveLoadsOnBuriedStructuresWorkspace from "./live-loads-on-buried-structures";

const title = "Live Loads on Buried Structures — AASHTO LRFD & CSA S6 Preview | Linkoteq";
const description =
  "Wheel load dispersion, dynamic load allowance, transverse and longitudinal overlap mechanics, and earth pressure through fill onto buried structures.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/live-loads-on-buried-structures";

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
      <ModuleProposalHeader slug="live-loads-on-buried-structures" />
      <ModuleReadinessGuard slug="live-loads-on-buried-structures">
        <LiveLoadsOnBuriedStructuresWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="live-loads-on-buried-structures" />
    </main>
  );
}
