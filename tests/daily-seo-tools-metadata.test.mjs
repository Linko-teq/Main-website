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
  assert.ok(page.includes('href="/news"'), "Homepage footer must keep crawlable SSR link to /news");
  assert.ok(page.includes('href="/blog"'), "Homepage footer must keep crawlable SSR link to /blog");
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

test("tools index publishes CollectionPage JSON-LD and accurate Concrete Beam disclosure", () => {
  const toolsIndex = read("app/tools/page.tsx");
  assert.ok(toolsIndex.includes('"@type": "CollectionPage"'), "Tools index missing CollectionPage JSON-LD");
  assert.ok(toolsIndex.includes('"@type": "ItemList"'), "Tools index missing ItemList JSON-LD");
  assert.ok(toolsIndex.includes('.replace(/</g, "\\\\u003c")'), "Tools index must escape < in JSON-LD");
  assert.doesNotMatch(toolsIndex, /Design calculations are not available yet\./, "Stale Concrete Beam card copy must not reappear");
  assert.match(toolsIndex, /Limited ACI 318-19 and CSA A23\.3 component checks/, "Concrete Beam card must reflect limited scope accurately");
  assert.doesNotMatch(toolsIndex, /aggregateRating|reviewCount|"offers"|priceCurrency/i, "Tools index must not invent ratings/pricing");
});

test("cover-plates module workspace does not emit a second H1 beneath ModuleProposalHeader", () => {
  const src = read("app/knowledge/linkoteq-modules/i-section-with-top-and-bottom-cover-plates/i-section-with-top-and-bottom-cover-plates.tsx");
  assert.doesNotMatch(src, /<h1\b/i, "Module workspace must not render a second H1");
  assert.match(src, /<h2 className=\{styles\.cardTitle\}>/, "Module workspace card title should use H2");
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
