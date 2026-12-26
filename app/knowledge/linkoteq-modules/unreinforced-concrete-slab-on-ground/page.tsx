import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import UnreinforcedConcreteSlabWorkspace from "./unreinforced-concrete-slab-on-ground";

const title = "Unreinforced Concrete Slab on Ground — ACI 360R-06 & PCA Plain Concrete Preview | Linkoteq";
const description =
  "Unreinforced plain concrete slab-on-ground flexural tension, Westergaard wheel loads, warehouse rack post punching shear, contraction sawcut joints, and subgrade bearing per ACI 360R-06.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/unreinforced-concrete-slab-on-ground";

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
      <ModuleProposalHeader slug="unreinforced-concrete-slab-on-ground" />
      <ModuleReadinessGuard slug="unreinforced-concrete-slab-on-ground">
        <UnreinforcedConcreteSlabWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="unreinforced-concrete-slab-on-ground" />
    </main>
  );
}
