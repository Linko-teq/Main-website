import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import BracketCorbelWorkspace from "./corbel";

const title = "Reinforced Concrete Bracket and Corbel — ACI 318 Preview | Linkoteq";
const description =
  "Shear-friction corbel reinforcement (Avf, Af, An, Asc, Ah), maximum shear-friction cap, and concrete bearing strength preview aligned with ACI 318M-11 §11.8 / ACI 318-19 §16.5.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/bracket-corbel";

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
      <ModuleProposalHeader slug="bracket-corbel" />
      <ModuleReadinessGuard slug="bracket-corbel">
        <BracketCorbelWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="bracket-corbel" />
    </main>
  );
}
