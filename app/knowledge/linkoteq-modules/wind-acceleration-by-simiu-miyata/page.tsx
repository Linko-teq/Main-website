import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import WindAccelerationWorkspace from "./wind-acceleration-by-simiu-miyata";

const title = "Wind Acceleration by Simiu & Miyata — Dynamic High-Rise Response | Linkoteq";
const description =
  "Calculates along-wind, across-wind, and torsional accelerations and rotational velocities for tall buildings per Simiu & Miyata (2006) and ASCE 7 dynamic procedures.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/wind-acceleration-by-simiu-miyata";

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
      <ModuleProposalHeader slug="wind-acceleration-by-simiu-miyata" />
      <ModuleReadinessGuard slug="wind-acceleration-by-simiu-miyata">
        <WindAccelerationWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="wind-acceleration-by-simiu-miyata" />
    </main>
  );
}
