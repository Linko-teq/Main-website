import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import {
  accountingHeaders as headers,
  requireAccountingOwner,
} from "@/lib/command-center/accounting/server";
import { commandCenterError } from "@/lib/command-center/server";
import {
  signed,
  verify,
  topic,
} from "@/lib/command-center/accounting/investor-transport";
import { researchItems } from "@/lib/command-center/accounting/run-investor";
export const dynamic = "force-dynamic";
export const maxDuration = 120;
const send = (data: unknown, status = 200) =>
  Response.json(data, { status, headers });
export async function POST(req: Request) {
  try {
    await requireAccountingOwner(req.headers.get("authorization"));
    if (req.headers.get("x-linkoteq-action") !== "public-discovery")
      return send({ state: "invalid" }, 400);
    const key = process.env.GPT11_DISCOVERY_SECRET;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (
      !key ||
      !/^[a-f0-9]{64}$/.test(key) ||
      !anon ||
      process.env.VERCEL_ENV !== "production"
    )
      return send({ state: "not_configured" });
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, anon, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const channel = client.channel(topic, {
      config: { broadcast: { ack: true } },
    });
    const id = randomUUID(),
      issued = Date.now();
    try {
      const result = await new Promise<Response>((resolve) => {
        let done = false,
          sent = false,
          timer = setTimeout(() => finish(send({ state: "offline" })), 11000);
        function finish(r: Response) {
          if (done) return;
          done = true;
          clearTimeout(timer);
          resolve(r);
        }
        req.signal.addEventListener(
          "abort",
          () => finish(send({ state: "cancelled" })),
          { once: true },
        );
        channel
          .on("broadcast", { event: "result" }, ({ payload }) => {
            const m = verify(key, "response", payload);
            if (done || !m || m.id !== id) return;
            if (m.state === "running") {
              clearTimeout(timer);
              timer = setTimeout(
                () => finish(send({ state: "timeout" })),
                Math.max(1, issued + 101000 - Date.now()),
              );
              return;
            }
            const items = researchItems(m.items);
            if (
              m.state === "ready" &&
              items.length &&
              typeof m.revision === "string" &&
              /^[a-f0-9]{40}$/.test(m.revision)
            )
              finish(send({ state: "ready", items, revision: m.revision, id }));
            else
              finish(send({ state: m.state === "busy" ? "busy" : "blocked" }));
          })
          .subscribe(async (state) => {
            if (sent || done || state !== "SUBSCRIBED") return;
            sent = true;
            try {
              await channel.send({
                type: "broadcast",
                event: "discover",
                payload: signed(key, "request", { id, issued }),
              });
            } catch {
              finish(send({ state: "offline" }));
            }
          });
      });
      return result;
    } finally {
      await client.removeChannel(channel);
      client.realtime.disconnect();
    }
  } catch (e) {
    const err = commandCenterError(e);
    return send({ state: "unavailable" }, err.status);
  }
}
