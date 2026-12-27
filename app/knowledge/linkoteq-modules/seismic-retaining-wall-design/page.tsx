import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import { SeismicRetainingWallWorkspace } from "./seismic-retaining-wall-design";

const title =
  "Seismic Retaining Wall Design — Mononobe-Okabe & Richards-Elms Stability | Linkoteq";
const description =
  "Pseudo-static seismic active/passive earth pressure (M-O), Richards & Elms displacement criterion, and multi-limit-state sliding, overturning, and bearing stability.";
const canonical =
  "https://www.linkoteq.com/knowledge/linkoteq-modules/seismic-retaining-wall-design";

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
      <ModuleProposalHeader slug="seismic-retaining-wall-design" />
      <ModuleReadinessGuard slug="seismic-retaining-wall-design">
        <SeismicRetainingWallWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="seismic-retaining-wall-design" />
    </main>
  );
}
