import type { ReactNode } from "react";
import { getLinkoteqModuleProposal } from "@/lib/linkoteq-modules/catalog";
import {
  getModuleReadiness,
  isCalculationEnabled,
  readinessWarningCopy,
  type ModuleReadinessRecord,
} from "@/lib/linkoteq-modules/readiness";
import { InternalReadinessVerification } from "./internal-verification";
import ModuleWorkspaceShell from "./module-workspace-shell";
import styles from "./modules.module.css";

function bannerClass(readiness: ModuleReadinessRecord["engineeringReadiness"]) {
  if (readiness === "VALIDATED") return styles.readinessValidated;
  if (readiness === "BETA") return styles.readinessBeta;
  return styles.readinessIncomplete;
}

function pillClass(readiness: ModuleReadinessRecord["engineeringReadiness"]) {
  if (readiness === "VALIDATED") return styles.pillValidated;
  if (readiness === "BETA") return styles.pillBeta;
  return styles.pillIncomplete;
}

export function ModuleReadinessBanner({
  slug,
  recordOverride,
}: {
  slug: string;
  recordOverride?: ModuleReadinessRecord;
}) {
  const record = recordOverride ?? getModuleReadiness(slug);
  if (!record) return null;
  const copy = readinessWarningCopy(record.engineeringReadiness);
  const enabled = isCalculationEnabled(slug, record);

  return (
    <section
      className={`${styles.readinessBanner} ${bannerClass(record.engineeringReadiness)}`}
      aria-label="Engineering readiness classification and scope"
      data-engineering-readiness={record.engineeringReadiness}
      data-lifecycle-status={record.lifecycleStatus}
      data-calculations-enabled={enabled ? "true" : "false"}
    >
      <div className={styles.readinessBadges}>
        <span className={`${styles.readinessPill} ${pillClass(record.engineeringReadiness)}`}>
          Engineering readiness: {copy.label}
        </span>
        <span className={styles.lifecyclePill}>Product lifecycle: {record.lifecycleStatus}</span>
        <span className={styles.lifecyclePill}>
          Calculations: {enabled ? "Enabled (review scope)" : "Disabled"}
        </span>
      </div>
      <p className={styles.readinessHeadline}>
        <strong>{copy.headline}</strong> {copy.disclaimer}
      </p>
      <dl className={styles.readinessMeta}>
        <div>
          <dt>Jurisdiction &amp; code edition</dt>
          <dd>{record.jurisdiction} · {record.codeEdition}</dd>
        </div>
        <div>
          <dt>Supported scope</dt>
          <dd>{record.supportedScope}</dd>
        </div>
        <InternalReadinessVerification slug={slug} />
      </dl>
      {record.limitations.length > 0 && (
        <details className={styles.readinessDetails}>
          <summary>Known engineering limitations ({record.limitations.length})</summary>
          <ul>
            {record.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

export function ModuleReadinessGuard({
  slug,
  recordOverride,
  children,
}: {
  slug: string;
  recordOverride?: ModuleReadinessRecord;
  children: ReactNode;
}) {
  const record = recordOverride ?? getModuleReadiness(slug);
  if (isCalculationEnabled(slug, record) && record) {
    const catalog = getLinkoteqModuleProposal(slug) ?? getLinkoteqModuleProposal(slug.split("/")[0]);
    const moduleMeta = {
      slug: record.slug,
      title: catalog?.title ?? record.title,
      category: catalog?.category ?? record.category,
      summary: catalog?.summary ?? record.supportedScope,
      jurisdiction: record.jurisdiction,
      codeEdition: record.codeEdition,
      supportedScope: record.supportedScope,
      engineeringReadiness: record.engineeringReadiness,
      lifecycleStatus: record.lifecycleStatus,
      standard: catalog?.identity?.standard ?? record.codeEdition,
      clauses: catalog?.identity?.clauses,
      units: catalog?.identity?.units ?? "Explicit units displayed per parameter",
      sourceWorkbook: catalog?.sourceWorkbook ?? "Linkoteq Engineering Module Specification",
      license: catalog?.identity?.license,
      assumptions: catalog?.identity?.assumptions ?? [],
      limitations:
        record.limitations.length > 0
          ? record.limitations
          : (catalog?.identity?.limitations ?? []),
    };
    return <ModuleWorkspaceShell moduleMeta={moduleMeta}>{children}</ModuleWorkspaceShell>;
  }

  return (
    <section
      className={styles.disabledPanel}
      role="alert"
      aria-label="Calculations disabled due to incomplete engineering validation"
      data-calculations-disabled="true"
    >
      <h2>Calculations Disabled — Incomplete Engineering Validation</h2>
      <p>
        Interactive calculations and numerical outputs are disabled for{" "}
        <strong>{record?.title ?? slug}</strong> to prevent unsafe or misleading structural results.
        The module documentation, scope history, and audit record remain preserved.
      </p>
      {record && record.knownDefects.length > 0 && (
        <>
          <h3>Confirmed engineering defects</h3>
          <ul>
            {record.knownDefects.map((defect) => (
              <li key={defect}>{defect}</li>
            ))}
          </ul>
        </>
      )}
      {record && record.pendingCorrectiveWork.length > 0 && (
        <>
          <h3>Pending corrective work</h3>
          <ul>
            {record.pendingCorrectiveWork.map((work) => (
              <li key={work}>{work}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
