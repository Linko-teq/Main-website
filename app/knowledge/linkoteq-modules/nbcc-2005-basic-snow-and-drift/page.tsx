import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import NbccSnowWorkspace from "./nbcc-2005-basic-snow-and-drift";

const title = "NBCC 2005 Basic Snow and Drift — Canadian Code Preview | Linkoteq";
const description =
  "Calculates Canadian roof snow and drift load distributions, multi-level stepped roof accumulation, and rooftop obstruction surcharge per NBCC 2005 Article 4.1.6.2 and Commentary G.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/nbcc-2005-basic-snow-and-drift";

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
      <ModuleProposalHeader slug="nbcc-2005-basic-snow-and-drift" />
      <ModuleReadinessGuard slug="nbcc-2005-basic-snow-and-drift">
        <NbccSnowWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="nbcc-2005-basic-snow-and-drift" />
    </main>
  );
}
