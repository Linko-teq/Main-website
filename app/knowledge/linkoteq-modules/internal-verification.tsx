"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import type { InternalVerificationPayload } from "@/lib/linkoteq-modules/internal-access";
import styles from "./modules.module.css";

// Deduplicates simultaneous requests from Banner + Identity on the same module page
// and clears immediately on sign-out or session change.
let cachedToken: string | null = null;
const requestCache = new Map<string, Promise<InternalVerificationPayload | null>>();

function fetchInternalVerification(
  slug: string,
  accessToken: string,
): Promise<InternalVerificationPayload | null> {
  if (cachedToken !== accessToken) {
    requestCache.clear();
    cachedToken = accessToken;
  }

  const existing = requestCache.get(slug);
  if (existing) return existing;

  const promise = fetch(
    `/api/linkoteq-modules/verification?slug=${encodeURIComponent(slug)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    },
  )
    .then(async (res) => {
      if (!res.ok) return null;
      return (await res.json()) as InternalVerificationPayload;
    })
    .catch(() => null);

  requestCache.set(slug, promise);
  return promise;
}

function useInternalVerification(slug: string): InternalVerificationPayload | null {
  const [payload, setPayload] = useState<InternalVerificationPayload | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;

    let active = true;
    let revision = 0;

    const resolveSession = (accessToken: string | null | undefined) => {
      const current = ++revision;
      if (!accessToken) {
        requestCache.clear();
        cachedToken = null;
        if (active) setPayload(null);
        return;
      }

      void fetchInternalVerification(slug, accessToken).then((data) => {
        if (active && current === revision) {
          setPayload(data);
        }
      });
    };

    void supabase.auth
      .getSession()
      .then(({ data }) => resolveSession(data.session?.access_token))
      .catch(() => {
        if (active) setPayload(null);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      resolveSession(session?.access_token);
    });

    return () => {
      active = false;
      ++revision;
      listener.subscription.unsubscribe();
    };
  }, [slug]);

  return payload;
}

/**
 * Renders the engine revision SHA & test summary cell inside ModuleReadinessBanner
 * ONLY for server-verified Linkoteq employee and owner accounts.
 */
export function InternalReadinessVerification({ slug }: { slug: string }) {
  const data = useInternalVerification(slug);
  if (!data?.readiness) return null;

  return (
    <div>
      <dt>Engine revision &amp; tests (internal)</dt>
      <dd>
        <code>{data.readiness.engineBlobSha.slice(0, 12)}</code> · {data.readiness.testEvidence}
      </dd>
    </div>
  );
}

/**
 * Renders source commit history, validation date, and full Test Evidence section
 * inside ModuleIdentity ONLY for server-verified Linkoteq employee and owner accounts.
 */
export function InternalIdentityVerification({ slug }: { slug: string }) {
  const data = useInternalVerification(slug);
  if (!data?.identity) return null;

  const i = data.identity;
  const e = i.evidence;
  const revision = data.deployedRevision;

  return (
    <div
      className={styles.internalSection}
      aria-label="Internal verification methods and commit history"
      data-internal-role={data.role}
    >
      <div className={styles.internalHeader}>
        <h3>Test Evidence &amp; Verification Record</h3>
        <span className={styles.internalBadge}>
          Internal · {data.role === "owner" ? "Owner" : "Employee"} only
        </span>
      </div>

      <dl className={styles.identityGrid}>
        <div>
          <dt>Source</dt>
          <dd>
            {i.sourceType}
            {i.sourceUrl ? (
              <>
                {" · "}
                <a href={i.sourceUrl}>{i.sourceName}</a>
              </>
            ) : (
              <> · {i.sourceName}</>
            )}
            {i.referenceUrl && (
              <>
                {" · "}
                <a href={i.referenceUrl}>Pinned source file</a>
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>Version / source commit</dt>
          <dd>
            {i.version}
            {i.sourceCommit && (
              <>
                <br />
                <code>{i.sourceCommit}</code>
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>Validation level / date</dt>
          <dd>
            {i.validation} · {i.lastValidation}
          </dd>
        </div>
        <div>
          <dt>Tests / status</dt>
          <dd>
            {e.testCount} · {e.status}
          </dd>
        </div>
        <div>
          <dt>Benchmark source</dt>
          <dd>{e.source}</dd>
        </div>
        <div>
          <dt>Expected</dt>
          <dd>{e.expected}</dd>
        </div>
        <div>
          <dt>Actual</dt>
          <dd>{e.actual}</dd>
        </div>
        <div>
          <dt>Tolerance</dt>
          <dd>{e.tolerance}</dd>
        </div>
        <div>
          <dt>Engine Git blob SHA</dt>
          <dd>
            <code>{e.engineBlobSha}</code>
          </dd>
        </div>
        <div>
          <dt>Deployed revision</dt>
          <dd>
            {revision ? (
              <a href={`https://github.com/Linko-teq/Main-website/commit/${revision}`}>
                {revision}
              </a>
            ) : (
              "Not supplied by runtime"
            )}
          </dd>
        </div>
        <div>
          <dt>Not yet tested</dt>
          <dd>{e.untested}</dd>
        </div>
      </dl>

      {e.contractUrl && (
        <p style={{ marginTop: 14, marginBottom: 0 }}>
          <a href={e.contractUrl}>Input/output contract, benchmark and calculation notes</a>
        </p>
      )}
    </div>
  );
}
