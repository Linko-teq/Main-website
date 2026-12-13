import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const tests = readdirSync(join(root, "tests"))
  .filter(name => /^linkoteq-modules(?:-[\w-]+)?\.test\.ts$/.test(name))
  .sort()
  .map(name => join("tests", name));
if (!tests.length) throw new Error("No Linkoteq module tests found");
console.log("Native Node " + process.version + ": " + tests.length + " module test files");
const result = spawnSync(process.execPath, ["--experimental-strip-types", "--test", ...tests], {
  cwd: root,
  stdio: "inherit",
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
