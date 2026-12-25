import test from "node:test";
import assert from "node:assert/strict";
import { createRuntimeAcceptanceRoute } from "../lib/command-center/runtime-acceptance.ts";

const fixedNow = () => new Date("2026-12-25T04:15:00.000Z");
const headers = { "Cache-Control": "private, no-store", Vary: "Authorization" };

const baseDeps = {
  authenticate: async (role) => ({ ok: true, identityKind: role === "5" ? "marketing_runner" : "scoped_role4" }),
  readModuleQueue: async () => ({ count: 0, latestApprovedAt: null, latestRevision: null, error: null }),
  readCatalogSync: async () => ({
    canonicalRevision: "cat-rev-20261225",
    deployedRevision: "cat-rev-20261225",
    businessAgentRevision: "cat-rev-20261225",
    error: null,
  }),
  readPgNetEvidence: async () => ({
    requestId: 140999,
    responseStatus: 200,
    observedAt: "2026-12-25T04:14:55.000Z",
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
  assert.deepEqual(await res.json(), { error: "authentication_required" });
});

test("route integration: marketing runner credential is rejected on Role 4 (403)", async () => {
  const GET = createRuntimeAcceptanceRoute(
    { ...baseDeps, authenticate: async () => ({ ok: true, identityKind: "marketing_runner" }) },
    headers
  );
  const res = await GET(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"));
  assert.equal(res.status, 403);
  assert.equal((await res.json()).error, "marketing_credential_forbidden_for_role4");
});

test("route integration: Role 6 and invalid roles return 403", async () => {
  const GET = createRuntimeAcceptanceRoute(baseDeps, headers);
  for (const q of ["?role=6", "?role=1", "?role=admin", ""]) {
    const res = await GET(new Request(`https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance${q}`));
    assert.equal(res.status, 403);
  }
});

test("route integration: missing queue count or catalog mismatch fails closed (502)", async () => {
  const GETMissingCount = createRuntimeAcceptanceRoute(
    { ...baseDeps, readModuleQueue: async () => ({ count: null, latestApprovedAt: null, latestRevision: null, error: null }) },
    headers
  );
  const res1 = await GETMissingCount(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"));
  assert.equal(res1.status, 502);
  assert.equal((await res1.json()).source_error, "module_queue_count_missing");

  const GETMismatch = createRuntimeAcceptanceRoute(
    {
      ...baseDeps,
      readCatalogSync: async () => ({
        canonicalRevision: "rev-A",
        deployedRevision: "rev-A",
        businessAgentRevision: "rev-OLD",
        error: null,
      }),
    },
    headers
  );
  const res2 = await GETMismatch(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"));
  assert.equal(res2.status, 502);
  assert.equal((await res2.json()).source_error, "catalog_revision_mismatch");
});

test("route integration: Role 5 fails closed when pg_net evidence is empty/missing (never healthy=true)", async () => {
  const GET = createRuntimeAcceptanceRoute(
    {
      ...baseDeps,
      readPgNetEvidence: async () => ({ requestId: null, responseStatus: null, observedAt: null, error: null }),
    },
    headers
  );
  const res = await GET(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=5"));
  assert.equal(res.status, 502);
  const body = await res.json();
  assert.equal(body.healthy, false);
  assert.equal(body.source_error, "pg_net_evidence_unavailable");
});

test("route integration: Role 5 returns 200 with real pg_net evidence, queue_freshness, and 3-way catalog sync", async () => {
  const GET = createRuntimeAcceptanceRoute(baseDeps, headers);
  const res = await GET(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=5"));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.healthy, true);
  assert.equal(body.pg_net_request_id, 140999);
  assert.equal(body.pg_net_response_status, 200);
  assert.equal(body.queue_freshness.verified, true);
  assert.equal(body.catalog_synchronized, true);
});
