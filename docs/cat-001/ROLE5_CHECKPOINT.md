# CAT-001 · Role 5 ownership and acceptance checkpoint

- Executor: ChatGPT exclusive; Antigravity inactive (owner authorization 2026-12-19).
- Canonical source: Linko-teq/linkoteq-modules main 72e116cc1cbb8af07aa41d0efa58c0c4b3097d0d; catalog blob 3879c88546cdf81163f9c4e7b1630b6bc0746695.
- Role 4 evidence: commit 37ee06285fbed4faf8c6ac041a732758a5bd9c5e, PR #3, 37 unique Development Preview candidates. Allowlist slug/title/category/lifecycle only. No status/entitlement promotion.
- Existing module generator and CI kept intact; ci/sync-preview-catalog incorporated in source main. Live post-transfer generator writeback unverified.
- Canonical lifecycle: Released, Beta, Development Preview, In Development, Planned, Unavailable. Unverified is a verification state.
- Existing website base HEAD: a72194bf5bf3a860bd1448868b717f5251be243d. Reconciled historical catalog-chat/tool-access branches; implementation isolated in this new branch.
- Existing issue: module-registry.ts silently returns static snapshot on token/HTTP/payload failure; catalog-chat and module page assume rows independent of freshness.
- Reviewed GPT3 integration rules, GPT4 canonical lifecycle, GPT5 security rules and GPT8 publication/marketing rules.
- Source evidence: Role 1 3D Model Beta, 2D Analysis Beta (customer entitlement under review), importers unverified; Role 2 PDF-to-Model, Reconstruction and Detection In Development; structural labeling lifecycle unresolved. Role 3 evidence pending; Role 6 read-only QA pending.
- Known compatibility gap: Reconstruction documents Core v0.5 against canonical v0.6; no engineering remediation in CAT-001.
- Strict holds: MODULE_PRODUCTION_HOLD active; no merge, deploy, external publication, spending, infrastructure, permission or DB changes. No secret/PII/private workbook export.
- Acceptance: previous 10/10 specialist entry access and 5/5 pinned blob fingerprints; exhaustive specialist manifest remains incomplete. New integration and failure tests pending.
- Next: create sanitized server-only catalog projection + explicit live/stale/unavailable state; route consumers to same projection; isolated failure injection tests; draft PR and post-commit verification.


## Milestone 02 · 2026-12-19 · Draft PR #188 and isolated implementation

