import { getLinkoteqModuleProposal } from "@/lib/linkoteq-modules/catalog";
import { InternalIdentityVerification } from "./internal-verification";
import styles from "./modules.module.css";

export default function ModuleIdentity({ slug }: { slug: string }) {
  const module = getLinkoteqModuleProposal(slug);
  if (!module?.identity) return null;
  const i = module.identity;

  return (
    <section className={styles.identityPanel} aria-label="Module identity and engineering scope">
      <h2>Module Identity</h2>
      <dl className={styles.identityGrid}>
        <div>
          <dt>Module / slug</dt>
          <dd>
            {module.title} / {module.slug}
          </dd>
        </div>
        <div>
          <dt>Domain / purpose</dt>
          <dd>
            {module.category} · {module.summary}
          </dd>
        </div>
        <div>
          <dt>Standard / reference</dt>
          <dd>
            {i.standard}
            {i.clauses && (
              <>
                <br />
                {i.clauses}
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>Units</dt>
          <dd>{i.units}</dd>
        </div>
        <div>
          <dt>Software license</dt>
          <dd>{i.licenseUrl ? <a href={i.licenseUrl}>{i.license}</a> : i.license}</dd>
        </div>
      </dl>

      <h3>Assumptions</h3>
      <ul>
        {i.assumptions.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>

      <h3>Limitations</h3>
      <ul>
        {i.limitations.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>

      {/* Verification methods, test evidence, and commit history are strictly server-gated to employee & owner accounts. */}
      <InternalIdentityVerification slug={slug} />
    </section>
  );
}
