import type { Metadata } from "next";
import { route } from "@/lib/public-review-catalog";
import { moduleCatalog } from "@/lib/module-registry";
import { isLinkoteqModuleCategory } from "@/lib/linkoteq-modules/catalog";
import {
  getModuleReadiness,
  isCalculationEnabled,
  MODULE_READINESS_RECORDS,
  summarizeReadinessCounts,
} from "@/lib/linkoteq-modules/readiness";
import Report from "./Report";
import styles from "./modules.module.css";

const title = "Linkoteq Modules | Classified Engineering Preview Catalog";
const description =
  "Browse classified Linkoteq engineering module routes (Validated, Beta, Incomplete) with explicit scope, code edition, and engineering-use warnings. Not approved for professional design.";
const canonical = "https://www.linkoteq.com" + route;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  robots: { index: false, follow: false },
  openGraph: { title, description, url: canonical },
};

export const dynamic = "force-dynamic";

function readinessPillClass(readiness: "VALIDATED" | "BETA" | "INCOMPLETE") {
  if (readiness === "VALIDATED") return styles.pillValidated;
  if (readiness === "BETA") return styles.pillBeta;
  return styles.pillIncomplete;
}

export default async function LinkoteqModulesPage() {
  const catalog = await moduleCatalog();
  const moduleRows = catalog.products.filter((row) => row.id.startsWith("module:"));
  const upstreamBySlug = new Map(moduleRows.map((row) => [row.slug, row]));
  const counts = summarizeReadinessCounts();
  const publicBetaCount = MODULE_READINESS_RECORDS.filter(record=>record.lifecycleStatus==="Beta").length;

  const mergedModules = MODULE_READINESS_RECORDS.map((record) => {
    const upstream = upstreamBySlug.get(record.slug);
    return {
      ...record,
      title: upstream?.title || record.title,
      // Upstream registry rows are untyped runtime data; only canonical categories may override.
      category: isLinkoteqModuleCategory(upstream?.category) ? upstream.category : record.category,
    };
  });

  const categories = Array.from(new Set(mergedModules.map((m) => m.category)));

  return (
    <main className={styles.page}>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">/</span>
        <a href="/knowledge/documentation">Knowledge Center</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Linkoteq Modules</span>
      </nav>

      <header className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>
            Knowledge Center · Public Beta &amp; Development Preview · Classified Batch (MODULE-BATCH-001)
          </span>
          <h1>Linkoteq Modules</h1>
          <p>
            Explore {counts.total} classified engineering calculation routes hosted directly on stable
            Linkoteq routes independent of expired Vercel preview deployments. {publicBetaCount}
            owner-approved modules have product lifecycle <strong>Beta</strong>; the other{" "}
            {counts.total-publicBetaCount} remain <strong>Development Preview</strong>.
            Each carries a separate engineering readiness classification (<strong>VALIDATED</strong>,
            <strong>BETA</strong>, or <strong>INCOMPLETE</strong>). No module in this collection is approved for
            unrestricted professional structural design or search indexing.
          </p>
          <p>
            Catalog synchronization: <strong>{catalog.synchronization}</strong>.{" "}
            {catalog.lastSuccessfulSync
              ? `Last successful sync: ${catalog.lastSuccessfulSync}.`
              : "No successful upstream synchronization verified."}{" "}
            Upstream module candidates: {catalog.reconciliation.upstream??"unverified"} (source revision:{" "}
            <code>{catalog.sourceRevision ?? "Unverified"}</code>) vs {counts.total} classified
            website routes. {catalog.reconciliation.websiteOnly??"unverified"} website-only and {catalog.reconciliation.upstreamOnly??"unverified"} upstream-only records.
          </p>
          <div className={styles.heroLinks}>
            <a className={styles.secondaryLink} href="/learning/workbooks">
              Explore Excel Calculators
            </a>
          </div>
        </div>
        <aside className={styles.heroAside}>
          <strong>Non-indexed Beta and development previews</strong>
          <span>
            Numerical test passes do not constitute professional engineering approval or full
            normative compliance. Incomplete modules have calculations disabled.
          </span>
        </aside>
      </header>

      <div className={styles.summaryBar} aria-label="Module engineering readiness summary">
        <div className={styles.summaryChip}>
          <span>Total routes</span>
          <strong>{counts.total}</strong>
        </div>
        <div className={styles.summaryChip}>
          <span>Validated (limited scope)</span>
          <strong>{counts.validated}</strong>
        </div>
        <div className={styles.summaryChip}>
          <span>Engineering Beta</span>
          <strong>{counts.beta}</strong>
        </div>
        <div className={styles.summaryChip}>
          <span>Incomplete (disabled)</span>
          <strong>{counts.incomplete}</strong>
        </div>
      </div>

      {categories.map((category) => (
        <section
          key={category}
          className={styles.categorySection}
          aria-label={`${category} engineering modules`}
        >
          <h2 className={styles.categoryHeading}>{category}</h2>
          <div className={styles.catalog}>
            {mergedModules
              .filter((m) => m.category === category)
              .map((m) => {
                const record = getModuleReadiness(m.slug) ?? m;
                const enabled = isCalculationEnabled(m.slug, record);
                return (
                  <article
                    className={styles.moduleCard}
                    key={m.slug}
                    data-engineering-readiness={record.engineeringReadiness}
                    data-lifecycle-status={record.lifecycleStatus}
                  >
                    <div className={styles.readinessBadges}>
                      <span className={`${styles.readinessPill} ${readinessPillClass(record.engineeringReadiness)}`}>
                        {record.engineeringReadiness}
                      </span>
                      <span className={styles.lifecyclePill}>{record.lifecycleStatus}</span>
                    </div>
                    <h3>{m.title}</h3>
                    <p className={styles.cardEdition}>
                      <strong>{record.jurisdiction}</strong> · {record.codeEdition}
                    </p>
                    <p className={styles.cardScope}>{record.supportedScope}</p>
                    <div className={styles.cardActions}>
                      {enabled ? (
                        <a className={styles.cardLink} href={record.route}>
                          Open module ({record.engineeringReadiness})
                        </a>
                      ) : (
                        <>
                          <span className={styles.cardLinkDisabled}>
                            Calculations disabled (Incomplete)
                          </span>
                          <a className={styles.secondaryLink} href={record.route}>
                            View defect &amp; scope record
                          </a>
                        </>
                      )}
                    </div>
                    <Report slug={m.slug} />
                  </article>
                );
              })}
          </div>
        </section>
      ))}
    </main>
  );
}
