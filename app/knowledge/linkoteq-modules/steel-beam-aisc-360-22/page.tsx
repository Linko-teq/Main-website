import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Beam from "./beam";
const title="Steel Beam AISC 360-22 Formula Preview | Linkoteq";
const description="Limited compact rolled W simple span flexure, shear and deflection arithmetic preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/steel-beam-aisc-360-22";
export const metadata:Metadata={title,description,alternates:{canonical},robots: { index: false, follow: false },openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="steel-beam-aisc-360-22"/><Beam/><ModuleIdentity slug="steel-beam-aisc-360-22"/></main>;}
