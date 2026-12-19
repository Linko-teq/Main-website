import type {Metadata} from "next";
import ModuleProposalHeader from "../module-header";
import { ModuleReadinessGuard } from "../module-readiness";
import ModuleIdentity from "../module-identity";
import styles from "../modules.module.css";
import Wall from "./wall";
const title="Wood Shear Wall SDPWS 2021 Formula Preview | Linkoteq";
const description="Segmented blocked wood structural panel shear wall capacity and seismic drift formula preview.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/wood-shear-wall-sdpws-2021";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><ModuleProposalHeader slug="wood-shear-wall-sdpws-2021"/><ModuleReadinessGuard slug="wood-shear-wall-sdpws-2021"><Wall/></ModuleReadinessGuard><ModuleIdentity slug="wood-shear-wall-sdpws-2021"/></main>;}
