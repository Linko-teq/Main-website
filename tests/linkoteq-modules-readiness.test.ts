import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { LINKOTEQ_MODULE_PROPOSALS } from "../lib/linkoteq-modules/catalog.ts";
import {
  assertCalculationEnabled,
  getModuleReadiness,
  guardModuleCalculation,
  isCalculationEnabled,
  MODULE_READINESS_RECORDS,
  ModuleCalculationDisabledError,
  readinessWarningCopy,
  summarizeReadinessCounts,
  type ModuleReadinessRecord,
} from "../lib/linkoteq-modules/readiness.ts";
import { answer } from "../lib/catalog-chat.ts";
import { OWNER_APPROVED_PUBLIC_BETA_SLUGS, isOwnerApprovedPublicBeta } from "../lib/linkoteq-modules/public-beta-cohort.ts";

const root = fileURLToPath(new URL("../", import.meta.url));

test("readiness registry covers all 38 catalog modules plus beam-ledge/csa with unique slugs", () => {
  const slugs = MODULE_READINESS_RECORDS.map((r) => r.slug);
  assert.equal(new Set(slugs).size, slugs.length, "Duplicate module readiness slugs");
  assert.equal(MODULE_READINESS_RECORDS.length, 68);

  for (const proposal of LINKOTEQ_MODULE_PROPOSALS) {
    const record = getModuleReadiness(proposal.slug);
    assert.ok(record, `Missing readiness record for catalog slug: ${proposal.slug}`);
  }
  assert.ok(getModuleReadiness("beam-ledge/csa"), "Missing readiness record for beam-ledge/csa");
});

test("engineering readiness stays strictly separate from canonical six-state product lifecycle", () => {
  const validLifecycle = new Set([
    "Released",
    "Beta",
    "Development Preview",
    "In Development",
    "Planned",
    "Unavailable",
  ]);
  const validReadiness = new Set(["VALIDATED", "BETA", "INCOMPLETE"]);

  for (const r of MODULE_READINESS_RECORDS) {
    assert.ok(validLifecycle.has(r.lifecycleStatus), `Invalid lifecycle status on ${r.slug}`);
    assert.equal(r.lifecycleStatus, isOwnerApprovedPublicBeta(r.slug, r.engineeringReadiness) ? "Beta" : "Development Preview");
    assert.ok(validReadiness.has(r.engineeringReadiness), `Invalid readiness on ${r.slug}`);
    assert.equal(r.calculationsEnabled, r.engineeringReadiness !== "INCOMPLETE");
    assert.ok(r.jurisdiction.length > 0);
    assert.ok(r.codeEdition.length > 0);
    assert.ok(r.supportedScope.length > 0);
    assert.ok(r.limitations.length > 0, `Expected explicit limitations on ${r.slug}`);
  }

  // This immutable owner cohort, not future BETA readiness, authorizes product Beta.
  assert.equal(OWNER_APPROVED_PUBLIC_BETA_SLUGS.length, 44);
  assert.equal(new Set(OWNER_APPROVED_PUBLIC_BETA_SLUGS).size, 44);
  assert.deepEqual(MODULE_READINESS_RECORDS.filter(r=>r.lifecycleStatus==="Beta").map(r=>r.slug).sort(),
    [...OWNER_APPROVED_PUBLIC_BETA_SLUGS].sort());
  for(const slug of OWNER_APPROVED_PUBLIC_BETA_SLUGS){
    assert.equal(getModuleReadiness(slug)?.engineeringReadiness,"BETA");
    assert.equal(isOwnerApprovedPublicBeta(slug,"INCOMPLETE"),false);
    assert.equal(isOwnerApprovedPublicBeta(slug,"VALIDATED"),false);
  }
  assert.equal(isOwnerApprovedPublicBeta("future-unapproved-batch-module","BETA"),false);

  const counts = summarizeReadinessCounts();
  assert.deepEqual(counts, { total: 68, validated: 21, beta: 47, incomplete: 0 });
});

test("every registered module route exists, enforces noindex, and mounts ModuleReadinessGuard", () => {
  for (const r of MODULE_READINESS_RECORDS) {
    const pagePath = join(root, "app/knowledge/linkoteq-modules", r.slug, "page.tsx");
    assert.ok(existsSync(pagePath), `Missing page.tsx for ${r.slug}`);
    const content = readFileSync(pagePath, "utf8");
    assert.match(content, /robots\s*:\s*\{\s*index\s*:\s*false\s*,\s*follow\s*:\s*false\s*\}/, `Missing noindex on ${r.slug}`);
    assert.match(content, /ModuleReadinessGuard/, `Missing ModuleReadinessGuard on ${r.slug}`);
  }

  const layoutPath = join(root, "app/knowledge/linkoteq-modules/layout.tsx");
  assert.ok(existsSync(layoutPath), "Missing shared noindex layout.tsx");
  const layoutContent = readFileSync(layoutPath, "utf8");
  assert.match(layoutContent, /index:\s*false/);
  assert.match(layoutContent, /follow:\s*false/);
});

