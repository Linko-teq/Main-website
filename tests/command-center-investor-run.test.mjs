import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import {
  prepare,
  researchItems,
} from "../lib/command-center/accounting/run-investor.ts";
import { validDraft } from "../lib/command-center/accounting/investor-kit.ts";
import {
  signed,
  verify,
} from "../lib/command-center/accounting/investor-transport.ts";
import {
  responder,
  parseResponse,
  bootstrap,
} from "../ops/antigravity/platform/role5/gpt11/bridge.mjs";
const db = {
  today: "2026-12-30",
  week: "2026-12-28",
  report: {
    start: "2026-12-16",
    end: "2026-12-22",
    values: [{ key: "sessions", current: 201, previous: 217 }],
  },
  leads: [
    { firm: "Building Ventures", due: "2026-12-22", stage: "meeting" },
    { firm: "Other", due: "2026-12-22", stage: "closed" },
  ],
};
const inputs = {
  cash: "100000",
  accounts: "10",
  price: "100",
  opex: "5000",
  adds: "2",
  margin: "80",
  churn: "0",
  raise: "500000",
};
const example = {
  name: "Example firm",
  url: "https://example.org/public",
  program: false,
  reason: "Example source",
};
test("dashboard to slides, 60 months, pricing and prioritized actions", () => {
  const r = prepare(inputs, db, false);
  assert.equal(r.sections.length, 10);
  assert.ok(validDraft({ ...inputs, ...r.draft }));
  assert.equal(r.model.months.length, 60);
  assert.equal(r.model.equity[2].pre, 2000000);
  assert.match(r.summary, /1 \/ 1/);
  assert.match(r.analytics, /-7.4%/);
  assert.equal(
    Object.keys(r.draft).filter((k) => /^slide\d+$/.test(k)).length,
    12,
  );
  assert.ok(!r.items.some((x) => x.name === "Building Ventures"));
  assert.ok(!r.draft.output4.includes("201"));
});
test("JSON re-run preserves owner changes and refreshes generated evidence", () => {
  const first = prepare({}, db, true);
  const next = prepare(
    { ...first.draft, slide0: "مالک" },
    { ...db, report: null },
    true,
  );
  assert.equal(next.draft.slide0, undefined);
  assert.ok(!next.draft.slide5proof.includes("201"));
  assert.ok(!next.model);
  assert.ok(!next.draft.output6.includes("NaN"));
});
test("stale and missing data are not zero", () => {
  const r = prepare(
    {},
    { ...db, report: { ...db.report, stale: true }, leads: null },
    false,
  );
  assert.ok(!r.analytics.includes("201"));
  assert.match(r.summary, /Open \/ overdue — \/ —/);
  assert.equal(r.model, null);
});
test("links are untrusted and deduplicated", () => {
  assert.deepEqual(
    researchItems([
      example,
      example,
      {},
      null,
      ...[
        "http://x.org",
        "javascript:void(0)",
        "https://user@host.net",
        "https://localhost/",
      ].map((url) => ({ ...example, name: url, url })),
    ]),
    [example],
  );
});
test("Platform research paired reply and duplicate protection", async () => {
  const key = randomBytes(32).toString("hex"),
    m = { id: randomUUID(), issued: Date.now() },
    out = [];
  const run = responder(key, async () => ({
    items: [example],
    revision: "a".repeat(40),
  }));
  const send = (p) => out.push(verify(key, "response", p));
  const req = signed(key, "request", m);
  await run({}, send);
  await run(signed(key, "response", m), send);
  await run(signed(key, "request", { ...m, issued: m.issued - 60000 }), send);
  await run(req, send);
  await run(req, send);
  assert.deepEqual(
    out.map((x) => x.state),
    ["running", "ready"],
  );
  assert.equal(out[1].id, m.id);
  assert.deepEqual(out[1].items, [example]);
});
test("no false success after CLI refusal or missing role", async () => {
  assert.throws(() => parseResponse('{"status":"ERROR"}'));
  assert.deepEqual(
    parseResponse(
      JSON.stringify({
        status: "SUCCESS",
        response: JSON.stringify([example]),
      }),
    ),
    [example],
  );
  await assert.rejects(
    bootstrap(async (p) => ({
      sha: "a".repeat(40),
      content: Buffer.from("missing role").toString("base64"),
      encoding: "base64",
    })),
    /registry/,
  );
});
