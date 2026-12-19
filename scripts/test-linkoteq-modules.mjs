import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const testsDir = join(root, "tests");
const tsTests = readdirSync(testsDir)
  .filter((name) => /^linkoteq-modules(?:-[\w-]+)?\.test\.ts$/.test(name) || name === "retaining-wall.test.ts")
  .sort()
  .map((name) => join("tests", name));
const mjsTests = readdirSync(testsDir)
  .filter((name) => name === "linkoteq-modules.test.mjs")
  .sort()
  .map((name) => join("tests", name));

const tests = [...tsTests, ...mjsTests];
if (!tests.length) throw new Error("No Linkoteq module tests found");
console.log("Native Node " + process.version + ": " + tests.length + " module test files");
const result = spawnSync(process.execPath, ["--experimental-strip-types", "--test", ...tests], {
  cwd: root,
  stdio: "inherit",
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
