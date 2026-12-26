import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import ConcreteSectionAndMaterialVariablesWorkspace from "./concrete-section-and-material-variables";

const title = "Concrete Section and Material Variables — ACI 318-19 & CSA A23.3:19 Preview | Linkoteq";
const description =
  "Concrete section geometry, material constitutive models (concrete, rebar, prestressing strand), transformed section properties, cracking moment, service stress checks, and ultimate flexural resistance per ACI 318-19 and CSA A23.3:19.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-section-and-material-variables";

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
      <ModuleProposalHeader slug="concrete-section-and-material-variables" />
      <ModuleReadinessGuard slug="concrete-section-and-material-variables">
        <ConcreteSectionAndMaterialVariablesWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="concrete-section-and-material-variables" />
    </main>
  );
}
