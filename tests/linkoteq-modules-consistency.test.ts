/**
 * Linkoteq module cross-file consistency gate.
 *
 * Runs automatically through `npm run test:modules` (and therefore CI and the
 * mandatory pre-push gate). It prevents the incident class of 2026-12-21
 * (commit 6e2d867, TS2820: generated category "Foundations" instead of the
 * canonical "Foundation") and any other drift between the files that a newly
 * generated module must keep synchronised:
 *   engine files · UI page · catalog · readiness · public review catalog ·
 *   development queue (JSON + MD) · module documentation · regression tests ·
 *   SEO/GEO metadata (noindex/nofollow + readiness guard).
 *
 * All allowed values are read from the canonical runtime constants in
 * lib/linkoteq-modules/catalog.ts and lib/linkoteq-modules/readiness.ts, so a
 * future schema change is picked up automatically. Do not duplicate enum
 * values in this file and do not weaken these checks to make a module pass:
 * fix the generated module instead.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  LINKOTEQ_MODULE_CATEGORIES,
  LINKOTEQ_MODULE_PROPOSALS,
  LINKOTEQ_MODULE_SOURCE_TYPES,
  LINKOTEQ_MODULE_VALIDATION_STATES,
  linkoteqModulePath,
} from "../lib/linkoteq-modules/catalog.ts";
import { MODULE_READINESS_RECORDS, summarizeReadinessCounts } from "../lib/linkoteq-modules/readiness.ts";
import { modules as PUBLIC_REVIEW_MODULES, route as PUBLIC_REVIEW_ROUTE } from "../lib/public-review-catalog.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (rel: string) => readFileSync(join(root, rel), "utf8");
const exists = (rel: string) => existsSync(join(root, rel));

const CATEGORIES = new Set<string>(LINKOTEQ_MODULE_CATEGORIES);
const SOURCE_TYPES = new Set<string>(LINKOTEQ_MODULE_SOURCE_TYPES);
const VALIDATION_STATES = new Set<string>(LINKOTEQ_MODULE_VALIDATION_STATES);
const READINESS_STATES = new Set(["VALIDATED", "BETA", "INCOMPLETE"]);

/**
 * Original pre-batch prototype routes that predate the per-module documentation
 * convention. Every module added after these MUST ship docs/learning/linkoteq-modules/<slug>.md.
 * Never add new slugs here.
 */
const LEGACY_MODULES_WITHOUT_DOC = new Set([
  "wind-asce-7-10",
  "roof-snow-and-drift",
  "steel-beam-selection",
  "rc-flexure-and-shear",
]);

const queueJson = JSON.parse(read("docs/learning/linkoteq-modules-queue.json")) as {
  queue: Array<Record<string, unknown>>;
};
const queueMd = read("docs/learning/linkoteq-modules-queue.md");

const catalogBySlug = new Map(LINKOTEQ_MODULE_PROPOSALS.map((m) => [m.slug, m]));
const readinessBySlug = new Map(MODULE_READINESS_RECORDS.map((r) => [r.slug, r]));
const publicBySlug = new Map<string, { slug: string; title: string; category: string }>(
  PUBLIC_REVIEW_MODULES.map((m) => [m.slug, m]),
);

/** Readiness variants (e.g. "beam-ledge/csa") are sub-routes of a parent catalog module. */
const isVariant = (slug: string) => slug.includes("/");

function duplicates(values: readonly string[]) {
  const seen = new Set<string>();
  return values.filter((v) => (seen.has(v) ? true : (seen.add(v), false)));
}

test("canonical schema constants are non-empty and unique", () => {
  for (const list of [LINKOTEQ_MODULE_CATEGORIES, LINKOTEQ_MODULE_SOURCE_TYPES, LINKOTEQ_MODULE_VALIDATION_STATES]) {
    assert.ok(list.length > 0);
    assert.deepEqual(duplicates(list), []);
  }
});

test("slugs are unique in catalog, readiness and public review catalog", () => {
  assert.deepEqual(duplicates(LINKOTEQ_MODULE_PROPOSALS.map((m) => m.slug)), [], "catalog");
  assert.deepEqual(duplicates(MODULE_READINESS_RECORDS.map((r) => r.slug)), [], "readiness");
  assert.deepEqual(duplicates(PUBLIC_REVIEW_MODULES.map((m) => m.slug)), [], "public review catalog");
});

test("every category, source type and validation state is canonical", () => {
  const errors: string[] = [];
  for (const m of LINKOTEQ_MODULE_PROPOSALS) {
    if (!CATEGORIES.has(m.category)) errors.push(`catalog ${m.slug}: invalid category "${m.category}"`);
    if (m.identity) {
      if (!SOURCE_TYPES.has(m.identity.sourceType)) errors.push(`catalog ${m.slug}: invalid sourceType "${m.identity.sourceType}"`);
      if (!VALIDATION_STATES.has(m.identity.validation)) errors.push(`catalog ${m.slug}: invalid validation "${m.identity.validation}"`);
    }
  }
  for (const r of MODULE_READINESS_RECORDS) {
    if (!CATEGORIES.has(r.category)) errors.push(`readiness ${r.slug}: invalid category "${r.category}"`);
    if (!READINESS_STATES.has(r.engineeringReadiness)) errors.push(`readiness ${r.slug}: invalid engineeringReadiness "${r.engineeringReadiness}"`);
  }
  for (const p of PUBLIC_REVIEW_MODULES) {
    if (!CATEGORIES.has(p.category)) errors.push(`public review ${p.slug}: invalid category "${p.category}"`);
  }
  for (const e of queueJson.queue) {
    if (typeof e.validation === "string" && !VALIDATION_STATES.has(e.validation)) {
      errors.push(`queue ${String(e.slug)}: invalid validation "${e.validation}"`);
    }
    if (typeof e.engineeringReadiness === "string" && !READINESS_STATES.has(e.engineeringReadiness)) {
      errors.push(`queue ${String(e.slug)}: invalid engineeringReadiness "${e.engineeringReadiness}"`);
    }
  }
  assert.deepEqual(errors, []);
});

