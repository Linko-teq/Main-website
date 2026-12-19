import { getLinkoteqModuleProposal } from "@/lib/linkoteq-modules/catalog";
import styles from "./modules.module.css";

export default function ModuleIdentity({slug}: {slug: string}) {
  const module = getLinkoteqModuleProposal(slug);
  if (!module?.identity) return null;
  const i = module.identity;
  const e = i.evidence;
  const revision = process.env.VERCEL_GIT_COMMIT_SHA;
  return <section className={styles.identityPanel} aria-label="Module identity and test evidence">
    <h2>Module Identity</h2>
    <dl className={styles.identityGrid}>
      <div><dt>Module / slug</dt><dd>{module.title} / {module.slug}</dd></div>
      <div><dt>Domain / purpose</dt><dd>{module.category} · {module.summary}</dd></div>
      <div><dt>Source</dt><dd>{i.sourceType} · <a href={i.sourceUrl}>{i.sourceName}</a> · <a href={i.referenceUrl}>Pinned source file</a></dd></div>
      <div><dt>Version / source commit</dt><dd>{i.version}<br/><code>{i.sourceCommit}</code></dd></div>
      <div><dt>Software license</dt><dd><a href={i.licenseUrl}>{i.license}</a></dd></div>
      <div><dt>Standard / reference</dt><dd>{i.standard}<br/>{i.clauses}</dd></div>
      <div><dt>Units</dt><dd>{i.units}</dd></div>
      <div><dt>Validation level / date</dt><dd>{i.validation} · {i.lastValidation}</dd></div>
    </dl>
    <h3>Assumptions</h3><ul>{i.assumptions.map(a=><li key={a}>{a}</li>)}</ul>
    <h3>Limitations</h3><ul>{i.limitations.map(a=><li key={a}>{a}</li>)}</ul>
    <h3>Test Evidence</h3>
    <dl className={styles.identityGrid}>
      <div><dt>Tests / status</dt><dd>{e.testCount} · {e.status}</dd></div>
      <div><dt>Benchmark source</dt><dd>{e.source}</dd></div>
      <div><dt>Expected</dt><dd>{e.expected}</dd></div>
      <div><dt>Actual</dt><dd>{e.actual}</dd></div>
      <div><dt>Tolerance</dt><dd>{e.tolerance}</dd></div>
      <div><dt>Engine Git blob SHA</dt><dd><code>{e.engineBlobSha}</code></dd></div>
      <div><dt>Deployed revision</dt><dd>{revision ? <a href={"https://github.com/Linko-teq/Main-website/commit/" + revision}>{revision}</a> : "Not supplied by runtime"}</dd></div>
      <div><dt>Not yet tested</dt><dd>{e.untested}</dd></div>
    </dl>
    <p><a href={e.contractUrl}>Input/output contract, benchmark and calculation notes</a></p>
  </section>;
}
