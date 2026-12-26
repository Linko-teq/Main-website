import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import StraightBarDevelopmentLengthWorkspace from "./straight-bar-development-length";

const title = "Straight Bar Development Length — ACI 318 & CSA A23.3 Preview | Linkoteq";
const description =
  "Deformed reinforcement straight bar development length, top bar casting factor, epoxy coating modification, transverse confinement, and lap splices per ACI 318-19 and CSA A23.3:19.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/straight-bar-development-length";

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
      <ModuleProposalHeader slug="straight-bar-development-length" />
      <ModuleReadinessGuard slug="straight-bar-development-length">
        <StraightBarDevelopmentLengthWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="straight-bar-development-length" />
    </main>
  );
}
