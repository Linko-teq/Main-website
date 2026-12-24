import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import EffectiveConcreteStiffnessWorkspace from "./effective-concrete-stiffness-for-sap";

const title = "Effective Concrete Stiffness for SAP — ACI 318 & CSA A23.3 Preview | Linkoteq";
const description =
  "Transformed cracked section mechanics, Bischoff and Branson effective moment of inertia formulations, and CSI SAP2000 / ETABS frame property modification factors per ACI 318-19 and CSA A23.3:19.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/effective-concrete-stiffness-for-sap";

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
      <ModuleProposalHeader slug="effective-concrete-stiffness-for-sap" />
      <ModuleReadinessGuard slug="effective-concrete-stiffness-for-sap">
        <EffectiveConcreteStiffnessWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="effective-concrete-stiffness-for-sap" />
    </main>
  );
}
