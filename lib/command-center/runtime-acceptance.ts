export type RuntimeAcceptanceRole = 4 | 5;

export interface CatalogSyncObservation {
  canonicalRevision: string | null;
  deployedRevision: string | null;
  businessAgentRevision: string | null;
  error: string | null;
}

export interface ModuleQueueAggregate {
  count: number | null;
  latestApprovedAt: string | null;
  latestRevision: number | null;
  error: string | null;
}

export interface PgNetExecutorEvidence {
  requestId: number | null;
  responseStatus: number | null;
  destinationRoute: string | null;
  executorId: string | null;
  observedAt: string | null;
  error: string | null;
}

export interface VerifiedIdentity {
  ok: true;
  identityKind: "scoped_role4" | "marketing_runner" | "owner_only";
  subjectId: string;
  queueAuthorityVerified: boolean;
}

export interface RuntimeAcceptanceDeps {
  authenticate: () => Promise<VerifiedIdentity | { ok: false; status: 401 | 403; error: string }>;
  readQueueAggregate: () => Promise<ModuleQueueAggregate>;
  readCatalogSync: () => Promise<CatalogSyncObservation>;
  readPgNetEvidence: () => Promise<PgNetExecutorEvidence>;
  now?: () => Date;
  maxPgNetAgeSeconds?: number;
}

function evaluateCatalogSync(cat: CatalogSyncObservation) {
  if (cat.error) return { synchronized: false, error: cat.error };
  if (!cat.canonicalRevision || !cat.deployedRevision || !cat.businessAgentRevision) {
    return { synchronized: false, error: "catalog_sync_unverified" };
  }
  if (
    cat.canonicalRevision !== cat.deployedRevision ||
    cat.canonicalRevision !== cat.businessAgentRevision
  ) {
    return { synchronized: false, error: "catalog_revision_mismatch" };
  }
  return { synchronized: true, error: null };
}

function evaluatePgNetFreshness(pgNet: PgNetExecutorEvidence, now: Date, maxAgeSeconds: number) {
  if (pgNet.error) return { valid: false, error: pgNet.error };
  if (
    typeof pgNet.requestId !== "number" ||
    pgNet.responseStatus !== 200 ||
    !pgNet.destinationRoute?.startsWith("/api/admin/access-manager/") ||
    pgNet.executorId !== "marketing_pg_net_runner" ||
    !pgNet.observedAt
  ) {
    return { valid: false, error: "pg_net_evidence_unavailable" };
  }
  const ts = Date.parse(pgNet.observedAt);
  if (!Number.isFinite(ts)) return { valid: false, error: "pg_net_invalid_timestamp" };
  const ageSec = (now.getTime() - ts) / 1000;
  if (ageSec < -60 || ageSec > maxAgeSeconds) {
    return { valid: false, error: "pg_net_evidence_stale" };
  }
  return { valid: true, error: null };
}

export async function handleRuntimeAcceptance(
  roleParam: string | null,
  deps: RuntimeAcceptanceDeps
): Promise<{ status: number; body: Record<string, unknown> }> {
  const auth = await deps.authenticate();
  if (!auth.ok) {
    return { status: auth.status, body: { error: auth.error } };
  }

  const parsedRole = Number(roleParam);
  if (parsedRole !== 4 && parsedRole !== 5) {
    return { status: 403, body: { error: "forbidden_role_scope" } };
  }

  if (parsedRole === 4 && auth.identityKind === "marketing_runner") {
    return { status: 403, body: { error: "marketing_credential_forbidden_for_role4" } };
  }
  if (parsedRole === 5 && auth.identityKind === "scoped_role4") {
    return { status: 403, body: { error: "role4_credential_forbidden_for_role5" } };
  }

  const now = deps.now ? deps.now() : new Date();
  const observedAt = now.toISOString();
  const catalog = await deps.readCatalogSync();
  const catEval = evaluateCatalogSync(catalog);

  if (parsedRole === 4) {
    if (!auth.queueAuthorityVerified) {
      return { status: 403, body: { error: "queue_authority_not_verified" } };
    }
    const queue = await deps.readQueueAggregate();
    const queueValid = !queue.error && typeof queue.count === "number" && Number.isInteger(queue.count) && queue.count >= 0;
    const sourceError = queue.error || (!queueValid ? "module_queue_count_missing" : null) || catEval.error;
    const status = queueValid && catEval.synchronized ? 200 : 502;
    return {
      status,
      body: {
        role: 4,
        observed_at: observedAt,
        identity_kind: auth.identityKind,
        scoped_identity_verified: auth.identityKind === "scoped_role4",
        queue_count: queueValid ? queue.count : null,
        latest_approved_at: queueValid ? queue.latestApprovedAt : null,
        latest_revision: queueValid ? queue.latestRevision : null,
        catalog_synchronized: catEval.synchronized,
        canonical_catalog_revision: catalog.canonicalRevision,
        deployed_catalog_revision: catalog.deployedRevision,
        business_agent_revision: catalog.businessAgentRevision,
        source_error: sourceError,
      },
    };
  }

  const pgNet = await deps.readPgNetEvidence();
  const pgEval = evaluatePgNetFreshness(pgNet, now, deps.maxPgNetAgeSeconds ?? 86400);

  // Never use a marketing-only credential to authorize Module Queue access (even aggregate RPC).
  let queue: ModuleQueueAggregate = { count: null, latestApprovedAt: null, latestRevision: null, error: "queue_freshness_requires_separate_authority" };
  if (auth.queueAuthorityVerified) {
    queue = await deps.readQueueAggregate();
  }
  const queueValid = auth.queueAuthorityVerified && !queue.error && typeof queue.count === "number" && Number.isInteger(queue.count) && queue.count >= 0;
  const sourceError =
    pgEval.error ||
    queue.error ||
    (!queueValid ? "queue_freshness_unverified" : null) ||
    catEval.error;
  const healthy = pgEval.valid && queueValid && catEval.synchronized;

  return {
    status: healthy ? 200 : 502,
    body: {
      role: 5,
      observed_at: observedAt,
      identity_kind: auth.identityKind,
      executor: "pg_net",
      healthy,
      pg_net_request_id: pgEval.valid ? pgNet.requestId : null,
      pg_net_response_status: pgEval.valid ? pgNet.responseStatus : null,
      pg_net_destination_route: pgEval.valid ? pgNet.destinationRoute : null,
      pg_net_executor_id: pgEval.valid ? pgNet.executorId : null,
      pg_net_observed_at: pgEval.valid ? pgNet.observedAt : null,
      queue_freshness: {
        verified: queueValid,
        queue_count: queueValid ? queue.count : null,
        latest_approved_at: queueValid ? queue.latestApprovedAt : null,
      },
      catalog_synchronized: catEval.synchronized,
      canonical_catalog_revision: catalog.canonicalRevision,
      deployed_catalog_revision: catalog.deployedRevision,
      business_agent_revision: catalog.businessAgentRevision,
      source_error: sourceError,
    },
  };
}

export function createRuntimeAcceptanceRoute(deps: RuntimeAcceptanceDeps, headers: Record<string, string>) {
  return async function GET(request: Request): Promise<Response> {
    const roleParam = new URL(request.url).searchParams.get("role");
    const result = await handleRuntimeAcceptance(roleParam, deps);
    return Response.json(result.body, { status: result.status, headers });
  };
}
