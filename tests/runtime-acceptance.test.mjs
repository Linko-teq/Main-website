import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRuntimeAcceptanceRoute } from "../lib/command-center/runtime-acceptance.ts";
import { computeCanonicalCatalogRevision, buildCatalogObservation } from "../scripts/sync-catalog-observation.mjs";

const fixedNow = () => new Date("2026-12-25T04:30:00.000Z");
const headers = { "Cache-Control": "private, no-store", Vary: "Authorization" };
const canonicalRev = computeCanonicalCatalogRevision(process.cwd());

const baseDeps = {
  authenticate: async () => ({ ok: true, identityKind: "scoped_role4", subjectId: "role4-emp-1" }),
  readRole4QueueAggregate: async () => ({ count: 0, latestApprovedAt: null, latestRevision: null, error: null }),
  readRole5QueueSnapshot: async () => ({ count: 0, latestApprovedAt: null, latestRevision: null, observedAt: "2026-12-25T04:29:00.000Z", error: null }),
  readCatalogSync: async () => ({
    canonicalRevision: canonicalRev,
    deployedRevision: canonicalRev,
    businessAgentRevision: canonicalRev,
    observedAt: "2026-12-25T04:28:00.000Z",
    error: null,
  }),
  readPgNetEvidence: async () => ({
    requestId: 141005,
    responseStatus: 200,
    destinationUrl: "https://www.linkoteq.com/api/admin/access-manager/competitors",
    executorId: "marketing_pg_net_runner",
    observedAt: "2026-12-25T04:29:30.000Z",
    error: null,
  }),
  now: fixedNow,
};

test("schema & producer compatibility: SQL uses SECURITY INVOKER, pg_net_authorized_requests join, integer level=1, and no caller header trust", () => {
  const sql = fs.readFileSync(path.resolve("supabase/sql/runtime_acceptance_health.sql"), "utf8");
  const routeSrc = fs.readFileSync(path.resolve("app/api/admin/access-manager/runtime-acceptance/route.ts"), "utf8");
  assert.doesNotMatch(sql, /security\s+definer/i);
  assert.match(sql, /inner join public\.pg_net_authorized_requests/);
  assert.match(sql, /create table if not exists public\.module_queue_freshness_snapshots/);
  assert.match(sql, /create table if not exists public\.catalog_sync_observations/);
  assert.match(routeSrc, /\.eq\("level",\s*1\)/);
  assert.doesNotMatch(routeSrc, /x-linkoteq-executor/);

  const obs = buildCatalogObservation({
    deployedRevision: canonicalRev,
    businessAgentRevision: canonicalRev,
    sourceProvenance: "github:test-sha",
  });
  assert.equal(obs.synchronized, true);
  assert.equal(obs.canonical_revision, canonicalRev);
});

test("successful Role 4 and Role 5 execution with strict role separation", async () => {
  const GET4 = createRuntimeAcceptanceRoute(baseDeps, headers);
  const res4 = await GET4(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"));
  assert.equal(res4.status, 200);
  const b4 = await res4.json();
  assert.equal(b4.scoped_identity_verified, true);
  assert.equal(b4.catalog_synchronized, true);

  let role4QueueCalledForRole5 = false;
  const GET5 = createRuntimeAcceptanceRoute(
    {
      ...baseDeps,
      authenticate: async () => ({ ok: true, identityKind: "marketing_runner", subjectId: "marketing_pg_net_runner" }),
      readRole4QueueAggregate: async () => {
        role4QueueCalledForRole5 = true;
        return { count: 0, latestApprovedAt: null, latestRevision: null, error: null };
      },
    },
    headers
  );
  const res5 = await GET5(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=5"));
  assert.equal(res5.status, 200);
  assert.equal(role4QueueCalledForRole5, false);
  const b5 = await res5.json();
  assert.equal(b5.healthy, true);
  assert.equal(b5.pg_net_request_id, 141005);
  assert.equal(b5.queue_freshness.verified, true);
});

test("unauthorized access, cross-role rejection, and stale observations fail closed", async () => {
  const GETUnauth = createRuntimeAcceptanceRoute(
    { ...baseDeps, authenticate: async () => ({ ok: false, status: 401, error: "authentication_required" }) },
    headers
  );
  assert.equal((await GETUnauth(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"))).status, 401);

  const GETMarketing = createRuntimeAcceptanceRoute(
    { ...baseDeps, authenticate: async () => ({ ok: true, identityKind: "marketing_runner", subjectId: "marketing_pg_net_runner" }) },
    headers
  );
  assert.equal((await GETMarketing(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"))).status, 403);

  const GETStaleSnap = createRuntimeAcceptanceRoute(
    {
      ...baseDeps,
      authenticate: async () => ({ ok: true, identityKind: "marketing_runner", subjectId: "marketing_pg_net_runner" }),
      readRole5QueueSnapshot: async () => ({ count: 0, latestApprovedAt: null, latestRevision: null, observedAt: "2026-12-20T00:00:00.000Z", error: null }),
    },
    headers
  );
  const resStale = await GETStaleSnap(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=5"));
  assert.equal(resStale.status, 502);
  assert.equal((await resStale.json()).source_error, "queue_freshness_snapshot_stale");
});

test("fail-closed: missing observedAt, missing catalog inputs, mandatory timingSafeEqual, and SQL producers", async () => {
  assert.throws(() => buildCatalogObservation({ deployedRevision: "", businessAgentRevision: canonicalRev, sourceProvenance: "github:abc" }), /missing_deployed_catalog_revision/);
  assert.throws(() => buildCatalogObservation({ deployedRevision: canonicalRev, businessAgentRevision: "", sourceProvenance: "github:abc" }), /missing_business_agent_catalog_revision/);

  const GETMissingCatTs = createRuntimeAcceptanceRoute(
    { ...baseDeps, readCatalogSync: async () => ({ canonicalRevision: canonicalRev, deployedRevision: canonicalRev, businessAgentRevision: canonicalRev, observedAt: null, error: null }) },
    headers
  );
  const resCat = await GETMissingCatTs(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=4"));
  assert.equal(resCat.status, 502);
  assert.equal((await resCat.json()).source_error, "catalog_sync_stale");

  const GETMissingSnapTs = createRuntimeAcceptanceRoute(
    {
      ...baseDeps,
      authenticate: async () => ({ ok: true, identityKind: "marketing_runner", subjectId: "marketing_pg_net_runner" }),
      readRole5QueueSnapshot: async () => ({ count: 0, latestApprovedAt: null, latestRevision: null, observedAt: null, error: null }),
    },
    headers
  );
  const resSnap = await GETMissingSnapTs(new Request("https://www.linkoteq.com/api/admin/access-manager/runtime-acceptance?role=5"));
  assert.equal(resSnap.status, 502);
  assert.equal((await resSnap.json()).source_error, "queue_freshness_snapshot_stale");

  const sql = fs.readFileSync(path.resolve("supabase/sql/runtime_acceptance_health.sql"), "utf8");
  const routeSrc = fs.readFileSync(path.resolve("app/api/admin/access-manager/runtime-acceptance/route.ts"), "utf8");
  assert.match(sql, /create or replace function public\.linkoteq_register_pg_net_request/);
  assert.match(sql, /create or replace function public\.linkoteq_record_queue_freshness_snapshot/);
  assert.match(routeSrc, /crypto\.timingSafeEqual/);
  assert.match(routeSrc, /marketing_runner_not_configured/);
});

