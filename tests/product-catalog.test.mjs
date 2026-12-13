import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync("lib/product-catalog.ts", "utf8");
const modules = fs.readFileSync("lib/linkoteq-modules/catalog.ts", "utf8");

test("agent catalog is derived from canonical module and workbook catalogs", () => {
  assert.match(source, /LINKOTEQ_MODULE_PROPOSALS\.map/);
  assert.match(source, /workbooks\.find/);
  assert.doesNotMatch(source, /const modules\s*=\s*\[/);
});

test("all module statuses use the explicit development preview state", () => {
  const count = [...modules.matchAll(/["']?slug["']?\s*:\s*["']/g)].length;
  assert.equal(count, 27);
  assert.match(source, /status: "Development Preview"/);
  assert.match(source, /publicAccess: false/);
  assert.match(source, /noindex/);
});

test("knowledge endpoint carries provenance and canonical URLs", () => {
  assert.match(source, /generatedFrom/);
  assert.match(source, /canonicalUrl/);
  assert.match(source, /statusDefinitions/);
});