- Executor: ChatGPT only; Antigravity inactive (owner authorization).
- Owning branch: `feat/cat-001-unified-catalog-20261219`, prior integration head `211b9d5157c8ef5a061db87df758a0dc6a507e74`. PR: https://github.com/Linko-teq/Main-website/pull/188 (open, draft, unmerged).
- Source packet acknowledged: Role 4 evidence `Linko-teq/linkoteq-modules@37ee06285fbed4faf8c6ac041a732758a5bd9c5e` (PR #3); authoritative main `72e116cc1cbb8af07aa41d0efa58c0c4b3097d0d` with catalog blob `3879c88546cdf81163f9c4e7b1630b6bc0746695`, 37/37 unique eligible candidates, all Development Preview. Source generator/CI untouched; post-transfer automatic writeback unverified.
- ChatGPT independently retrieved 85/85 manifest specialist files (GPT1–GPT10), 5/5 pinned owner-blob references, and 10/10 mandatory Core governance documents: **100/100 GitHub document accesses verified**. This is knowledge accessibility only, not automatic engineering acceptance.
- Implemented versioned sanitized projection `lib/unified-product-catalog.ts`, source-only token access in `lib/unified-product-catalog-server.ts`, reviewed static evidence `lib/unified-product-evidence.ts`, and `GET /api/product-catalog`.
- Current source-sync contract: fetch current main SHA; pin content read to that commit, validate source record count, slugs/IDs, canonical source paths, status, title/category, duplicates and oversized/malformed inputs; export only allowlisted fields. 30s in-process throttling and concurrent request coalescing; last-known-good cache is **process-local only** and cannot guarantee cross-instance recovery.
- Consumer integrations in feature branch: `app/knowledge/linkoteq-modules/page.tsx`, `app/tools/page.tsx`, `app/api/catalog-chat/route.ts` (preserving bilingual search/normalization), `app/admin/access-manager/ProductCatalogHealth.tsx` and `OperationsWorkspace.tsx`, `app/learning/tutorials/page.tsx`; GPT8 and Business Agent consumption rules in `docs/SEO_COMMAND_CENTER.md`. Existing homepage catalog assistant calls updated chat endpoint. Business Agent **external host/knowledge ingestion not verified**; editing website code does not update the hosted agent.
- Product evidence records: 15 static tool/product/Importer entries, 37 private-source module candidates when source authentication and sync succeed. Role 1 3D Model Beta, 2D Analysis Beta (public introduction only; entitlement and solver unverified), importer lifecycle unresolved; Role 2 PDF-to-Model, Reconstruction and Detection In Development, labeling lifecycle unresolved; reconstruction Core v0.5 vs canonical v0.6 compatibility gap unresolved. Role 3 and Role 6 evidence pending. Null lifecycle denotes unresolved status; no invented lifecycle label and no new entitlement.
- First complete CI at `5d7a7739d41fe6f747868afd2b5ade3506ad61de`: CAT-001 run `50523533391` PASS (6/6 tests, typecheck); Command Center `50523533372` PASS (test suite, typecheck, build); Marketing SEO `50523533362` PASS. Extended CAT-001 CI run `50524073527` at `e4cfcda0ab7e417ffb25d826e15535e008fc76a2` PASS (11/11 tests, 0 fail, typecheck). The final tools-index commit `211b9d5` had new CI runs pending at this checkpoint; must read back final status separately.
- Tests include new source rows, updates/stable IDs, duplicate/invalid status/invalid route/malformed/oversized payloads, missing token and HTTP 401/403/404/429/5xx, timeouts, same-process stale recovery, commit pinning, concurrency/throttle, consumer consistency and prior module request workflow.
- Still required: Role 3 product evidence; Role 6 read-only QA packet; independently verified real source synchronization at deployed host; post-transfer source generator writeback; cross-instance durable last-known-good recovery design (if authorized); hosted Business Agent and GPT8 post-release readback; production smoke and customer-entitlement checks, owner release approval.
- Operational holds: `MODULE_PRODUCTION_HOLD` active, `CONSENT_PRIVACY_PUBLISH_GATE` unchanged. No merge, deploy, publication, spending, new automation, infrastructure, permission, DB, workbook, module queue or private repo writes.
- Next exact action: read back final CI for current PR head; obtain independent Role 3/Role 6 packets and owner release approval before any live deployment, then perform authorized end-to-end source/consumer readback.


## Milestone 03 · 2026-12-24 · Antigravity exclusive takeover, main reconciliation & catalog audit

- Executor: Antigravity exclusive (owner-approved handoff 2026-12-21 in PR #188, `Linko-teq/linkoteq-modules` PR #3, and `Linko-teq/linkoteq-structural-core` PR #22; ChatGPT review-only). Prior executor lines in Milestones 01–02 are preserved as historical record and superseded by the 2026-12-21 handoff.
- Exclusive-writer check: verified zero commits, reviews or comments on PR #188, PR #3 or PR #22 since 2026-12-21T15:38Z. Note: `Linko-teq/linkoteq-structural-core` PR #18 Checkpoints 027–028 (Module Factory) still state "CAT-001 remains PAUSED (ChatGPT exclusive)"; left untouched to avoid interfering with Module Factory.
- Prior PR #188 CI readback at `8fc0491a9c81f1352678c334b1d2894d1f1bc672` (2026-12-19): CAT-001 run `50524289183` PASS, Command Center run `50524289222` PASS, Marketing SEO run `50524289272` PASS.
- Reconciled `origin/main` (`a402b8dcd8e5550af8881b3134fc9aa4054e1528`, 2026-12-24) into `feat/cat-001-unified-catalog-20261219` via standard merge commit (no force push), resolving all 5 conflicts cleanly:
  - `lib/module-registry.ts`: preserved fail-closed `moduleCatalog()` / `moduleRows()` backed by `unifiedCatalog()`, returning `available: false`.
  - `app/api/catalog-chat/route.ts`: preserved `unifiedCatalog()`, `selectCatalogItems()`, `X-Catalog-Revision`, `X-Catalog-Synchronization`, and `Cache-Control: no-store, max-age=0` (no unverified preview URLs), while enriching module records with `engineeringReadiness` and `calculationsDisabled` from `lib/linkoteq-modules/readiness.ts`.
  - `app/knowledge/linkoteq-modules/page.tsx`: preserved `main`'s classified `MODULE_READINESS_RECORDS` UI (`VALIDATED`/`BETA`/`INCOMPLETE`, `noindex, nofollow`, canonical categories) and added explicit CAT-001 sync metadata (state, last successful sync, source revision, upstream candidate count vs classified route count).
  - `app/admin/access-manager/OperationsWorkspace.tsx`: kept `main`'s collapsible `<details>` layout and mounted `<ProductCatalogHealth />` for owner non-employee non-preview views; enhanced `ProductCatalogHealth.tsx` to display `state.error`, separate tool/module counts, and the process-local cache caveat.
  - `app/learning/tutorials/page.tsx`: preserved `main`'s PR #221 native playback, anchors, workbook links, related articles and social links, alongside the CAT-001 `unifiedCatalog()` sync status note.
- Catalog & live-site reconciliation (2026-12-24):
  - `Linko-teq/linkoteq-modules` `main` (`72e116cc1cbb8af07aa41d0efa58c0c4b3097d0d`): `catalog.json` has **37** unique records, all `status: "preview"`.
  - `Linko-teq/Main-website` `main` (`a402b8dc`): **48** entries in `MODULE_READINESS_RECORDS` (`21 VALIDATED`, `27 BETA`, `0 INCOMPLETE`) — **47** top-level slug routes + **1** nested variant (`beam-ledge/csa`). **10** Module Factory modules exist ONLY in `Main-website` and are NOT yet in `linkoteq-modules/catalog.json`: `bracket-corbel`, `composite-section-moment-curvature`, `concrete-beam-selection-table`, `effective-concrete-stiffness-for-sap`, `footing-soil-stress-sliding-and-uplift`, `footing-with-pier`, `live-loads-on-buried-structures`, `retaining-wall-checks`, `slab-on-grade`, `steel-and-aluminum-member-capacity-archive-1`. Queue (`docs/learning/linkoteq-modules-queue.json`) has **202** entries (49 with `existingPage`).
  - `Linko-teq/Linkoteq_Excels` `main` (`0bc32e83`): **195** total files (**141** Excel/macro files). `Main-website` `lib/workbooks/`: **139** unique workbook IDs (14 base + 125 additional), **139/139** present in live `sitemap.xml`.
  - Live `https://www.linkoteq.com` checks: `GET /linkoteq-product-catalog.json` → **HTTP 404** (referenced by `knowledge/gpt8/skills/marketing-operations/SKILL.md:47`, contract mismatch vs `GET /api/product-catalog`); `GET /api/product-catalog` → **HTTP 404** (PR #188 not deployed); `sitemap.xml` → **254** unique URLs (**0** preview module URLs); `robots.txt` → HTTP 200; `llms.txt` → HTTP 200.
  - Zero file overlap with ChatGPT Role 5 draft PR #217 (`fix/seo-001-indexing-recovery-20261222`, left untouched).
- Local verification on merged working tree (Node v22.23.5):
  - `npm run validate:prepush -- --extra`: **PASS** (`npm ci` 11.0s, `npm run typecheck` 24.0s, `npm run test:modules` **515/515 PASS**, `npm run test:marketing-seo` **4/4 + 3/3 + validators PASS**, `npm run build` 70.6s).
  - `node --test tests/cat-001-catalog.test.mjs tests/module-lifecycle.test.mjs`: **11/11 PASS**, 0 fail.
  - `npm run test:command-center`: **240/240 PASS**, 0 fail.
- Remaining release blockers (unchanged / newly observed):
  1. **37-vs-48 upstream/website module drift**: coordinate owner-approved source-repo synchronization of the 10 Module Factory modules (no unauthorized writes to `linkoteq-modules/catalog.json` while `MODULE_PRODUCTION_HOLD` is active).
  2. **Contract mismatch**: `knowledge/gpt8/skills/marketing-operations/SKILL.md` references `/linkoteq-product-catalog.json` (404), whereas PR #188 defines `GET /api/product-catalog` (404 until deployed).
  3. No independently verified deployed real-source sync or post-transfer source generator writeback.
  4. Persistent cross-instance last-known-good cache not implemented (current cache is process-local only; no DB/infra changes permitted without owner approval).
  5. Role 3 product evidence packet and Role 6 independent read-only QA packet remain outstanding.
  6. External Business Agent host knowledge ingestion, GPT8 production readback, customer entitlement and live engineering functionality remain unverified.
  7. Reconstruction Core v0.5 documentation vs canonical Core v0.6 compatibility gap remains unresolved.
  8. Owner approval + independent post-release readback required before lifting `MODULE_PRODUCTION_HOLD`.
- Operational holds: `MODULE_PRODUCTION_HOLD` and `CONSENT_PRIVACY_PUBLISH_GATE` remain **ACTIVE**. No merge to `main`, production deploy, external publication, spending, credential/permission/DB changes, or edits to `linkoteq-modules/catalog.json`, `Linkoteq_Excels`, or engineering formulas.
- Next exact action: verify GitHub Actions CI green on the pushed merge commit for PR #188; await owner resolution of 37-vs-48 source sync, `/linkoteq-product-catalog.json` vs `/api/product-catalog` contract alignment, Role 3/Role 6 packets, and release authorization.


## Milestone 04 · 2026-12-24 · Independent Role 6 QA packet, 37-vs-48 exact reconciliation & credential audit

- Executor: Antigravity exclusive (continuing from Milestone 03 `dd66af15`, which passed all 4 GitHub Actions workflows — `51573472932`, `51573472892`, `51573472972`, `51573473508` — and Vercel Preview `3qQax4xFKFsZMzLiKYBpaX2Gx64z`, `mergeable_state: clean`).
- **Independent Role 6 Read-Only QA Packet (2026-12-24, zero file writes):**
  - Verdict: **CONDITIONAL PASS (Code & Tests)** / **BLOCKED (Production Release)**.
  - Verified PASS: strict allowlist sanitization in `lib/unified-product-catalog.ts`; six canonical lifecycle states preserved (`Released`, `Beta`, `Development Preview`, `In Development`, `Planned`, `Unavailable`, or `null`; `unverified` isolated to `entitlement`/`liveVerification`); no false entitlement/access grants; explicit `live`/`stale`/`unavailable` states, commit pinning, failure injection, and process-local cache caveat; consumer consistency across `/api/product-catalog`, `/api/catalog-chat`, `lib/module-registry.ts`, `app/knowledge/linkoteq-modules/page.tsx`, `app/learning/tutorials/page.tsx`, `app/tools/page.tsx`, and `ProductCatalogHealth.tsx`.
  - Minor QA notes recorded: (a) `app/knowledge/linkoteq-modules/page.tsx` uses `revalidate = 900` vs `force-dynamic` on API routes (up to 15m sync display lag); (b) `app/learning/tutorials/page.tsx` retains the owner-merged PR #221 Beta link to `/knowledge/linkoteq-modules/live-loads-on-buried-structures` (permitted educational reference with Beta disclosure; linking, indexing, entitlement, and production readiness remain separate).
- **Exact 37-vs-48 Reconciliation (11-record delta explained):**
  - Authoritative private source (`Linko-teq/linkoteq-modules/catalog.json` @ `72e116cc`): **37** unique top-level module slugs (all `status: "preview"`).
  - Website classified registry (`Main-website/lib/linkoteq-modules/readiness.ts` `MODULE_READINESS_RECORDS` @ `a402b8dc`): **48** unique records = **37** matched with upstream + **10** top-level Module Factory additions (`bracket-corbel`, `footing-with-pier`, `retaining-wall-checks`, `slab-on-grade`, `effective-concrete-stiffness-for-sap`, `concrete-beam-selection-table`, `live-loads-on-buried-structures`, `composite-section-moment-curvature`, `footing-soil-stress-sliding-and-uplift`, `steel-and-aluminum-member-capacity-archive-1`) + **1** nested regional variant (`beam-ledge/csa`). **0** records exist only in upstream.
- **Runtime Credential Binding Audit (read-only metadata, zero secrets exposed):**
  - Antigravity VM currently has only GitHub (`gh` + scoped GitHub tokens) and `$VERCEL_TOKEN` bound.
  - Vercel project `main-website` (`prj_qLUl4n2dzoBVfGlUxTbDn1FL4YoI`) has `WORKBOOK_GITHUB_TOKEN` and `SUPABASE_SERVICE_ROLE_KEY` bound to **`production` only** (NOT `preview`, NOT Antigravity VM), and `MODULE_CATALOG_READ_TOKEN` is not set.
  - GSC, GA4, GBP, and LinkedIn credentials are not bound on Vercel `main-website` or Antigravity VM; they reside in Supabase Edge Functions (`seo-weekly-report`, `news-manual-publish`) / Windsor.ai connectors.
  - Vercel Preview deployments are protected by Vercel SSO (`HTTP 302 -> vercel.com/sso-api`), so unauthenticated external HTTP checks cannot hit preview JSON/HTML directly without SSO session or bypass token; local production-build smoke tests were used instead.
- **Additional SEO fix in PR #188:** added `openGraph` and `twitter` metadata to `app/learning/tutorials/page.tsx` (avoiding overlap with PR #225).
- **Remaining release blockers:** `MODULE_PRODUCTION_HOLD`, `CONSENT_PRIVACY_PUBLISH_GATE`, 37-vs-48 upstream source sync decision, `/linkoteq-product-catalog.json` vs `/api/product-catalog` contract alignment, Role 3 product evidence, deployed real-source sync verification, cross-instance cache decision, external Business Agent / GPT8 post-release readback, and Core v0.5/v0.6 compatibility note.


## Milestone 05 · 2026-12-25 · Main reconciliation (1c736b6), 37-vs-56 drift, /linkoteq-product-catalog.json alias & daily SEO baseline

- Executor: Antigravity exclusive (owner-approved 2026-12-21 handoff on PR #188, `Linko-teq/linkoteq-modules` PR #3, and `Linko-teq/linkoteq-structural-core` PR #22; ChatGPT review-only). Verified zero competing commits, reviews, or comments on PR #188 (`073a58ee`), PR #3 (`37ee0628`), or PR #22 (`83f72f5c`) since Milestone 04. Note: `Linko-teq/linkoteq-structural-core` PR #18 Checkpoints 027–036 (Module Factory) retain historical boilerplate noting CAT-001 paused; left untouched to avoid interfering with Module Factory.
- Reconciled `origin/main` (`1c736b604e472607deaad3f7894d1b29bd38dc29`, PRs #226–#236) into `feat/cat-001-unified-catalog-20261219` cleanly via standard merge commit (zero conflicts, no force push). No file overlap with ChatGPT Role 5 draft PR #217 (`fix/seo-001-indexing-recovery-20261222`) or Antigravity SEO draft PR #225 (`fix/daily-seo-h1-og-20261224`).
- **Authorized CAT-001 fixes applied on PR #188:**
  - Added `app/linkoteq-product-catalog.json/route.ts` re-exporting `dynamic` and `GET` identically from `app/api/product-catalog/route.ts` (aligns with `knowledge/gpt8/skills/marketing-operations/SKILL.md:47` and `ANTIGRAVITY_DAILY_SEO.md:35`, and avoids `robots.txt` `Disallow: /api/` without duplicating projection logic or exposing private fields).
  - Resolved Role 6 QA minor note (a): updated `app/knowledge/linkoteq-modules/page.tsx` from `export const revalidate = 900;` to `export const dynamic = "force-dynamic";` so sync state stays aligned with API endpoints.
  - Updated `docs/SEO_COMMAND_CENTER.md`: documented `/linkoteq-product-catalog.json` alias, updated Role 6 QA verdict (`CONDITIONAL PASS (Code & Tests) / BLOCKED (Production Release)`), and documented the `scripts/sync-catalog-observation.mjs` (PR #232) revision-header distinction (`x-linkoteq-catalog-revision` 16-hex SHA-256 of `Main-website/lib/linkoteq-modules/catalog.ts` vs PR #188's `X-Catalog-Revision` 40-hex `linkoteq-modules` commit SHA).
  - Extended `tests/cat-001-catalog.test.mjs` with route-parity, `Cache-Control: no-store`, `force-dynamic`, and repeated-identical-run idempotency regression tests.
- **Exact 2026-12-25 Inventory & Cross-Repo Reconciliation:**
  - `Linko-teq/linkoteq-modules` `main` (`72e116cc`): `catalog.json` has **37** unique top-level slugs (all `status: "preview"`).
  - `Linko-teq/Main-website` `main` (`1c736b60`, deployed live on Vercel `dpl_8RTWfg8bAT69bPR68ygLBuzxeYi4`): `MODULE_READINESS_RECORDS` has **56** unique entries (**21 `VALIDATED`**, **35 `BETA`**, **0 `INCOMPLETE`**) = **37** matched upstream + **1** nested regional variant (`beam-ledge/csa`) + **18** top-level Module Factory additions (**0** upstream-only).
    - **8 newly added since Milestone 04 (`a402b8dc` → `1c736b60`):** `unreinforced-concrete-slab-on-ground` (PR #226), `concrete-section-and-material-variables` (PR #227), `concrete-corbel-design-and-detailing` (PR #228), `straight-bar-development-length` (PR #229), `steel-plate-compression` (PR #230), `shelf-angle-support-checks` (PR #231), `equal-leg-angle-bending` (PR #234), `nbcc-2005-basic-snow-and-drift` (PR #236).
  - `docs/learning/linkoteq-modules-queue.json`: **202** entries (**57** built/linked / **56** integrated routes, **119** remaining eligible, **9** blocked, **6** scope review, **12** Stage 6 restricted-license hold per Checkpoint 036).
  - `Linko-teq/Linkoteq_Excels` `main` (`0bc32e83`): **195** total files, **141** Excel/macro files (`23 xlsx`, `111 xls`, `6 xlsm`, `1 xla`). `Main-website` `lib/workbooks/`: **139** unique workbook IDs (14 base + 125 additional), **139/139** in live `sitemap.xml`.
  - Live `https://www.linkoteq.com` probes (2026-12-25): `robots.txt` HTTP 200 (`Disallow: /api/`); `llms.txt` HTTP 200; `sitemap.xml` HTTP 200 (**254** unique URLs, **0** preview module URLs); `/api/catalog-chat` HTTP 200 (**202** items: 7 tools [2 released, 4 beta, 1 unverified], 139 workbooks, 2 tutorials, 17 articles, **37** modules matching upstream only — 19 extra website modules absent); `/linkoteq-product-catalog.json` HTTP 404 (not deployed until PR #188 merges); `/api/product-catalog` HTTP 404 (not deployed until PR #188 merges).
- **Live 254-URL SEO Crawl Baseline (2026-12-25):**
  - **254/254** sitemap URLs HTTP 200; 0 redirects, 0 `noindex` in sitemap, 0 missing title/description/canonical/lang, 0 duplicate titles/descriptions, 0 `<img>` without `alt`.
  - All **8** newly added Module Factory routes return HTTP 200 with `robots: noindex, nofollow` and are absent from `sitemap.xml`.
  - All **8** non-image internal links outside `sitemap.xml` return HTTP 200 (0 broken links).
  - Open defects pending PR #225 / PR #188 / PR #217: 7 blog posts with 2 `<h1>` tags (PR #225); 3 sitemap URLs missing OG tags (`/blog`, `/pricing` in PR #225; `/learning/tutorials` in PR #188); 3 non-sitemap pages missing metadata/canonical (`/about`, `/contact/support`, `/knowledge/documentation` in PR #225); 92 missing `og:image` & 95 missing JSON-LD (learning guides/workbooks covered in PR #217); `/pricing` has 0 SSR inbound links from sitemap pages (`<linkoteq-header>` is JS-rendered; `app/page.tsx` footer omits `/pricing`).
  - Two published blog posts link to `noindex, nofollow` Beta modules with `"Try the Calculator →"` (`composite-section-moment-curvature`, `live-loads-on-buried-structures`) — flagged for GPT8 editorial disclosure review (no direct DB edits or date changes).
- **External Integrations & Credentials Status (zero fabricated zeros):**
  - Available: GitHub (`gh` + scoped org tokens), `$VERCEL_TOKEN` (read-only metadata verified), public HTTPS probes.
  - Unavailable in Antigravity VM: GSC API / URL Inspection, GA4, GBP, LinkedIn, Supabase DB (`seo_page_reviews`, `seo_action_items`, `catalog_sync_observations`), `WORKBOOK_GITHUB_TOKEN` (production-only on Vercel), `MODULE_CATALOG_READ_TOKEN` (unset), hosted Business Agent / GPT8 production readback.
- **CAT-001 Acceptance Criteria Progress:**
  - [x] Authoritative handoff & exclusive ownership verified (PR #188, #3, #22; no competing writer)
  - [x] Sanitized allowlist projection, 6-state lifecycle taxonomy, fail-closed `live`/`stale`/`unavailable`, commit pinning, failure injection, and idempotency tests
  - [x] Unified route alias `/linkoteq-product-catalog.json` aligned with `/api/product-catalog` and `robots.txt`
  - [x] Independent Role 6 read-only QA packet (`CONDITIONAL PASS` code/tests, minor note (a) resolved)
  - [ ] Upstream source sync decision for 37-vs-56 drift (18 Module Factory + 1 nested `beam-ledge/csa`)
  - [ ] Revision-header alignment decision vs `scripts/sync-catalog-observation.mjs` (PR #232)
  - [ ] Role 3 drawing/BIM product evidence packet
  - [ ] Deployed real-source sync verification, cross-instance cache decision, hosted Business Agent/GPT8 readback, and Core v0.5/v0.6 compatibility note
  - [ ] Owner release approval before lifting `MODULE_PRODUCTION_HOLD` or `CONSENT_PRIVACY_PUBLISH_GATE`
- **Holds preserved:** `MODULE_PRODUCTION_HOLD` and `CONSENT_PRIVACY_PUBLISH_GATE` remain **ACTIVE**. No merge to `main`, production deploy, external publication, spend, DB/credential/permission changes, or edits to `linkoteq-modules/catalog.json`, `Linkoteq_Excels`, or engineering formulas.
- **Next exact action:** verify GitHub Actions CI green and Vercel Preview READY on the pushed Milestone 05 SHA; await owner decisions on 37-vs-56 source sync, PR #232 revision-header alignment, Role 3 evidence, runtime credential bindings for Command Center/GSC/GA4, and release authorization.