test("catalog, readiness and public review catalog describe the same module set", () => {
  const errors: string[] = [];
  for (const m of LINKOTEQ_MODULE_PROPOSALS) {
    const r = readinessBySlug.get(m.slug);
    const p = publicBySlug.get(m.slug);
    if (!r) errors.push(`${m.slug}: missing readiness record`);
    if (!p) errors.push(`${m.slug}: missing public review catalog entry`);
    for (const [name, other] of [["readiness", r], ["public review", p]] as const) {
      if (!other) continue;
      if (other.title !== m.title) errors.push(`${m.slug}: ${name} title "${other.title}" != catalog title "${m.title}"`);
      if (other.category !== m.category) errors.push(`${m.slug}: ${name} category "${other.category}" != catalog category "${m.category}"`);
    }
  }
  for (const r of MODULE_READINESS_RECORDS) {
    const parent = isVariant(r.slug) ? r.slug.split("/")[0] : r.slug;
    if (!catalogBySlug.has(parent)) errors.push(`readiness ${r.slug}: no catalog module "${parent}"`);
    if (r.route !== linkoteqModulePath(r.slug)) errors.push(`readiness ${r.slug}: route ${r.route}`);
  }
  for (const p of PUBLIC_REVIEW_MODULES) {
    if (!catalogBySlug.has(p.slug)) errors.push(`public review ${p.slug}: no catalog module`);
  }
  assert.equal(PUBLIC_REVIEW_ROUTE, "/knowledge/linkoteq-modules");
  assert.deepEqual(errors, []);
});

test("readiness counts are internally consistent", () => {
  const counts = summarizeReadinessCounts() as Record<string, number>;
  const total = MODULE_READINESS_RECORDS.length;
  const byState = (s: string) => MODULE_READINESS_RECORDS.filter((r) => r.engineeringReadiness === s).length;
  assert.equal(byState("VALIDATED") + byState("BETA") + byState("INCOMPLETE"), total);
  for (const [key, state] of [["validated", "VALIDATED"], ["beta", "BETA"], ["incomplete", "INCOMPLETE"]] as const) {
    if (key in counts) assert.equal(counts[key], byState(state), key);
  }
  if ("total" in counts) assert.equal(counts.total, total);
});

test("every module has page, engine files, regression tests, docs and queue entry", () => {
  const errors: string[] = [];
  for (const r of MODULE_READINESS_RECORDS) {
    const page = `app/knowledge/linkoteq-modules/${r.slug}/page.tsx`;
    if (!exists(page)) {
      errors.push(`${r.slug}: missing ${page}`);
    } else {
      const src = read(page);
      // SEO/GEO safeguard: preview module pages must stay noindex/nofollow and guarded.
      if (!/index:\s*false/.test(src) || !/follow:\s*false/.test(src)) errors.push(`${r.slug}: page must declare robots { index: false, follow: false }`);
      if (!isVariant(r.slug) && !/ModuleReadinessGuard/.test(src)) errors.push(`${r.slug}: page must render ModuleReadinessGuard`);
    }
    if (!r.engineFiles.length) errors.push(`${r.slug}: no engine files`);
    for (const f of r.engineFiles) if (!exists(f)) errors.push(`${r.slug}: missing engine file ${f}`);
    const explicitTests = r.testSuite.match(/tests\/[\w.-]+\.test\.(?:ts|mjs)/g) ?? [];
    if (!explicitTests.length) errors.push(`${r.slug}: testSuite "${r.testSuite}" names no test file`);
    for (const t of explicitTests) if (!exists(t)) errors.push(`${r.slug}: missing test file ${t}`);
    if (!isVariant(r.slug) && !LEGACY_MODULES_WITHOUT_DOC.has(r.slug)) {
      const doc = `docs/learning/linkoteq-modules/${r.slug}.md`;
      if (!exists(doc)) errors.push(`${r.slug}: missing ${doc}`);
    }
    const entries = queueJson.queue.filter((e) => e.existingPage === r.route || e.canadianRoute === r.route);
    if (!entries.length) errors.push(`${r.slug}: no queue JSON entry with existingPage/canadianRoute ${r.route}`);
    for (const e of entries) {
      if (typeof e.engineeringReadiness === "string" && e.engineeringReadiness !== r.engineeringReadiness) {
        errors.push(`${r.slug}: queue engineeringReadiness ${e.engineeringReadiness} != readiness ${r.engineeringReadiness}`);
      }
    }
    if (!isVariant(r.slug) && !queueMd.includes(r.route)) errors.push(`${r.slug}: queue MD does not reference ${r.route}`);
  }
  for (const m of LINKOTEQ_MODULE_PROPOSALS) {
    if (m.applicationImage && !exists(join("public", m.applicationImage.src))) {
      errors.push(`${m.slug}: missing application image public${m.applicationImage.src}`);
    }
  }
  assert.deepEqual(errors, []);
});
