import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import SteelBeamWebStiffenersWorkspace from "./steel-beam-web-stiffeners-archive-1";

const title = "Steel Beam Web Stiffeners (Archive 1) — CSA S16 & AISC 360 Preview | Linkoteq";
const description =
  "Structural steel beam web crippling and transverse bearing stiffener design, effective cruciform column cross-section, Euler buckling, and compressive resistance per CSA S16:19 Clauses 14.3.2 & 14.4.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/steel-beam-web-stiffeners-archive-1";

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
      <ModuleProposalHeader slug="steel-beam-web-stiffeners-archive-1" />
      <ModuleReadinessGuard slug="steel-beam-web-stiffeners-archive-1">
        <SteelBeamWebStiffenersWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="steel-beam-web-stiffeners-archive-1" />
    </main>
  );
}
