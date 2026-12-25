import test from "node:test";
import assert from "node:assert/strict";
import { handleRuntimeAcceptance } from "../lib/command-center/runtime-acceptance.ts";

const fixedNow = () => new Date("2026-12-25T04:00:00.000Z");

const baseDeps = {
  authenticate: async () => ({ ok: true }),
  readModuleQueue: async () => ({ count: 0, latestApprovedAt: null, latestRevision: null, error: null }),
  readCatalogRevision: async () => ({ revision: "1ec797113b58eadcd065ce274bd1d78b4258c128", error: null }),
  checkMarketingRunnerHealth: async () => ({ healthy: true, error: null }),
  now: fixedNow,
};

test("missing or expired identity returns 401", async () => {
  const res = await handleRuntimeAcceptance("4", {
    ...baseDeps,
    authenticate: async () => ({ ok: false, status: 401, error: "authentication_required" }),
  });
  assert.equal(res.status, 401);
  assert.equal(res.body.error, "authentication_required");
});

test("Role 6 and invalid roles return 403", async () => {
  for (const role of ["6", "1", "admin", null]) {
    const res = await handleRuntimeAcceptance(role, baseDeps);
    assert.equal(res.status, 403);
    assert.equal(res.body.error, "forbidden_role_scope");
  }
});

test("Role 4 empty queue returns 200 with null revision and no PII", async () => {
  const res = await handleRuntimeAcceptance("4", baseDeps);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, {
    role: 4,
    observed_at: "2026-12-25T04:00:00.000Z",
    queue_count: 0,
    latest_approved_at: null,
    latest_revision: null,
    catalog_revision: "1ec797113b58eadcd065ce274bd1d78b4258c128",
    source_error: null,
  });
});

test("Role 4 database error returns 502 with explicit source_error (never fake empty)", async () => {
  const res = await handleRuntimeAcceptance("4", {
    ...baseDeps,
    readModuleQueue: async () => ({ count: 0, latestApprovedAt: null, latestRevision: null, error: "module_queue_unavailable" }),
  });
  assert.equal(res.status, 502);
  assert.equal(res.body.queue_count, null);
  assert.equal(res.body.source_error, "module_queue_unavailable");
});

test("Role 5 returns aggregate pg_net executor health with no secrets or PII", async () => {
  const res = await handleRuntimeAcceptance("5", baseDeps);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, {
    role: 5,
    observed_at: "2026-12-25T04:00:00.000Z",
    executor: "pg_net",
    healthy: true,
    catalog_revision: "1ec797113b58eadcd065ce274bd1d78b4258c128",
    source_error: null,
  });
});
