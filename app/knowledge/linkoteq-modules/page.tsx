import type { Metadata } from "next";
import { LINKOTEQ_MODULE_PROPOSALS, linkoteqModulePath } from "@/lib/linkoteq-modules/catalog";
import styles from "./modules.module.css";

const title = "Linkoteq Modules Page Proposals";
const description = "Review proposed input-to-results pages derived from Linkoteq workbooks and selected open-source engineering references.";
const canonical = "https://www.linkoteq.com/knowledge/linkoteq-modules";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  robots: { index: false, follow: false },
  openGraph: { title, description, url: canonical },
};

export default function LinkoteqModulesPage() {
  return (
    <main className={styles.page}>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        <a href="/knowledge/documentation">Knowledge Center</a><span aria-hidden="true">/</span>
        <span aria-current="page">Linkoteq Modules</span>
      </nav>
      <header className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>Knowledge Center · Design review</span>
          <h1>Linkoteq Modules</h1>
          <p>Proposed calculator workspaces translate selected Linkoteq Excel workbooks and audited open-source references into clear input, result and calculation-trace panels. Each page is reviewed independently before any validated engine or access-controlled release is connected.</p>
        </div>
        <aside className={styles.heroAside}>
          <strong>Proposal branch only</strong>
          <span>Preview deployments only. No page in this collection is approved for professional engineering use or indexing.</span>
        </aside>
      </header>
      <section className={styles.catalog} aria-label="Proposed Linkoteq modules">
        {LINKOTEQ_MODULE_PROPOSALS.map((module) => (
          <article className={styles.moduleCard} key={module.slug}>
            {module.applicationImage && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img className={styles.moduleCardImage} src={module.applicationImage.src} alt={module.applicationImage.alt} width={module.applicationImage.width} height={module.applicationImage.height} loading="lazy" decoding="async"/>
            )}
            <span className={styles.badge}>{module.readiness}</span>
            <h2>{module.title}</h2>
            <p>{module.summary}</p>
            <small>{module.identity?.sourceType === "GitHub" ? "Source repository" : "Source workbook"} · {module.sourceWorkbook}</small>
            <a href={linkoteqModulePath(module.slug)}>Review proposed page</a>
          </article>
        ))}
      </section>
    </main>
  );
}
