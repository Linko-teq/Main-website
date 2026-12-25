import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRuntimeAcceptanceRoute } from "../lib/command-center/runtime-acceptance.ts";

const fixedNow = () => new Date("2026-12-25T04:25:00.000Z");
const headers = { "Cache-Control": "private, no-store", Vary: "Authorization" };

const baseDeps = {
  authenticate: async () => ({ ok: true, identityKind: "scoped_role4", subjectId: "role4-emp-1", queueAuthorityVerified: true }),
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
    destinationRoute: "/api/admin/access-manager/competitors",
    executorId: "marketing_pg_net_runner",
    observedAt: "2026-12-25T04:24:30.000Z",
    error: null,
  }),
  now: fixedNow,
};

test("schema compatibility: SQL migration uses SECURITY INVOKER, exact route/executor headers, and no generic application/json", () => {
  const sql = fs.readFileSync(path.resolve("supabase/sql/runtime_acceptance_health.sql"), "utf8");
  assert.doesNotMatch(sql, /security\s+definer/i);
  assert.match(sql, /security\s+invoker/i);
  assert.doesNotMatch(sql, /application\/json/i);
  assert.match(sql, /x-linkoteq-command-center-route/);
  assert.match(sql, /x-linkoteq-executor/);
  assert.match(sql, /create table if not exists public\.catalog_sync_observations/);
});

test("schema compatibility: route.ts uses real Access Manager tables and never references non-existent user_permissions or catalog_sync_state", () => {
  const routeSrc = fs.readFileSync(path.resolve("app/api/admin/access-manager/runtime-acceptance/route.ts"), "utf8");
  assert.doesNotMatch(routeSrc, /\buser_permissions\b/);
  assert.doesNotMatch(routeSrc, /\bcatalog_sync_state\b/);
  assert.match(routeSrc, /\bplatform_employee_permissions\b/);
  assert.match(routeSrc, /\bcommand_center_employee_grants\b/);
  assert.match(routeSrc, /\bcatalog_sync_observations\b/);
});

test("route authorization: marketing-only credential cannot authorize Module Queue access on Role 4 (403) or Role 5 (502)", async () => {
  const GETMarketing = createRuntimeAcceptanceRoute(
    { ...baseDeps, authenticate: async () => ({ ok: true, identityKind: "marketing_runner", subjectId: "marketing_pg_net_runner", queueAuthorityVerified: false }) },
    headers
  );
  assert.equal((await GETMarketing(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"))).status, 403);

  const res5 = await GETMarketing(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=5"));
  assert.equal(res5.status, 502);
  const body5 = await res5.json();
  assert.equal(body5.healthy, false);
  assert.equal(body5.source_error, "queue_freshness_requires_separate_authority");
});

test("route authorization: unrelated pg_net destination or executor fails closed (502)", async () => {
  const GETUnrelated = createRuntimeAcceptanceRoute(
    {
      ...baseDeps,
      authenticate: async () => ({ ok: true, identityKind: "owner_only", subjectId: "owner-1", queueAuthorityVerified: true }),
      readPgNetEvidence: async () => ({
        requestId: 141002,
        responseStatus: 200,
        destinationRoute: "/api/public/unrelated",
        executorId: "other_worker",
        observedAt: "2026-12-25T04:24:30.000Z",
        error: null,
      }),
    },
    headers
  );
  const res = await GETUnrelated(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=5"));
  assert.equal(res.status, 502);
  assert.equal((await res.json()).source_error, "pg_net_evidence_unavailable");
});

test("route integration: Role 4 with verified Access Manager grant returns 200 and scoped_identity_verified=true", async () => {
  const GET = createRuntimeAcceptanceRoute(baseDeps, headers);
  const res = await GET(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.scoped_identity_verified, true);
  assert.equal(body.catalog_synchronized, true);
  assert.equal(body.queue_count, 0);
});
