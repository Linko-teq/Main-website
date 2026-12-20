import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import FootingWithPierWorkspace from "./footing-pier";

const title = "Footing with Pier — CSA A23.3 Preview | Linkoteq";
const description =
  "Isolated reinforced concrete spread footing supporting a column pier / pedestal per CSA A23.3:19 §13.3.4 (two-way punching shear), §10 (trapezoidal flexure), and Canadian Geotechnical Limit States.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/footing-with-pier";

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
      <ModuleProposalHeader slug="footing-with-pier" />
      <ModuleReadinessGuard slug="footing-with-pier">
        <FootingWithPierWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="footing-with-pier" />
    </main>
  );
}
