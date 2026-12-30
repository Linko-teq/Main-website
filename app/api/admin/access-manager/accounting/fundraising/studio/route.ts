import {
  accountingHeaders as headers,
  requireAccountingOwner,
} from "@/lib/command-center/accounting/server";
import { commandCenterError } from "@/lib/command-center/server";
import { validDraft } from "@/lib/command-center/accounting/investor-kit";
export const dynamic = "force-dynamic";
const send = (v: unknown, status = 200) =>
  Response.json(v, { status, headers });
const table = "fundraising_studio_versions";
async function handle(req: Request, save: boolean) {
  try {
    const { user, db } = await requireAccountingOwner(
      req.headers.get("authorization"),
    );
    const own = () =>
      db
        .from(table)
        .select("revision,saved_at,payload")
        .eq("owner_id", user.id);
    if (save) {
      if (!req.headers.get("content-type")?.startsWith("application/json"))
        return send({ error: "format" }, 415);
      const raw = await req.text();
      if (raw.length > 190000) return send({ error: "size" }, 413);
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        return send({ error: "format" }, 400);
      }
      if (
        !Number.isSafeInteger(body?.base) ||
        body.base < 0 ||
        body.base >= 2147483647 ||
        !validDraft(body.payload)
      )
        return send({ error: "invalid" }, 400);
      const head = await db
        .from(table)
        .select("revision")
        .eq("owner_id", user.id)
        .order("revision", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (head.error) return send({ error: "storage" }, 503);
      if ((head.data?.revision ?? 0) !== body.base)
        return send({ error: "conflict" }, 409);
      const saved = await db
        .from(table)
        .insert({
          owner_id: user.id,
          revision: body.base + 1,
          payload: body.payload,
        })
        .select("revision,saved_at")
        .single();
      if (saved.error)
        return send(
          { error: "storage" },
          saved.error.code === "23505" ? 409 : 503,
        );
      return send(saved.data, 201);
    }
    const requested = new URL(req.url).searchParams.get("revision");
    if (requested && !/^[1-9]\d{0,8}$/.test(requested))
      return send({ error: "revision" }, 400);
    const [item, history, reviews] = await Promise.all([
      requested
        ? own().eq("revision", Number(requested)).maybeSingle()
        : own().order("revision", { ascending: false }).limit(1).maybeSingle(),
      db
        .from(table)
        .select("revision,saved_at")
        .eq("owner_id", user.id)
        .order("revision", { ascending: false })
        .limit(30),
      db
        .from("fundraising_weekly_reviews")
        .select("week,reviewed_at,open_count,overdue_count")
        .eq("owner_id", user.id)
        .order("week", { ascending: false })
        .limit(12),
    ]);
    if (item.error || history.error || reviews.error)
      return send({ error: "storage" }, 503);
    if (requested && !item.data) return send({ error: "missing" }, 404);
    return send({
      item: item.data,
      history: history.data,
      reviews: reviews.data,
    });
  } catch (e) {
    const err = commandCenterError(e);
    return send({ error: err.error }, err.status);
  }
}
export function GET(req: Request) {
  return handle(req, false);
}
export function POST(req: Request) {
  return handle(req, true);
}
