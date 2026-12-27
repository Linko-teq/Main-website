import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import SteelTeeSectionPropertiesWorkspace from "./steel-tee-section-properties";

const title = "Steel Tee Section Properties — CSA S16.1-94 / S16:19 Preview | Linkoteq";
const description =
  "Calculates cross-sectional geometric properties, elastic and plastic section moduli (Ix, Iy, Zx, Zy, Cw, J), and CAN/CSA S16 section classification for structural steel tee sections.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/steel-tee-section-properties";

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
      <ModuleProposalHeader slug="steel-tee-section-properties" />
      <ModuleReadinessGuard slug="steel-tee-section-properties">
        <SteelTeeSectionPropertiesWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="steel-tee-section-properties" />
    </main>
  );
}
