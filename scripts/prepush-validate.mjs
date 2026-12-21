#!/usr/bin/env node
/**
 * Mandatory Linkoteq pre-push validation gate.
 *
 * Every human or automated module-generation workflow MUST run this (or the
 * identical sequence) and get exit code 0 BEFORE any `git push`:
 *
 *   npm ci → npm run typecheck → npm run test:modules → npm run build
 *
 * The gate is fail-fast and never suppresses errors. On failure: identify the
 * root cause, fix the generated code (never add @ts-ignore/@ts-expect-error,
 * never weaken or skip tests), and rerun this script until it passes or a
 * genuine blocker is reported.
 *
 * Options:
 *   --skip-install   reuse an existing node_modules (local iteration only;
 *                    the final run before pushing must include `npm ci`).
 *   --extra          also run test:marketing-seo (as CI does).
 *
 * Side effects: `next build` may rewrite next-env.d.ts; it is restored
 * automatically so it is never committed accidentally.
 */
import { spawnSync, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = new Set(process.argv.slice(2));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

const steps = [
  ...(args.has("--skip-install") ? [] : [["ci"]]),
  ["run", "typecheck"],
  ["run", "test:modules"],
  ...(args.has("--extra") ? [["run", "test:marketing-seo"]] : []),
  ["run", "build"],
];

function restoreNextEnv() {
  try {
    execFileSync("git", ["checkout", "--", "next-env.d.ts"], { cwd: root, stdio: "ignore" });
  } catch {
    /* not tracked or not a git checkout */
  }
}

const results = [];
let failed = false;
for (const step of steps) {
  const label = `npm ${step.join(" ")}`;
  console.log(`\n▶ ${label}`);
  const started = Date.now();
  const res = spawnSync(npm, step, { cwd: root, stdio: "inherit", env: process.env });
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  const ok = res.status === 0 && !res.error;
  results.push({ label, ok, seconds });
  if (!ok) {
    failed = true;
    break;
  }
}
restoreNextEnv();

console.log("\nPre-push validation summary");
for (const r of results) console.log(`  ${r.ok ? "PASS" : "FAIL"}  ${r.label}  (${r.seconds}s)`);
if (failed) {
  console.error("\n✖ Pre-push validation FAILED — do not push. Fix the root cause and rerun.");
  process.exit(1);
}
console.log("\n✔ All mandatory pre-push gates passed.");
