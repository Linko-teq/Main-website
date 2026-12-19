import type { Metadata } from "next";
import styles from "./review-catalog.module.css";
import {route} from "@/lib/public-review-catalog";
export const metadata:Metadata={title:"Linkoteq Modules | Development Preview Catalog",description:"Browse Linkoteq engineering module development previews. Review-only calculators are not approved for professional design.",alternates:{canonical:"https://www.linkoteq.com"+route},robots:{index:false,follow:false},openGraph:{title:"Linkoteq Modules | Development Preview Catalog",description:"Review-only engineering module prototypes.",url:"https://www.linkoteq.com"+route}};
import Report from "./Report";
import {moduleCatalog} from "@/lib/module-registry";
export const revalidate=900;
export default async function Page(){
 const state=await moduleCatalog();
 const modules=state.products.filter(p=>p.id.startsWith("module:"));
 return <main className={styles.page}><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/knowledge/documentation">Knowledge Center</a> / Linkoteq Modules</nav><header className={styles.hero}><p>Knowledge Center · Development previews</p><h1>Linkoteq Modules</h1><p>Catalog synchronization: {state.synchronization}. {state.lastSuccessfulSync?`Last successful sync: ${state.lastSuccessfulSync}.`:"No successful synchronization verified."} Explore {modules.length} engineering calculator prototypes by category. These are review-only previews on our separate development environment, not released engineering tools. Preview access may require Vercel sign-in. No module is approved for professional design use.</p><a href="/learning/workbooks">Explore Excel Calculators</a></header>{Array.from(new Set(modules.map(m=>m.category))).map(category=><section key={category}><h2>{category}</h2><div className={styles.grid}>{modules.filter(m=>m.category===category).map(m=><article className={styles.card} key={m.slug}><span>Development preview</span><h3>{m.title}</h3>{<span>Access not verified</span>}<Report slug={m.slug}/></article>)}</div></section>)}</main>}
