import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Bolt from "./bolt";
const title="Bolted Wood Connection NDS 2024 Formula Preview | Linkoteq";
const description="Single and symmetric double shear bolt yield-limit equations with wood or steel side members and user-entered adjustment factors.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/wood-bolted-connection-nds-2024";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="wood-bolted-connection-nds-2024"/><ModuleReadinessGuard slug="wood-bolted-connection-nds-2024"><Bolt/></ModuleReadinessGuard><ModuleIdentity slug="wood-bolted-connection-nds-2024"/></main>;}
