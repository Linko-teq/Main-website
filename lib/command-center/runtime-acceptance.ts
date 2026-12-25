export type RuntimeAcceptanceRole = 4 | 5;

export interface RuntimeAcceptanceDeps {
  authenticate: () => Promise<{ ok: true } | { ok: false; status: 401 | 403; error: string }>;
  readModuleQueue: () => Promise<{
    count: number;
    latestApprovedAt: string | null;
    latestRevision: number | null;
    error: string | null;
  }>;
  readCatalogRevision: () => Promise<{ revision: string | null; error: string | null }>;
  checkMarketingRunnerHealth: () => Promise<{ healthy: boolean; error: string | null }>;
  now?: () => Date;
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

  const observedAt = (deps.now ? deps.now() : new Date()).toISOString();
  const catalog = await deps.readCatalogRevision();

  if (parsedRole === 4) {
    const queue = await deps.readModuleQueue();
    if (queue.error) {
      return {
        status: 502,
        body: {
          role: 4,
          observed_at: observedAt,
          queue_count: null,
          latest_approved_at: null,
          latest_revision: null,
          catalog_revision: catalog.revision,
          source_error: queue.error,
        },
      };
    }
    return {
      status: 200,
      body: {
        role: 4,
        observed_at: observedAt,
        queue_count: queue.count,
        latest_approved_at: queue.latestApprovedAt,
        latest_revision: queue.latestRevision,
        catalog_revision: catalog.revision,
        source_error: catalog.error,
      },
    };
  }

  const runner = await deps.checkMarketingRunnerHealth();
  if (runner.error) {
    return {
      status: 502,
      body: {
        role: 5,
        observed_at: observedAt,
        executor: "pg_net",
        healthy: false,
        catalog_revision: catalog.revision,
        source_error: runner.error,
      },
    };
  }
  return {
    status: 200,
    body: {
      role: 5,
      observed_at: observedAt,
      executor: "pg_net",
      healthy: runner.healthy,
      catalog_revision: catalog.revision,
      source_error: catalog.error,
    },
  };
}
