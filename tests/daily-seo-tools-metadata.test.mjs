import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");

test("homepage publishes truthful Organization and WebSite JSON-LD without invented offers or ratings", () => {
  const page = read("app/page.tsx");
  for (const token of [
    'type="application/ld+json"',
    '"@type": "Organization"',
    '"@type": "WebSite"',
    'legalName: "Linkoteq Technology Inc."',
    'email: "admin@linkoteq.com"',
    '.replace(/</g, "\\\\u003c")',
  ]) {
    assert.ok(page.includes(token), `Missing homepage JSON-LD token: ${token}`);
  }
  assert.doesNotMatch(page, /aggregateRating|reviewCount|"offers"|priceCurrency/i);
  assert.ok(page.includes('href="/pricing"'), "Homepage footer must keep crawlable SSR link to /pricing");
});

test("public engineering tool landing pages emit safe WebApplication JSON-LD without invented pricing or ratings", () => {
  const pages = [
    "app/tools/[slug]/page.tsx",
    "app/tools/2d-analysis/page.tsx",
    "app/tools/wind-load/page.tsx",
    "app/tools/seismic/page.tsx",
    "app/tools/concrete-beam/page.tsx",
    "app/tools/wood-design/page.tsx",
  ];
  for (const p of pages) {
    const src = read(p);
    assert.ok(src.includes('type="application/ld+json"'), `${p} missing JSON-LD script`);
    assert.ok(src.includes('"@type": "WebApplication"'), `${p} missing WebApplication type`);
    assert.ok(src.includes('applicationCategory: "EngineeringApplication"'), `${p} missing applicationCategory`);
    assert.ok(src.includes('.replace(/</g, "\\\\u003c")'), `${p} must escape < in JSON-LD`);
    assert.doesNotMatch(src, /aggregateRating|reviewCount|"offers"|priceCurrency/i, `${p} must not invent ratings/pricing`);
  }
});

test("customer-login route supplies unique metadata and blocks search indexing", () => {
  const layout = read("app/customer-login/layout.tsx");
  for (const token of [
    'alternates: { canonical }',
    'robots: { index: false, follow: true }',
    'openGraph:',
    'twitter:',
    'https://www.linkoteq.com/customer-login',
  ]) {
    assert.ok(layout.includes(token), `Missing customer-login metadata token: ${token}`);
  }
});
