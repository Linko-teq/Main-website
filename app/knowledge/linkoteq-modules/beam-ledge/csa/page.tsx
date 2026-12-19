import type {Metadata} from "next";
import {ModuleReadinessBanner,ModuleReadinessGuard} from "../../module-readiness";
import styles from "../../modules.module.css";
import CanadaLedge from "./calculator";
const title="Concrete Beam Ledge — Canadian CSA Research Preview | Linkoteq";
const description="Independent Canadian beam ledge equilibrium, metric reinforcement selection and external resistance and anchorage screens for CSA A23.3 editions.";
const canonical="https://www.linkoteq.com/knowledge/linkoteq-modules/beam-ledge/csa";
export const metadata:Metadata={title,description,alternates:{canonical},robots:{index:false,follow:false},openGraph:{title,description,url:canonical}};
export default function Page(){return <main className={styles.page}><nav className={styles.breadcrumbs}><a href="/knowledge/linkoteq-modules">Linkoteq Modules</a><span aria-hidden="true">/</span><a href="/knowledge/linkoteq-modules/beam-ledge">Beam Ledge</a><span aria-hidden="true">/</span><span aria-current="page">CSA</span></nav><header className={styles.hero}><div><span className={styles.eyebrow}>Concrete · Module 34 · Canada</span><h1>Reinforced Concrete Beam Ledge — CSA</h1><p>Independent Canadian numerical preview; 2019 candidate factors and separate 2024 external factors. Not approved for professional engineering use.</p></div><aside className={styles.heroAside}><strong>CSA A23.3:19 / :24</strong><span>Preview only · no code compliance verdict</span></aside></header><ModuleReadinessBanner slug="beam-ledge/csa"/><ModuleReadinessGuard slug="beam-ledge/csa"><CanadaLedge/></ModuleReadinessGuard></main>;}
