import { NextRequest, NextResponse } from "next/server";
import { seoContext, seoError, privateHeaders } from "@/lib/seo/server";
import { handleRuntimeAcceptance } from "@/lib/command-center/runtime-acceptance";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const roleParam = new URL(request.url).searchParams.get("role");
  let db: any = null;

  const result = await handleRuntimeAcceptance(roleParam, {
    authenticate: async () => {
      try {
        // Strict role boundary: Role 4 must NEVER accept the marketing-only runner JWT (runner=false).
        // Only Role 5 may use the existing verified marketing runner path (runner=true).
        const allowMarketingRunner = roleParam === "5";
        const ctx = await seoContext(request, allowMarketingRunner);
        db = ctx.db;
        return { ok: true };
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
      if (error) {
        return { count: 0, latestApprovedAt: null, latestRevision: null, error: "module_queue_unavailable" };
      }
      const row = Array.isArray(data) && data.length > 0 ? data[0] : null;
      return {
        count: typeof count === "number" ? count : (data?.length ?? 0),
        latestApprovedAt: row?.approved_at ?? null,
        latestRevision: typeof row?.revision === "number" ? row.revision : null,
        error: null,
      };
    },
    readCatalogRevision: async () => {
      const rev = process.env.VERCEL_GIT_COMMIT_SHA || process.env.NEXT_PUBLIC_CATALOG_REVISION || null;
      return { revision: rev, error: rev ? null : "catalog_revision_unverified" };
    },
    checkMarketingRunnerHealth: async () => {
      const { error } = await db
        .from("seo_weekly_reports")
        .select("generated_at")
        .order("generated_at", { ascending: false })
        .limit(1);
      if (error) {
        return { healthy: false, error: "command_center_runner_unavailable" };
      }
      return { healthy: true, error: null };
    },
  });

  return NextResponse.json(result.body, { status: result.status, headers: privateHeaders });
}
