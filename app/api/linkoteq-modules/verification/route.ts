import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/structural-labeling/server";
import {
  buildInternalVerificationPayload,
  isValidModuleSlugParam,
  resolveInternalModuleViewer,
} from "@/lib/linkoteq-modules/internal-access";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store",
  Vary: "Authorization",
};

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  if (!isValidModuleSlugParam(slug)) {
    return NextResponse.json({ error: "Invalid module slug." }, { status: 400, headers });
  }

  let auth;
  try {
    auth = await requireAuthenticatedUser(request.headers.get("authorization"));
  } catch (err) {
    const message = err instanceof Error ? err.message : "authentication_required";
    const status = message === "forbidden" ? 403 : 401;
    return NextResponse.json({ error: "Employee or owner access required." }, { status, headers });
  }

  const { supabase, user } = auth;

  const [ownerResult, permissionsResult, grantsResult, profileResult] = await Promise.allSettled([
    supabase.rpc("platform_access_is_owner"),
    supabase.rpc("platform_my_permissions"),
    supabase.rpc("command_center_my_grants"),
    supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
  ]);

  const isOwnerRpc =
    ownerResult.status === "fulfilled" && !ownerResult.value.error && ownerResult.value.data === true;

  const platformPermissions =
    permissionsResult.status === "fulfilled" && !permissionsResult.value.error
      ? permissionsResult.value.data
      : null;

  const commandCenterGrants =
    grantsResult.status === "fulfilled" && !grantsResult.value.error
      ? grantsResult.value.data
      : null;

  const profileRole =
    profileResult.status === "fulfilled" &&
    !profileResult.value.error &&
    profileResult.value.data &&
    typeof (profileResult.value.data as { role?: unknown }).role === "string"
      ? (profileResult.value.data as { role: string }).role
      : null;

  const role = resolveInternalModuleViewer({
    email: user.email,
    emailConfirmedAt: user.email_confirmed_at,
    appMetadata: (user.app_metadata as Record<string, unknown> | null) ?? null,
    isOwnerRpc,
    platformPermissions,
    commandCenterGrants,
    profileRole,
  });

  if (!role) {
    return NextResponse.json({ error: "Employee or owner access required." }, { status: 403, headers });
  }

  const payload = buildInternalVerificationPayload(
    slug,
    role,
    process.env.VERCEL_GIT_COMMIT_SHA ?? null,
  );

  if (!payload) {
    return NextResponse.json({ error: "Module verification record not found." }, { status: 404, headers });
  }

  return NextResponse.json(payload, { status: 200, headers });
}
