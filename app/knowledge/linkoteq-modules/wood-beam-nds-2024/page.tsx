import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Beam from "./beam";
const title="Wood Beam NDS 2024 Formula Preview | Linkoteq";
const description="NDS 2024 wood beam formula preview for sawn lumber, glulam, LVL and PSL with explicit properties, adjustment factors, CL, CV and deflection.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/wood-beam-nds-2024";
export const metadata:Metadata={title,description,alternates:{canonical},robots: { index: false, follow: false },openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="wood-beam-nds-2024"/><Beam/><ModuleIdentity slug="wood-beam-nds-2024"/></main>;}
