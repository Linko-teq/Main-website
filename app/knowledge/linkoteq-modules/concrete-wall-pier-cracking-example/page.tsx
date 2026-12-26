import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import ConcreteWallPierCrackingWorkspace from "./concrete-wall-pier-cracking-example";

const title = "Concrete Wall Pier Cracking Example — CAN/CSA A23.3 & NBCC Preview | Linkoteq";
const description =
  "Calculates in-plane flexural and axial stiffness modifiers (Ie/Ig and Ae/Ag) for cracked reinforced concrete wall piers per CAN/CSA-A23.3 Eqn 3.3 and MCFT tension softening for ETABS finite element building models.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/concrete-wall-pier-cracking-example";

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
      <ModuleProposalHeader slug="concrete-wall-pier-cracking-example" />
      <ModuleReadinessGuard slug="concrete-wall-pier-cracking-example">
        <ConcreteWallPierCrackingWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="concrete-wall-pier-cracking-example" />
    </main>
  );
}
