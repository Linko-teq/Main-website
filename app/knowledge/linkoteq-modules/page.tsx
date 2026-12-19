import type { Metadata } from "next";
import { route } from "@/lib/public-review-catalog";
import { moduleRows } from "@/lib/module-registry";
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

export const revalidate = 900;

function readinessBadgeClass(readiness: "VALIDATED" | "BETA" | "INCOMPLETE") {
  if (readiness === "VALIDATED") return styles.readinessValidated;
  if (readiness === "BETA") return styles.readinessBeta;
  return styles.readinessIncomplete;
}

export default async function LinkoteqModulesPage() {
  const upstreamRows = await moduleRows();
  const upstreamBySlug = new Map(upstreamRows.map((row) => [row.slug, row]));
  const counts = summarizeReadinessCounts();

  const mergedModules = MODULE_READINESS_RECORDS.map((record) => {
    const upstream = upstreamBySlug.get(record.slug);
    return {
      ...record,
      title: upstream?.title || record.title,
      category: upstream?.category || record.category,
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
            Knowledge Center · Development Preview · Classified Batch (MODULE-BATCH-001)
          </span>
          <h1>Linkoteq Modules</h1>
          <p>
            Explore {counts.total} classified engineering calculation routes hosted directly on stable
            Linkoteq routes independent of expired Vercel preview deployments. Every module remains
            in canonical <strong>Development Preview</strong> lifecycle and carries an independent
            engineering readiness classification (<strong>VALIDATED</strong>, <strong>BETA</strong>,
            or <strong>INCOMPLETE</strong>). No module in this collection is approved for
            unrestricted professional structural design or search indexing.
          </p>
          <p>
            <a href="/learning/workbooks">Explore Excel Calculators</a>
          </p>
        </div>
        <aside className={styles.heroAside}>
          <strong>Non-indexed engineering previews</strong>
          <span>
            Numerical test passes do not constitute professional engineering approval or full
            normative compliance. Incomplete modules have calculations disabled.
          </span>
        </aside>
      </header>

      <div className={styles.summaryBar} aria-label="Module engineering readiness summary">
        <span className={styles.summaryChip}>Total routes: {counts.total}</span>
        <span className={styles.summaryChip}>Validated (limited scope): {counts.validated}</span>
        <span className={styles.summaryChip}>Beta: {counts.beta}</span>
        <span className={styles.summaryChip}>Incomplete (disabled): {counts.incomplete}</span>
      </div>

      {categories.map((category) => (
        <section key={category} aria-label={`${category} engineering modules`}>
          <h2>{category}</h2>
          <div className={styles.catalog}>
            {mergedModules
              .filter((m) => m.category === category)
              .map((m) => {
                const record = getModuleReadiness(m.slug) ?? m;
                const enabled = isCalculationEnabled(m.slug, record);
                return (
                  <article
                    className={`${styles.moduleCard} ${readinessBadgeClass(record.engineeringReadiness)}`}
                    key={m.slug}
                    data-engineering-readiness={record.engineeringReadiness}
                    data-lifecycle-status={record.lifecycleStatus}
                  >
                    <div className={styles.readinessBadges}>
                      <span className={styles.readinessPill}>{record.engineeringReadiness}</span>
                      <span className={styles.lifecyclePill}>{record.lifecycleStatus}</span>
                    </div>
                    <h3>{m.title}</h3>
                    <p className={styles.cardMeta}>
                      <strong>{record.jurisdiction}</strong> · {record.codeEdition}
                    </p>
                    <p className={styles.cardMeta}>{record.supportedScope}</p>
                    <div className={styles.cardActions}>
                      {enabled ? (
                        <a className={styles.cardLink} href={record.route}>
                          Open module ({record.engineeringReadiness})
                        </a>
                      ) : (
                        <span className={styles.cardLinkDisabled}>
                          Calculations disabled (Incomplete)
                        </span>
                      )}
                      {!enabled && (
                        <a href={record.route}>View defect &amp; scope record</a>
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
