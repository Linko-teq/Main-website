import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { privateHeaders } from "@/lib/seo/server";
import { requireAuthenticatedUser } from "@/lib/structural-labeling/server";
import { createRuntimeAcceptanceRoute } from "@/lib/command-center/runtime-acceptance";
import { LINKOTEQ_MODULES } from "@/lib/linkoteq-modules/catalog";

export const dynamic = "force-dynamic";

function computeCanonicalCatalogDigest(): string {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(LINKOTEQ_MODULES))
    .digest("hex")
    .slice(0, 16);
}

export async function GET(request: Request) {
  const root = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  let db: ReturnType<typeof createClient> | null = null;

  const route = createRuntimeAcceptanceRoute(
    {
      authenticate: async () => {
        if (!root || !serviceKey) {
          return { ok: false, status: 403, error: "backend_not_configured" };
        }
        const authorization = request.headers.get("authorization") || "";
        if (!authorization.startsWith("Bearer ")) {
          return { ok: false, status: 401, error: "authentication_required" };
        }
        const token = authorization.slice(7);
        const executorHeader = (request.headers.get("x-linkoteq-executor") || "").trim();

        // 1. Specific marketing runner verification (never classifies arbitrary service_role JWTs as marketing_runner)
        if (executorHeader === "marketing_pg_net_runner") {
          try {
            const claims = JSON.parse(Buffer.from(token.split(".")[1] || "", "base64url").toString());
            if (claims.role === "service_role") {
              const check = await fetch(`${root}/rest/v1/seo_weekly_reports?select=period_start&limit=0`, {
                method: "HEAD",
                headers: { apikey: serviceKey, Authorization: authorization },
                cache: "no-store",
                signal: AbortSignal.timeout(10000),
              });
              if (check.ok) {
                db = createClient(root, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
                // Marketing-only runner does NOT have Module Queue authority.
                return { ok: true, identityKind: "marketing_runner", subjectId: "marketing_pg_net_runner", queueAuthorityVerified: false };
              }
            }
          } catch {
            return { ok: false, status: 401, error: "authentication_required" };
          }
          return { ok: false, status: 403, error: "invalid_executor_identity" };
        }

        // 2. Verify authenticated Supabase user against real Access Manager tables
        try {
          const { user } = await requireAuthenticatedUser(authorization);
          if (!user.email_confirmed_at) {
            return { ok: false, status: 403, error: "forbidden" };
          }
          db = createClient(root, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

          if (user.email?.toLowerCase() === "dehghani.pmp@gmail.com") {
            return { ok: true, identityKind: "owner_only", subjectId: user.id, queueAuthorityVerified: true };
          }

          // Query actual existing Access Manager tables: platform_employee_permissions & command_center_employee_grants
          const [permRes, grantRes] = await Promise.all([
            (db as any)
              .from("platform_employee_permissions")
              .select("permission")
              .eq("user_id", user.id)
              .in("permission", ["role_4_runtime_acceptance", "module_queue:read"])
              .limit(1),
            (db as any)
              .from("command_center_employee_grants")
              .select("scope,resource,level")
              .eq("user_id", user.id)
              .eq("scope", "modules")
              .eq("resource", "gpt10_module_queue")
              .in("level", ["read", "write"])
              .limit(1),
          ]);

          const hasPerm = Array.isArray(permRes?.data) && permRes.data.length > 0;
          const hasGrant = Array.isArray(grantRes?.data) && grantRes.data.length > 0;
          if (hasPerm || hasGrant) {
            return { ok: true, identityKind: "scoped_role4", subjectId: user.id, queueAuthorityVerified: true };
          }
          return { ok: false, status: 403, error: "forbidden" };
        } catch {
          return { ok: false, status: 401, error: "authentication_required" };
        }
      },
      readQueueAggregate: async () => {
        if (!db) return { count: null, latestApprovedAt: null, latestRevision: null, error: "backend_not_configured" };
        const { data, error } = await (db as any).rpc("linkoteq_module_queue_aggregate");
        const row = Array.isArray(data) ? data[0] : data;
        if (error || !row || typeof row.queue_count !== "number") {
          return { count: null, latestApprovedAt: null, latestRevision: null, error: "module_queue_aggregate_unavailable" };
        }
        return {
          count: row.queue_count,
          latestApprovedAt: typeof row.latest_approved_at === "string" ? row.latest_approved_at : null,
          latestRevision: typeof row.latest_revision === "number" ? row.latest_revision : null,
          error: null,
        };
      },
      readCatalogSync: async () => {
        const canonicalRevision = computeCanonicalCatalogDigest();
        if (!db) {
          return { canonicalRevision, deployedRevision: null, businessAgentRevision: null, error: "backend_not_configured" };
        }
        const { data, error } = await (db as any)
          .from("catalog_sync_observations")
          .select("deployed_revision,business_agent_revision")
          .order("observed_at", { ascending: false })
          .limit(1);
        const row = Array.isArray(data) ? data[0] : null;
        if (error || !row) {
          return { canonicalRevision, deployedRevision: null, businessAgentRevision: null, error: "catalog_sync_unverified" };
        }
        return {
          canonicalRevision,
          deployedRevision: typeof row.deployed_revision === "string" ? row.deployed_revision : null,
          businessAgentRevision: typeof row.business_agent_revision === "string" ? row.business_agent_revision : null,
          error: null,
        };
      },
      readPgNetEvidence: async () => {
        if (!db) return { requestId: null, responseStatus: null, destinationRoute: null, executorId: null, observedAt: null, error: "backend_not_configured" };
        const { data, error } = await (db as any).rpc("linkoteq_latest_pg_net_health", { p_max_age_minutes: 1440 });
        const row = Array.isArray(data) ? data[0] : data;
        if (error || !row || typeof row.request_id !== "number" || typeof row.status_code !== "number") {
          return { requestId: null, responseStatus: null, destinationRoute: null, executorId: null, observedAt: null, error: "pg_net_evidence_unavailable" };
        }
        return {
          requestId: row.request_id,
          responseStatus: row.status_code,
          destinationRoute: typeof row.destination_route === "string" ? row.destination_route : null,
          executorId: typeof row.executor_id === "string" ? row.executor_id : null,
          observedAt: typeof row.observed_at === "string" ? row.observed_at : null,
          error: null,
        };
      },
    },
    privateHeaders
  );

  return route(request);
}
