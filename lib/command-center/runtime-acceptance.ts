export type RuntimeAcceptanceRole = 4 | 5;

export interface CatalogSyncObservation {
  canonicalRevision: string | null;
  deployedRevision: string | null;
  businessAgentRevision: string | null;
  observedAt?: string | null;
  error: string | null;
}

export interface ModuleQueueAggregate {
  count: number | null;
  latestApprovedAt: string | null;
  latestRevision: number | null;
  observedAt?: string | null;
  error: string | null;
}

export interface VerifiedIdentity {
  ok: true;
  identityKind: "scoped_role4" | "server_health_projection" | "owner_only";
  subjectId: string;
}

export interface RuntimeAcceptanceDeps {
  authenticate: () => Promise<VerifiedIdentity | { ok: false; status: 401 | 403; error: string }>;
  /** Role 4 live aggregate observation via linkoteq_module_queue_aggregate (never called for server_health_projection). */
  readRole4QueueAggregate: () => Promise<ModuleQueueAggregate>;
  /** Role 5 separately authorized snapshot observation via module_queue_freshness_snapshots (no direct gpt10_module_queue access). */
  readRole5QueueSnapshot: () => Promise<ModuleQueueAggregate>;
  readCatalogSync: () => Promise<CatalogSyncObservation>;
  now?: () => Date;
  maxAgeSeconds?: number;
}

function isFresh(tsStr: string | null | undefined, now: Date, maxAgeSeconds: number): boolean {
  if (!tsStr) return false;
  const ts = Date.parse(tsStr);
  if (!Number.isFinite(ts)) return false;
  const age = (now.getTime() - ts) / 1000;
  return age >= -60 && age <= maxAgeSeconds;
}

function evaluateCatalogSync(cat: CatalogSyncObservation, now: Date, maxAgeSeconds: number) {
  if (cat.error) return { synchronized: false, error: cat.error };
  if (!cat.canonicalRevision || !cat.deployedRevision || !cat.businessAgentRevision) {
    return { synchronized: false, error: "catalog_sync_unverified" };
  }
  if (!cat.observedAt || !isFresh(cat.observedAt, now, maxAgeSeconds)) {
    return { synchronized: false, error: "catalog_sync_stale" };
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
  const auth = await deps.authenticate();
  if (!auth.ok) {
    return { status: auth.status, body: { error: auth.error } };
  }

  const parsedRole = Number(roleParam);
  if (parsedRole !== 4 && parsedRole !== 5) {
    return { status: 403, body: { error: "forbidden_role_scope" } };
  }

  if (parsedRole === 4 && auth.identityKind === "server_health_projection") {
    return { status: 403, body: { error: "health_projection_forbidden_for_role4" } };
  }
  if (parsedRole === 5 && auth.identityKind === "scoped_role4") {
    return { status: 403, body: { error: "role4_credential_forbidden_for_role5" } };
  }

  const now = deps.now ? deps.now() : new Date();
  const maxAgeSeconds = deps.maxAgeSeconds ?? 86400;
  const observedAt = now.toISOString();
  const catalog = await deps.readCatalogSync();
  const catEval = evaluateCatalogSync(catalog, now, maxAgeSeconds);

  if (parsedRole === 4) {
    const queue = await deps.readRole4QueueAggregate();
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

  // Role 5 uses separately authorized snapshot observation (never direct gpt10_module_queue access).
  const snap = await deps.readRole5QueueSnapshot();
  const snapFresh = Boolean(snap.observedAt) && isFresh(snap.observedAt, now, maxAgeSeconds);
  const queueValid = !snap.error && snapFresh && typeof snap.count === "number" && Number.isInteger(snap.count) && snap.count >= 0;
  const sourceError =
    snap.error ||
    (!snapFresh ? "queue_freshness_snapshot_stale" : null) ||
    (!queueValid ? "queue_freshness_unverified" : null) ||
    catEval.error;
  const healthy = queueValid && catEval.synchronized;

  return {
    status: healthy ? 200 : 502,
    body: {
      role: 5,
      observed_at: observedAt,
      identity_kind: auth.identityKind,
      executor: "command_center_server",
      healthy,
      queue_freshness: {
        verified: queueValid,
        queue_count: queueValid ? snap.count : null,
        latest_approved_at: queueValid ? snap.latestApprovedAt : null,
        snapshot_observed_at: queueValid ? (snap.observedAt ?? null) : null,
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
