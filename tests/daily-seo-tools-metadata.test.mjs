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

test("private and internal routes declare robots noindex, nofollow metadata", () => {
  const layouts = [
    "app/module-status/layout.tsx",
    "app/employee/operations/layout.tsx",
    "app/owner/access-requests/layout.tsx",
    "app/structural-labeling/layout.tsx",
  ];
  for (const p of layouts) {
    const src = read(p);
    assert.ok(src.includes("robots: { index: false, follow: false }"), `${p} must block indexing and following`);
    assert.ok(src.includes("title:"), `${p} should declare a distinct title`);
  }
});

test("llms.txt lists public sitemap tool and learning routes accurately without preview module links", () => {
  const llms = read("app/llms.txt/route.ts");
  for (const url of [
    "https://www.linkoteq.com/learning",
    "https://www.linkoteq.com/learning/tutorials",
    "https://www.linkoteq.com/tools/concrete-beam",
    "https://www.linkoteq.com/tools/wood-design",
  ]) {
    assert.ok(llms.includes(url), `llms.txt missing public route ${url}`);
  }
  assert.match(llms, /concrete-beam[^\n]*in development, unverified/i, "concrete-beam must disclose unverified status");
  assert.match(llms, /wood-design[^\n]*beta/i, "wood-design must disclose beta status");
  assert.doesNotMatch(llms, /\/knowledge\/linkoteq-modules\b/, "llms.txt must not expose non-released module preview routes");
});

test("admin routes block search engine indexing and link-following via root admin layout", () => {
  const adminLayout = read("app/admin/layout.tsx");
  assert.ok(adminLayout.includes("robots: { index: false, follow: false }"), "app/admin/layout.tsx must block indexing and following");
  assert.ok(adminLayout.includes("return children;"), "app/admin/layout.tsx must not alter DOM layout");
});