test("recorded primary engine Git blob SHAs match actual files on disk", () => {
  for (const r of MODULE_READINESS_RECORDS) {
    assert.ok(r.engineFiles.length > 0, `Missing engineFiles for ${r.slug}`);
    for (const file of r.engineFiles) {
      assert.ok(existsSync(join(root, file)), `Missing engine file ${file} for ${r.slug}`);
    }
    const actualSha = execFileSync("git", ["hash-object", join(root, r.engineFiles[0])], {
      cwd: root,
      encoding: "utf8",
    }).trim();
    assert.equal(
      actualSha,
      r.engineBlobSha,
      `Engine blob SHA mismatch for ${r.slug} (${r.engineFiles[0]})`,
    );
  }
});

test("calculation guard allows VALIDATED and BETA engines and blocks INCOMPLETE modules", () => {
  assert.equal(isCalculationEnabled("concrete-column-aci-318-19"), true);
  assert.equal(isCalculationEnabled("concrete-column-csa-a23-3-19"), true);
  assert.equal(isCalculationEnabled("nonexistent-module"), false);

  const ok = guardModuleCalculation("concrete-column-aci-318-19", () => 42);
  assert.equal(ok.enabled, true);
  if (ok.enabled) {
    assert.equal(ok.value, 42);
    assert.equal(ok.readiness, "VALIDATED");
  }

  const syntheticIncomplete: ModuleReadinessRecord = {
    ...getModuleReadiness("beam-ledge")!,
    slug: "synthetic-incomplete-module",
    title: "Synthetic Incomplete Check",
    engineeringReadiness: "INCOMPLETE",
    calculationsEnabled: false,
    knownDefects: ["Confirmed sign error in shear-friction equilibrium."],
    pendingCorrectiveWork: ["Fix equilibrium sign and verify against independent benchmark."],
  };

  assert.equal(isCalculationEnabled(syntheticIncomplete.slug, syntheticIncomplete), false);
  assert.throws(
    () => assertCalculationEnabled(syntheticIncomplete.slug, syntheticIncomplete),
    (err) =>
      err instanceof ModuleCalculationDisabledError &&
      err.readiness === "INCOMPLETE" &&
      err.knownDefects.length === 1,
  );

  let invoked = false;
  const blocked = guardModuleCalculation(
    syntheticIncomplete.slug,
    () => {
      invoked = true;
      return 999;
    },
    syntheticIncomplete,
  );
  assert.equal(invoked, false, "Compute callback must NEVER execute for INCOMPLETE modules");
  assert.equal(blocked.enabled, false);
  assert.equal(blocked.value, null);
  assert.equal(blocked.readiness, "INCOMPLETE");
  assert.equal(blocked.knownDefects[0], "Confirmed sign error in shear-friction equilibrium.");
  assert.match(readinessWarningCopy("INCOMPLETE").headline, /disabled/i);
  assert.match(readinessWarningCopy("VALIDATED").disclaimer, /not constitute professional engineering approval/i);
  assert.match(readinessWarningCopy("BETA").disclaimer, /not present or rely on outputs as approved/i);
});

test("catalog-chat links stable same-origin routes and blocks INCOMPLETE module calculation links", () => {
  const items = [
    {
      kind: "module",
      title: "Steel Bolt Group — AISC 360-22",
      url: "/knowledge/linkoteq-modules/steel-bolt-group",
      engineeringReadiness: "BETA" as const,
      calculationsDisabled: false,
    },
    {
      kind: "module",
      title: "Steel Bolt Group — CSA S16:19",
      url: "/knowledge/linkoteq-modules/steel-bolt-group-csa-s16",
      engineeringReadiness: "INCOMPLETE" as const,
      calculationsDisabled: true,
    },
  ];
  const result = answer("steel bolts", items);
  assert.equal(result.links.length, 1);
  assert.equal(result.links[0].url, "/knowledge/linkoteq-modules/steel-bolt-group");
  assert.match(result.text, /calculations disabled/i);
});
