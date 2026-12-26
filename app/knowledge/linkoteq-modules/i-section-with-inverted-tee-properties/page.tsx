import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import ISectionWithInvertedTeeWorkspace from "./i-section-with-inverted-tee-properties";

const title = "I-Section with Inverted Tee Properties — CAN/CSA S16 Preview | Linkoteq";
const description =
  "Calculates cross-sectional, flexural, horizontal shear flow (q = Vf*Q/Ix), and intermittent weld sizing for built-up wide-flange beams with attached inverted tees per CAN/CSA S16.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/i-section-with-inverted-tee-properties";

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
      <ModuleProposalHeader slug="i-section-with-inverted-tee-properties" />
      <ModuleReadinessGuard slug="i-section-with-inverted-tee-properties">
        <ISectionWithInvertedTeeWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="i-section-with-inverted-tee-properties" />
    </main>
  );
}
