import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { privateHeaders } from "@/lib/seo/server";
import { requireAuthenticatedUser } from "@/lib/structural-labeling/server";
import { createRuntimeAcceptanceRoute } from "@/lib/command-center/runtime-acceptance";

export const dynamic = "force-dynamic";

function computeCanonicalCatalogDigest(): string {
  const catalogPath = path.resolve(process.cwd(), "lib/linkoteq-modules/catalog.ts");
  const raw = fs.readFileSync(catalogPath, "utf8");
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
}

export async function GET(request: Request) {
  const root = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  let db: ReturnType<typeof createClient> | null = null;

  const role5Health = new URL(request.url).searchParams.get("role") === "5" && !request.headers.has("authorization");
  const route = createRuntimeAcceptanceRoute(
    {
      authenticate: async () => {
        if (!root || !serviceKey) {
          return { ok: false, status: 403, error: "backend_not_configured" };
        }
        if (role5Health) {
          db = createClient(root, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
          return { ok: true, identityKind: "marketing_runner", subjectId: "server_health_projection" };
        }
        const authorization = request.headers.get("authorization") || "";
        if (!authorization.startsWith("Bearer ")) {
          return { ok: false, status: 401, error: "authentication_required" };
        }
        const token = authorization.slice(7);

        // 1. Mandatory fail-closed marketing runner verification (never accepts arbitrary service_role JWTs).
        try {
          const claims = JSON.parse(Buffer.from(token.split(".")[1] || "", "base64url").toString());
          if (claims.role === "service_role") {
            const expectedRunnerJwt = process.env.MARKETING_PUBLISHER_SERVICE_JWT;
            if (!expectedRunnerJwt) {
              return { ok: false, status: 403, error: "marketing_runner_not_configured" };
            }
            const a = Buffer.from(token, "utf8");
            const b = Buffer.from(expectedRunnerJwt, "utf8");
            if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
              return { ok: false, status: 403, error: "unauthorized_service_jwt" };
            }
            const check = await fetch(`${root}/rest/v1/seo_weekly_reports?select=period_start&limit=0`, {
              method: "HEAD",
              headers: { apikey: serviceKey, Authorization: authorization },
              cache: "no-store",
              signal: AbortSignal.timeout(10000),
            });
            if (check.ok) {
              db = createClient(root, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
              return { ok: true, identityKind: "marketing_runner", subjectId: "marketing_pg_net_runner" };
            }
            return { ok: false, status: 403, error: "unauthorized_service_jwt" };
          }
        } catch {
          // Fall through to Supabase user authentication
        }

        // 2. Verify authenticated Supabase user against real Access Manager tables (integer level = 1 for operations scope)
        try {
          const { user } = await requireAuthenticatedUser(authorization);
          if (!user.email_confirmed_at) {
            return { ok: false, status: 403, error: "forbidden" };
          }
          db = createClient(root, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

          if (user.email?.toLowerCase() === "dehghani.pmp@gmail.com") {
            return { ok: true, identityKind: "owner_only", subjectId: user.id };
          }

          const [permRes, grantRes] = await Promise.all([
            (db as any)
              .from("platform_employee_permissions")
              .select("permission")
              .eq("user_id", user.id)
              .eq("permission", "role_4_runtime_acceptance")
              .limit(1),
            (db as any)
              .from("command_center_employee_grants")
              .select("scope,resource,level")
              .eq("user_id", user.id)
              .eq("scope", "operations")
              .eq("resource", "Module Queue")
              .eq("level", 1)
              .limit(1),
          ]);

          const hasPerm = Array.isArray(permRes?.data) && permRes.data.length > 0;
          const hasGrant = Array.isArray(grantRes?.data) && grantRes.data.length > 0;
          if (hasPerm || hasGrant) {
            return { ok: true, identityKind: "scoped_role4", subjectId: user.id };
          }
          return { ok: false, status: 403, error: "forbidden" };
        } catch {
          return { ok: false, status: 401, error: "authentication_required" };
        }
      },
      readRole4QueueAggregate: async () => {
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
      readRole5QueueSnapshot: async () => {
        if (!db) return { count: null, latestApprovedAt: null, latestRevision: null, error: "backend_not_configured" };
        const { data, error } = await (db as any)
          .from("module_queue_freshness_snapshots")
          .select("queue_count,latest_approved_at,latest_revision,observed_at")
          .order("observed_at", { ascending: false })
          .limit(1);
        const row = Array.isArray(data) ? data[0] : null;
        if (error || !row || typeof row.queue_count !== "number") {
          return { count: null, latestApprovedAt: null, latestRevision: null, observedAt: null, error: "queue_freshness_snapshot_unavailable" };
        }
        return {
          count: row.queue_count,
          latestApprovedAt: typeof row.latest_approved_at === "string" ? row.latest_approved_at : null,
          latestRevision: typeof row.latest_revision === "number" ? row.latest_revision : null,
          observedAt: typeof row.observed_at === "string" ? row.observed_at : null,
          error: null,
        };
      },
      readCatalogSync: async () => {
        const canonicalRevision = computeCanonicalCatalogDigest();
        if (!db) {
          return { canonicalRevision, deployedRevision: null, businessAgentRevision: null, observedAt: null, error: "backend_not_configured" };
        }
        const { data, error } = await (db as any)
          .from("catalog_sync_observations")
          .select("deployed_revision,business_agent_revision,observed_at")
          .order("observed_at", { ascending: false })
          .limit(1);
        const row = Array.isArray(data) ? data[0] : null;
        if (error || !row) {
          return { canonicalRevision, deployedRevision: null, businessAgentRevision: null, observedAt: null, error: "catalog_sync_unverified" };
        }
        return {
          canonicalRevision,
          deployedRevision: typeof row.deployed_revision === "string" ? row.deployed_revision : null,
          businessAgentRevision: typeof row.business_agent_revision === "string" ? row.business_agent_revision : null,
          observedAt: typeof row.observed_at === "string" ? row.observed_at : null,
          error: null,
        };
      },
      readPgNetEvidence: async () => {
        if (!db) return { requestId: null, responseStatus: null, destinationUrl: null, executorId: null, observedAt: null, error: "backend_not_configured" };
        const { data, error } = await (db as any).rpc("linkoteq_latest_pg_net_health", { p_max_age_minutes: 1440 });
        const row = Array.isArray(data) ? data[0] : data;
        if (error || !row || typeof row.request_id !== "number" || typeof row.status_code !== "number") {
          return { requestId: null, responseStatus: null, destinationUrl: null, executorId: null, observedAt: null, error: "pg_net_evidence_unavailable" };
        }
        return {
          requestId: row.request_id,
          responseStatus: row.status_code,
          destinationUrl: typeof row.destination_url === "string" ? row.destination_url : null,
          executorId: typeof row.executor_id === "string" ? row.executor_id : null,
          observedAt: typeof row.observed_at === "string" ? row.observed_at : null,
          error: null,
        };
      },
    },
    privateHeaders
  );

  const response = await route(request);
  if (!role5Health) return response;
  const body = await response.json();
  const verified = response.status === 200 && body.role === 5 && body.healthy === true && body.catalog_synchronized === true;
  return Response.json({ role: 5, healthy: verified, catalog_synchronized: verified, server_evidence_verified: verified }, { status: verified ? 200 : 503, headers: privateHeaders });
}
