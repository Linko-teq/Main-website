import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import ISectionWithCoverPlatesWorkspace from "./i-section-with-top-and-bottom-cover-plates";

const title = "I-Section with Top and Bottom Cover Plates — CAN/CSA S16 Preview | Linkoteq";
const description =
  "Calculates cross-sectional properties, CAN/CSA S16 classification, multi-material plastic modulus Zx, factored moment resistance Mrx, and interface shear weld detailing for I-sections with top and bottom cover plates.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/i-section-with-top-and-bottom-cover-plates";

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
      <ModuleProposalHeader slug="i-section-with-top-and-bottom-cover-plates" />
      <ModuleReadinessGuard slug="i-section-with-top-and-bottom-cover-plates">
        <ISectionWithCoverPlatesWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="i-section-with-top-and-bottom-cover-plates" />
    </main>
  );
}
