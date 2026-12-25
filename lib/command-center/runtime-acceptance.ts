export type RuntimeAcceptanceRole = 4 | 5;

export interface CatalogSyncObservation {
  canonicalRevision: string | null;
  deployedRevision: string | null;
  businessAgentRevision: string | null;
  error: string | null;
}

export interface ModuleQueueObservation {
  count: number | null;
  latestApprovedAt: string | null;
  latestRevision: number | null;
  error: string | null;
}

export interface PgNetExecutorEvidence {
  requestId: number | null;
  responseStatus: number | null;
  observedAt: string | null;
  error: string | null;
}

export interface AuthResult {
  ok: true;
  identityKind: "scoped_role4" | "marketing_runner" | "owner_only";
}

export interface RuntimeAcceptanceDeps {
  authenticate: (roleParam: string | null) => Promise<AuthResult | { ok: false; status: 401 | 403; error: string }>;
  readModuleQueue: () => Promise<ModuleQueueObservation>;
  readCatalogSync: () => Promise<CatalogSyncObservation>;
  readPgNetEvidence: () => Promise<PgNetExecutorEvidence>;
  now?: () => Date;
}

function evaluateCatalogSync(cat: CatalogSyncObservation) {
  if (cat.error) {
    return { synchronized: false, error: cat.error };
  }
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

export async function handleRuntimeAcceptance(
  roleParam: string | null,
  deps: RuntimeAcceptanceDeps
): Promise<{ status: number; body: Record<string, unknown> }> {
  const auth = await deps.authenticate(roleParam);
  if (!auth.ok) {
    return { status: auth.status, body: { error: auth.error } };
  }

  const parsedRole = Number(roleParam);
  if (parsedRole !== 4 && parsedRole !== 5) {
    return { status: 403, body: { error: "forbidden_role_scope" } };
  }

  // Strict scope boundary: Role 4 must never accept marketing-only runner credentials.
  if (parsedRole === 4 && auth.identityKind === "marketing_runner") {
    return { status: 403, body: { error: "marketing_credential_forbidden_for_role4" } };
  }

  const observedAt = (deps.now ? deps.now() : new Date()).toISOString();
  const catalog = await deps.readCatalogSync();
  const catEval = evaluateCatalogSync(catalog);

  if (parsedRole === 4) {
    const queue = await deps.readModuleQueue();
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

  const [pgNet, queue] = await Promise.all([deps.readPgNetEvidence(), deps.readModuleQueue()]);
  const pgNetValid =
    !pgNet.error &&
    typeof pgNet.requestId === "number" &&
    pgNet.responseStatus === 200 &&
    typeof pgNet.observedAt === "string" &&
    pgNet.observedAt.length > 0;
  const queueValid = !queue.error && typeof queue.count === "number" && Number.isInteger(queue.count) && queue.count >= 0;
  const sourceError =
    pgNet.error ||
    (!pgNetValid ? "pg_net_evidence_unavailable" : null) ||
    queue.error ||
    (!queueValid ? "queue_freshness_unverified" : null) ||
    catEval.error;
  const healthy = pgNetValid && queueValid && catEval.synchronized;

  return {
    status: healthy ? 200 : 502,
    body: {
      role: 5,
      observed_at: observedAt,
      executor: "pg_net",
      healthy,
      pg_net_request_id: pgNetValid ? pgNet.requestId : null,
      pg_net_response_status: pgNetValid ? pgNet.responseStatus : null,
      pg_net_observed_at: pgNetValid ? pgNet.observedAt : null,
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
