import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import FootingSoilStressSlidingAndUpliftWorkspace from "./footing-soil-stress-sliding-and-uplift";

const title = "Footing Soil Stress, Sliding and Uplift — ACI 318, CSA A23.3 & CFEM Preview | Linkoteq";
const description =
  "Shallow foundation geotechnical stability, soil bearing pressure distribution, middle-third kern eccentricity, base sliding friction, and tension uplift ballast per ACI 318, CSA A23.3, and CFEM.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/footing-soil-stress-sliding-and-uplift";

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
      <ModuleProposalHeader slug="footing-soil-stress-sliding-and-uplift" />
      <ModuleReadinessGuard slug="footing-soil-stress-sliding-and-uplift">
        <FootingSoilStressSlidingAndUpliftWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="footing-soil-stress-sliding-and-uplift" />
    </main>
  );
}
