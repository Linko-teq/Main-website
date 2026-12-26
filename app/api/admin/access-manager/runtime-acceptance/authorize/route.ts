import { createClient } from "@supabase/supabase-js";
import { requireCommandCenterOwner, commandCenterError } from "@/lib/command-center/server";
import { privateHeaders } from "@/lib/seo/server";

export const dynamic = "force-dynamic";

const OWNER_EMAIL = "dehghani.pmp@gmail.com";

export async function GET() {
  const root = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!root || !serviceKey) {
    return Response.json({ status: "UNAVAILABLE", error: "backend_not_configured" }, { status: 503, headers: privateHeaders });
  }
  const db = createClient(root, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await (db as any)
    .from("owner_runtime_authorizations")
    .select("status,authorized_by,consolidated_policy_digest,revoked_roles,updated_at")
    .order("updated_at", { ascending: false })
    .limit(1);
  const row = Array.isArray(data) ? data[0] : null;
  if (error) return Response.json({ status: "UNAVAILABLE", error: "authorization_read_failed" }, { status: 503, headers: privateHeaders });
  if (!row) {
    return Response.json(
      { auth_mechanism: "command_center_owner_session", status: "NOT_AUTHORIZED", revoked_roles: [1, 2, 3, 4, 5, 6] },
      { status: 200, headers: privateHeaders }
    );
  }
  return Response.json(
    {
      auth_mechanism: "command_center_owner_session",
      status: row.status,
      authorized_by: row.authorized_by,
      consolidated_policy_digest: row.consolidated_policy_digest,
      revoked_roles: Array.isArray(row.revoked_roles) ? row.revoked_roles : [1, 2, 3, 4, 5, 6],
      updated_at: row.updated_at,
    },
    { status: 200, headers: privateHeaders }
  );
}

/**
 * Mobile-friendly single-tap owner authorization & individual role revocation.
 * Strictly requires interactive Command Center owner session (dehghani.pmp@gmail.com) —
 * completely independent of agent PATs and service_role runner credentials.
 */
export async function POST(request: Request) {
  try {
    // Strictly uses the owner's authenticated Supabase client (RLS enforces owner JWT; service_role cannot write).
    const { supabase, user } = await requireCommandCenterOwner(request.headers.get("authorization"));
    if (user.email?.toLowerCase() !== OWNER_EMAIL) {
      return Response.json({ error: "forbidden" }, { status: 403, headers: privateHeaders });
    }
    const body = await request.json();
    const action = body?.action;

    if (action === "authorize_all") {
      const digest = typeof body?.consolidated_policy_digest === "string" ? body.consolidated_policy_digest.trim() : "";
      if (!/^[0-9a-f]{64}$/.test(digest)) {
        return Response.json({ error: "invalid_consolidated_policy_digest" }, { status: 400, headers: privateHeaders });
      }
      const { error } = await (supabase as any).from("owner_runtime_authorizations").upsert(
        {
          id: 1,
          status: "AUTHORIZED",
          authorized_by: OWNER_EMAIL,
          consolidated_policy_digest: digest,
          revoked_roles: [],
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
      if (error) return Response.json({ error: "persist_failed" }, { status: 502, headers: privateHeaders });
      return Response.json({ ok: true, status: "AUTHORIZED", consolidated_policy_digest: digest, revoked_roles: [] }, { status: 200, headers: privateHeaders });
    }

    if (action === "revoke") {
      const role = body?.role;
      if (![1, 2, 3, 4, 5, 6].includes(role)) {
        return Response.json({ error: "invalid_role" }, { status: 400, headers: privateHeaders });
      }
      const { data: revoked, error } = await (supabase as any).rpc("linkoteq_owner_revoke_role", { p_role: role });
      if (error || !Array.isArray(revoked) || !revoked.includes(role)) return Response.json({ error: "revocation_not_verified" }, { status: 502, headers: privateHeaders });
      return Response.json({ ok: true, revoked_roles: revoked }, { status: 200, headers: privateHeaders });
    }

    return Response.json({ error: "invalid_action" }, { status: 400, headers: privateHeaders });
  } catch (e) {
    const err = commandCenterError(e);
    return Response.json({ error: err.error }, { status: err.status, headers: privateHeaders });
  }
}
