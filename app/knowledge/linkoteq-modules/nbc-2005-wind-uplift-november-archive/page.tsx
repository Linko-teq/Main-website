import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Nbc2005WindUpliftNovemberWorkspace from "./nbc-2005-wind-uplift-november-archive";

const title = "NBC 2005 Wind Uplift (November Archive) — Low-Rise Specified Loading | Linkoteq";
const description =
  "Calculates primary structural wind actions, internal cavity dynamics, and secondary roof cladding uplift pressures for low-rise buildings per National Building Code of Canada 2005 Part 4 and Commentary I.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/nbc-2005-wind-uplift-november-archive";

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
      <ModuleProposalHeader slug="nbc-2005-wind-uplift-november-archive" />
      <ModuleReadinessGuard slug="nbc-2005-wind-uplift-november-archive">
        <Nbc2005WindUpliftNovemberWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="nbc-2005-wind-uplift-november-archive" />
    </main>
  );
}
