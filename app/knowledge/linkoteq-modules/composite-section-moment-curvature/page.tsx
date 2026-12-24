import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import CompositeSectionMomentCurvatureWorkspace from "./composite-section-moment-curvature";

const title = "Composite Section Moment–Curvature — ACI 318 & CSA A23.3 Preview | Linkoteq";
const description =
  "Nonlinear fiber strain compatibility, concrete cracking, rebar yielding, prestress tendon mechanics, and curvature ductility per ACI 318 and CSA A23.3.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/composite-section-moment-curvature";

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
      <ModuleProposalHeader slug="composite-section-moment-curvature" />
      <ModuleReadinessGuard slug="composite-section-moment-curvature">
        <CompositeSectionMomentCurvatureWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="composite-section-moment-curvature" />
    </main>
  );
}
