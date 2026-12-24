import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import ConcreteCorbelDesignAndDetailingWorkspace from "./concrete-corbel-design-and-detailing";

const title = "Concrete Corbel Design and Detailing — ACI 318, CSA A23.3 & STM Preview | Linkoteq";
const description =
  "Reinforced concrete corbel and bracket design, shear-friction reinforcement, closed horizontal stirrups, Strut-and-Tie Method (STM) truss model, and detailing per ACI 318-19 and CSA A23.3:19.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-corbel-design-and-detailing";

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
      <ModuleProposalHeader slug="concrete-corbel-design-and-detailing" />
      <ModuleReadinessGuard slug="concrete-corbel-design-and-detailing">
        <ConcreteCorbelDesignAndDetailingWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="concrete-corbel-design-and-detailing" />
    </main>
  );
}
