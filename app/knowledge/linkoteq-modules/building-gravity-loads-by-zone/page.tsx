import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import { BuildingGravityLoadsWorkspace } from "./building-gravity-loads-by-zone";

const title =
  "Building Gravity Loads by Zone — NBCC & CSA Gravity Takeoff | Linkoteq";
const description =
  "Structural engineering calculation tool for building gravity loads by zone, unfactored multi-layer dead/live/snow pressures, framing member line loads, and column takedowns per NBCC Part 4.";
const canonical =
  "https://www.linkoteq.com/knowledge/linkoteq-modules/building-gravity-loads-by-zone";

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
      <ModuleProposalHeader slug="building-gravity-loads-by-zone" />
      <ModuleReadinessGuard slug="building-gravity-loads-by-zone">
        <BuildingGravityLoadsWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="building-gravity-loads-by-zone" />
    </main>
  );
}