test("public hub, contact, news, and cable-tray pages emit safe truthful JSON-LD and required social tags", () => {
  const cases = [
    ["app/contact/page.tsx", '"@type": "ContactPage"'],
    ["app/news/page.tsx", '"@type": "CollectionPage"'],
    ["app/learning/page.tsx", "'@type': 'CollectionPage'"],
    ["app/learning/workbooks/page.tsx", "'@type': 'CollectionPage'"],
    ["app/learning/tutorials/page.tsx", "'@type':'CollectionPage'"],
    ["app/learning/cable-tray-support-design/page.tsx", "'@type': 'LearningResource'"],
  ];
  for (const [p, schemaType] of cases) {
    const src = read(p);
    assert.ok(src.includes('type="application/ld+json"'), `${p} missing JSON-LD script`);
    assert.ok(src.includes(schemaType), `${p} missing ${schemaType}`);
    assert.match(src, /\.replace\(\/<\/g,\s*['"]\\\\u003c['"]\)/, `${p} must escape < in JSON-LD`);
    assert.doesNotMatch(src, /aggregateRating|reviewCount|"offers"|priceCurrency|datePublished|dateModified/i, `${p} must not invent ratings, pricing, or dates`);
    assert.ok(src.includes("twitter:"), `${p} missing twitter card metadata`);
  }
  const learning = read("app/learning/page.tsx");
  assert.ok(learning.includes('href="/learning/tutorials"'), "/learning must link SSR to /learning/tutorials");
  const workbooks = read("app/learning/workbooks/page.tsx");
  assert.ok(workbooks.includes("numberOfItems: workbooks.length"), "/learning/workbooks must derive count from live catalog");
});

test("all workbook titles and summaries are unique across base and additional catalogs", () => {
  for (const file of ["lib/workbooks/catalog.ts", "lib/workbooks/additional-workbooks.ts"]) {
    const src = read(file);
    const summaries = [...src.matchAll(/summary:\s*(?:"([^"]+)"|'([^']+)')/g)].map((m) => (m[1] ?? m[2]).trim().toLowerCase());
    const titles = [...src.matchAll(/title:\s*(?:"([^"]+)"|'([^']+)')/g)].map((m) => (m[1] ?? m[2]).trim().toLowerCase());
    assert.ok(summaries.length > 0, `${file} must expose workbook summaries`);
    assert.equal(new Set(summaries).size, summaries.length, `${file} contains duplicate workbook summary text`);
    assert.equal(new Set(titles).size, titles.length, `${file} contains duplicate workbook title text`);
  }
  const combinedSummaries = [
    ...read("lib/workbooks/catalog.ts").matchAll(/summary:\s*(?:"([^"]+)"|'([^']+)')/g),
    ...read("lib/workbooks/additional-workbooks.ts").matchAll(/summary:\s*(?:"([^"]+)"|'([^']+)')/g),
  ].map((m) => (m[1] ?? m[2]).trim().toLowerCase());
  assert.equal(new Set(combinedSummaries).size, combinedSummaries.length, "Combined workbook catalog contains duplicate summaries");
});

test("published learning resources and knowledge routes emit complete Twitter metadata and escaped JSON-LD", () => {
  const resourcePage = read("app/learning/resources/[id]/page.tsx");
  for (const token of [
    "siteName: 'Linkoteq'",
    "twitter: {",
    "card: 'summary'",
    "'@type': 'BreadcrumbList'",
    ".replace(/</g, '\\\\u003c')",
  ]) {
    assert.ok(resourcePage.includes(token), `app/learning/resources/[id]/page.tsx missing ${token}`);
  }
  assert.doesNotMatch(resourcePage, /aggregateRating|reviewCount|"offers"|priceCurrency/i);

  const knowledgePage = read("app/knowledge/[slug]/page.tsx");
  for (const token of [
    'siteName:"Linkoteq"',
    'type:"website"',
    'twitter:{card:"summary_large_image",title:aiOgTitle,description,images:[hero]}',
    'twitter: { card: "summary", title: pageTitle, description: pageDescription }',
    '.replace(/</g,"\\\\u003c")',
  ]) {
    assert.ok(knowledgePage.includes(token), `app/knowledge/[slug]/page.tsx missing ${token}`);
  }
});

test("blog, pricing, and about emit truthful escaped JSON-LD without invented pricing, offers, or ratings", () => {
  const cases = [
    ["app/blog/page.tsx", '"@type": "Blog"'],
    ["app/pricing/page.tsx", '"@type": "WebPage"'],
    ["app/about/page.tsx", '"@type": "AboutPage"'],
  ];
  for (const [p, schemaType] of cases) {
    const src = read(p);
    assert.ok(src.includes('type="application/ld+json"'), `${p} missing JSON-LD script`);
    assert.ok(src.includes(schemaType), `${p} missing ${schemaType}`);
    assert.ok(src.includes('"@type": "BreadcrumbList"'), `${p} missing BreadcrumbList`);
    assert.ok(src.includes('siteName: "Linkoteq"'), `${p} missing OpenGraph siteName`);
    assert.ok(src.includes('.replace(/</g, "\\\\u003c")'), `${p} must escape < in JSON-LD`);
    assert.doesNotMatch(src, /aggregateRating|reviewCount|"offers"|priceCurrency|datePublished|dateModified/i, `${p} must not invent offers, ratings, or dates`);
  }
  const support = read("app/contact/support/page.tsx");
  assert.ok(support.includes("robots: { index: false, follow: true }"), "placeholder /contact/support must declare noindex, follow");
  for (const legal of ["app/privacy-policy/page.tsx", "app/terms-of-service/page.tsx"]) {
    assert.ok(read(legal).includes('twitter: { card: "summary", title, description }'), `${legal} missing Twitter metadata`);
  }
});

test("all workbook inputs and outputs descriptions are unique across base and additional catalogs", () => {
  const combinedInputs = [
    ...read("lib/workbooks/catalog.ts").matchAll(/inputs:\s*(?:"([^"]+)"|'([^']+)')/g),
    ...read("lib/workbooks/additional-workbooks.ts").matchAll(/inputs:\s*(?:"([^"]+)"|'([^']+)')/g),
  ].map((m) => (m[1] ?? m[2]).trim().toLowerCase());
  const combinedOutputs = [
    ...read("lib/workbooks/catalog.ts").matchAll(/outputs:\s*(?:"([^"]+)"|'([^']+)')/g),
    ...read("lib/workbooks/additional-workbooks.ts").matchAll(/outputs:\s*(?:"([^"]+)"|'([^']+)')/g),
  ].map((m) => (m[1] ?? m[2]).trim().toLowerCase());
  assert.ok(combinedInputs.length > 100 && combinedOutputs.length > 100);
  assert.equal(new Set(combinedInputs).size, combinedInputs.length, "Combined workbook catalog contains duplicate inputs descriptions");
  assert.equal(new Set(combinedOutputs).size, combinedOutputs.length, "Combined workbook catalog contains duplicate outputs descriptions");
});

test("legal pages escape < in JSON-LD and public hub/tool pages emit consistent Open Graph type and siteName", () => {
  for (const legal of ["app/privacy-policy/page.tsx", "app/terms-of-service/page.tsx"]) {
    assert.ok(read(legal).includes('.replace(/</g, "\\\\u003c")'), `${legal} must escape < in JSON-LD`);
  }
  const websitePages = [
    "app/page.tsx",
    "app/contact/page.tsx",
    "app/news/page.tsx",
    "app/learning/page.tsx",
    "app/learning/workbooks/page.tsx",
    "app/learning/tutorials/page.tsx",
    "app/tools/page.tsx",
    "app/tools/[slug]/page.tsx",
    "app/tools/2d-analysis/page.tsx",
    "app/tools/concrete-beam/page.tsx",
    "app/tools/seismic/page.tsx",
    "app/tools/wind-load/page.tsx",
    "app/tools/wood-design/page.tsx",
  ];
  for (const p of websitePages) {
    const src = read(p);
    assert.match(src, /siteName:\s*['"]Linkoteq['"]/, `${p} missing openGraph.siteName`);
    assert.match(src, /type:\s*['"]website['"]/, `${p} missing openGraph.type website`);
  }
  const cableTray = read("app/learning/cable-tray-support-design/page.tsx");
  assert.match(cableTray, /siteName:\s*'Linkoteq'/, "cable-tray guide missing openGraph.siteName");
  assert.match(cableTray, /type:\s*'article'/, "cable-tray guide must keep openGraph.type article");
  assert.match(read("app/page.tsx"), /twitter:\s*\{[^}]*title:[^}]*description:/, "homepage missing twitter title/description");
});

test("all learning catalog resource titles and summaries are unique", async () => {
  const { learningResources } = await import("../lib/learning/catalog.ts");
  assert.ok(learningResources.length > 100, "learningResources catalog must be populated");
  const titles = learningResources.map((r) => r.title.trim().toLowerCase());
  const summaries = learningResources.map((r) => r.summary.trim().toLowerCase());
  assert.equal(new Set(titles).size, titles.length, "learningResources contains duplicate titles");
  assert.equal(new Set(summaries).size, summaries.length, "learningResources contains duplicate summaries");
});
