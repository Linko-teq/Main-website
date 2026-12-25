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
      // Derive identity strictly from verified authentication, NEVER from ?role=.
      authenticate: async () => {
        if (!root || !serviceKey) {
          return { ok: false, status: 403, error: "backend_not_configured" };
        }
        const authorization = request.headers.get("authorization") || "";
        if (!authorization.startsWith("Bearer ")) {
          return { ok: false, status: 401, error: "authentication_required" };
        }
        const token = authorization.slice(7);

        // 1. Check if token is the verified server-side marketing runner JWT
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
              return { ok: true, identityKind: "marketing_runner", subjectId: "pg_net_marketing_runner" };
            }
          }
        } catch {
          // Fall through to standard Supabase user authentication
        }

        // 2. Verify authenticated Supabase user via existing Access Manager
        try {
          const { supabase, user } = await requireAuthenticatedUser(authorization);
          if (!user.email_confirmed_at) {
            return { ok: false, status: 403, error: "forbidden" };
          }
          db = createClient(root, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

          if (user.email?.toLowerCase() === "dehghani.pmp@gmail.com") {
            return { ok: true, identityKind: "owner_only", subjectId: user.id };
          }

          // Check Access Manager for explicit Role 4 runtime acceptance permission
          const { data: grant } = await supabase
            .from("user_permissions")
            .select("permission")
            .eq("user_id", user.id)
            .in("permission", ["role_4_runtime_acceptance", "module_queue:read"])
            .limit(1);

          if (Array.isArray(grant) && grant.length > 0) {
            return { ok: true, identityKind: "scoped_role4", subjectId: user.id };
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
        // Deployed catalog and Business Agent revisions are read from live catalog metadata (no manual env vars).
        if (!db) {
          return { canonicalRevision, deployedRevision: null, businessAgentRevision: null, error: "backend_not_configured" };
        }
        const { data, error } = await (db as any)
          .from("catalog_sync_state")
          .select("deployed_revision,business_agent_revision")
          .order("updated_at", { ascending: false })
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
        if (!db) return { requestId: null, responseStatus: null, observedAt: null, error: "backend_not_configured" };
        const { data, error } = await (db as any).rpc("linkoteq_latest_pg_net_health", { p_max_age_minutes: 1440 });
        const row = Array.isArray(data) ? data[0] : data;
        if (error || !row || typeof row.request_id !== "number" || typeof row.status_code !== "number") {
          return { requestId: null, responseStatus: null, observedAt: null, error: "pg_net_evidence_unavailable" };
        }
        return {
          requestId: row.request_id,
          responseStatus: row.status_code,
          observedAt: typeof row.observed_at === "string" ? row.observed_at : null,
          error: null,
        };
      },
    },
    privateHeaders
  );

  return route(request);
}
