import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Nail from "./nail";
const title="Nailed and Wood Screw Connection NDS 2024 Formula Preview | Linkoteq";
const description="Smooth nail and conventional wood screw single shear and withdrawal formula preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/wood-nailed-connection-nds-2024";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="wood-nailed-connection-nds-2024"/><ModuleReadinessGuard slug="wood-nailed-connection-nds-2024"><Nail/></ModuleReadinessGuard><ModuleIdentity slug="wood-nailed-connection-nds-2024"/></main>;}
