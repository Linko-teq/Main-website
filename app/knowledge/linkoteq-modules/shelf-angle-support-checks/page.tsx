import type { Metadata } from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import ShelfAngleSupportChecksWorkspace from "./shelf-angle-support-checks";

const title = "Shelf Angle Support Checks — CSA S16, CSA S304 & AISC 360 Preview | Linkoteq";
const description =
  "Structural steel shelf angle support checks for exterior brick masonry veneer, deflection limits, and capacity per CSA S16:19, CSA S304:14, and AISC 360-22.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules/shelf-angle-support-checks";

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
      <ModuleProposalHeader slug="shelf-angle-support-checks" />
      <ModuleReadinessGuard slug="shelf-angle-support-checks">
        <ShelfAngleSupportChecksWorkspace />
      </ModuleReadinessGuard>
      <ModuleIdentity slug="shelf-angle-support-checks" />
    </main>
  );
}
