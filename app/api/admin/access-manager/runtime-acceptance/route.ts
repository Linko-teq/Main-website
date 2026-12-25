import { seoContext, seoError, privateHeaders } from "@/lib/seo/server";
import { createRuntimeAcceptanceRoute } from "@/lib/command-center/runtime-acceptance";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  let db: any = null;

  const route = createRuntimeAcceptanceRoute(
    {
      authenticate: async (roleParam) => {
        try {
          const allowMarketingRunner = roleParam === "5";
          const ctx = await seoContext(request, allowMarketingRunner);
          db = ctx.db;
          return {
            ok: true,
            identityKind: allowMarketingRunner ? "marketing_runner" : "owner_only",
          };
        } catch (e) {
          const err = seoError(e);
          return {
            ok: false,
            status: err.status === 401 ? 401 : 403,
            error: err.status === 401 ? "authentication_required" : "forbidden",
          };
        }
      },
      readModuleQueue: async () => {
        const { data, count, error } = await db
          .from("gpt10_module_queue")
          .select("approved_at,revision", { count: "exact" })
          .order("approved_at", { ascending: false })
          .limit(1);
        if (error || typeof count !== "number") {
          return { count: null, latestApprovedAt: null, latestRevision: null, error: "module_queue_unavailable" };
        }
        const row = Array.isArray(data) && data.length > 0 ? data[0] : null;
        return {
          count,
          latestApprovedAt: row?.approved_at ?? null,
          latestRevision: typeof row?.revision === "number" ? row.revision : null,
          error: null,
        };
      },
      readCatalogSync: async () => {
        // Requires explicit canonical, deployed, and Business Agent catalog revisions; never substitutes VERCEL_GIT_COMMIT_SHA.
        const canonicalRevision = process.env.LINKOTEQ_CANONICAL_CATALOG_REVISION || null;
        const deployedRevision = process.env.LINKOTEQ_DEPLOYED_CATALOG_REVISION || null;
        const businessAgentRevision = process.env.LINKOTEQ_BUSINESS_AGENT_CATALOG_REVISION || null;
        return {
          canonicalRevision,
          deployedRevision,
          businessAgentRevision,
          error: null,
        };
      },
      readPgNetEvidence: async () => {
        const { data, error } = await db.rpc("linkoteq_latest_pg_net_health");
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
