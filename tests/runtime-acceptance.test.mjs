import test from "node:test";
import assert from "node:assert/strict";
import { createRuntimeAcceptanceRoute } from "../lib/command-center/runtime-acceptance.ts";

const fixedNow = () => new Date("2026-12-25T04:20:00.000Z");
const headers = { "Cache-Control": "private, no-store", Vary: "Authorization" };

const baseDeps = {
  authenticate: async () => ({ ok: true, identityKind: "scoped_role4", subjectId: "role4-svc-1" }),
  readQueueAggregate: async () => ({ count: 0, latestApprovedAt: null, latestRevision: null, error: null }),
  readCatalogSync: async () => ({
    canonicalRevision: "a1b2c3d4e5f60708",
    deployedRevision: "a1b2c3d4e5f60708",
    businessAgentRevision: "a1b2c3d4e5f60708",
    error: null,
  }),
  readPgNetEvidence: async () => ({
    requestId: 141001,
    responseStatus: 200,
    observedAt: "2026-12-25T04:19:30.000Z",
    error: null,
  }),
  now: fixedNow,
};

test("route integration: missing/expired identity returns 401 with private headers", async () => {
  const GET = createRuntimeAcceptanceRoute(
    { ...baseDeps, authenticate: async () => ({ ok: false, status: 401, error: "authentication_required" }) },
    headers
  );
  const res = await GET(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"));
  assert.equal(res.status, 401);
  assert.equal(res.headers.get("cache-control"), "private, no-store");
});

test("route integration: identity derived from auth rejects cross-role access (marketing->4, role4->5, any->6)", async () => {
  const GETMarketing = createRuntimeAcceptanceRoute(
    { ...baseDeps, authenticate: async () => ({ ok: true, identityKind: "marketing_runner", subjectId: "pg_net" }) },
    headers
  );
  assert.equal((await GETMarketing(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"))).status, 403);

  const GETRole4 = createRuntimeAcceptanceRoute(baseDeps, headers);
  assert.equal((await GETRole4(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=5"))).status, 403);
  assert.equal((await GETRole4(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=6"))).status, 403);
});

test("route integration: Role 4 with scoped Access Manager identity returns 200 and scoped_identity_verified=true", async () => {
  const GET = createRuntimeAcceptanceRoute(baseDeps, headers);
  const res = await GET(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.scoped_identity_verified, true);
  assert.equal(body.catalog_synchronized, true);
  assert.equal(body.queue_count, 0);
});

test("route integration: stale or failed pg_net response fails closed (502, healthy=false)", async () => {
  const GETStale = createRuntimeAcceptanceRoute(
    {
      ...baseDeps,
      authenticate: async () => ({ ok: true, identityKind: "marketing_runner", subjectId: "pg_net" }),
      readPgNetEvidence: async () => ({
        requestId: 140513,
        responseStatus: 200,
        observedAt: "2026-12-20T00:00:00.000Z", // > 24h stale
        error: null,
      }),
    },
    headers
  );
  const res = await GETStale(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=5"));
  assert.equal(res.status, 502);
  const body = await res.json();
  assert.equal(body.healthy, false);
  assert.equal(body.source_error, "pg_net_evidence_stale");
});

test("route integration: Role 5 with fresh pg_net evidence, aggregate queue freshness, and 3-way catalog sync returns 200", async () => {
  const GET = createRuntimeAcceptanceRoute(
    { ...baseDeps, authenticate: async () => ({ ok: true, identityKind: "marketing_runner", subjectId: "pg_net" }) },
    headers
  );
  const res = await GET(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=5"));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.healthy, true);
  assert.equal(body.pg_net_request_id, 141001);
  assert.equal(body.queue_freshness.verified, true);
  assert.equal(body.catalog_synchronized, true);
});
