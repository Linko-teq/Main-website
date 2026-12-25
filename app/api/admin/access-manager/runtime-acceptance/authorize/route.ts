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
  if (error || !row) {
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
      revoked_roles: Array.isArray(row.revoked_roles) ? row.revoked_roles : [],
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
    const { user } = await requireCommandCenterOwner(request.headers.get("authorization"));
    if (user.email?.toLowerCase() !== OWNER_EMAIL) {
      return Response.json({ error: "forbidden" }, { status: 403, headers: privateHeaders });
    }
    const root = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!root || !serviceKey) {
      return Response.json({ error: "backend_not_configured" }, { status: 503, headers: privateHeaders });
    }
    const body = await request.json();
    const action = body?.action;
    const db = createClient(root, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

    if (action === "authorize_all") {
      const digest = typeof body?.consolidated_policy_digest === "string" ? body.consolidated_policy_digest.trim() : "";
      if (!/^[0-9a-f]{64}$/.test(digest)) {
        return Response.json({ error: "invalid_consolidated_policy_digest" }, { status: 400, headers: privateHeaders });
      }
      const { error } = await (db as any).from("owner_runtime_authorizations").insert({
        status: "AUTHORIZED",
        authorized_by: OWNER_EMAIL,
        consolidated_policy_digest: digest,
        revoked_roles: [],
      });
      if (error) return Response.json({ error: "persist_failed" }, { status: 502, headers: privateHeaders });
      return Response.json({ ok: true, status: "AUTHORIZED", consolidated_policy_digest: digest, revoked_roles: [] }, { status: 200, headers: privateHeaders });
    }

    if (action === "revoke") {
      const role = Number(body?.role);
      if (![1, 2, 3, 4, 5, 6].includes(role)) {
        return Response.json({ error: "invalid_role" }, { status: 400, headers: privateHeaders });
      }
      const { data: latest } = await (db as any)
        .from("owner_runtime_authorizations")
        .select("consolidated_policy_digest,revoked_roles")
        .order("updated_at", { ascending: false })
        .limit(1);
      const prev = Array.isArray(latest) && latest[0] ? latest[0] : { consolidated_policy_digest: "", revoked_roles: [] };
      const nextRevoked = Array.from(new Set([...(Array.isArray(prev.revoked_roles) ? prev.revoked_roles : []), role])).sort();
      const { error } = await (db as any).from("owner_runtime_authorizations").insert({
        status: "AUTHORIZED",
        authorized_by: OWNER_EMAIL,
        consolidated_policy_digest: prev.consolidated_policy_digest,
        revoked_roles: nextRevoked,
      });
      if (error) return Response.json({ error: "persist_failed" }, { status: 502, headers: privateHeaders });
      return Response.json({ ok: true, revoked_roles: nextRevoked }, { status: 200, headers: privateHeaders });
    }

    return Response.json({ error: "invalid_action" }, { status: 400, headers: privateHeaders });
  } catch (e) {
    const err = commandCenterError(e);
    return Response.json({ error: err.error }, { status: err.status, headers: privateHeaders });
  }
}
