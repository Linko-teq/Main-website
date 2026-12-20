# Repository transfer audit · 20 December 2026

**Overall PARTIAL PASS.** This is a public, sanitized checkpoint for Role 5. Private repository inventories, owner identities, credential details and private data are excluded.

## Evidence and limits

| Area | Result | Evidence |
| --- | --- | --- |
| GitHub inventory | PARTIAL PASS | 23 visible organization repositories, none archived, all default to main. 20 former paths resolved to the same repository ID. Three old names returned 404. Six repositories still listed on the personal account were left unchanged. Archive flags do not establish active use. |
| Source | PARTIAL PASS | Only two repositories had indexed code search. Searched for old owner, deployment hosts, GitHub API and submodules. Read 34 root files across the remaining repositories, then checked a Markdown file at the latest commit of the remaining repository. No full checkout due to TLS verification failure. |
| Command Center | PARTIAL PASS | Scanned 165 website files for owner and deployment references, including 37 admin UI files, 51 admin routes, 32 Command Center library files and 30 workflows. Checked owner guard, no-store reads and identity validation. The live admin shell returned 200 but denied the current session. Dashboard buttons, forms, CRM, media changes and authenticated probes still require role-authorized testing. |
| Main website | PASS for release checks below | Existing Next.js project, GitHub repository ID 1325830788, branch main. Initial production commit 6d5db42359bf9bd97904dc12de950c011f88e004 matched GitHub. |
| Public routes | PARTIAL PASS | Homepage and 251 additional sitemap routes returned 200 via provider fetch. Sitemap and robots returned 200. Apex redirected to www with 308. Wood and beamconcrete redirected with 307 to working tool pages. www, discovery, timesheet, 3dmodel, wind, seismic, wsection, snow and steel returned 200. Status checks do not demonstrate interactive behavior, external link integrity or anonymous access. |
| Vercel | PARTIAL PASS | 22 projects and latest production records checked. 21 commits resolved against the corresponding current repositories. At intake there were three canonical owner records, 18 historical personal owner records and one without a repository name. Git settings confirmed the canonical main website link. Discovery and Timesheet still displayed the personal owner despite canonical production commits. No disconnections. Current Git settings, authorization, env scope, webhooks and build triggers were not visible for all projects. |
| Render | PASS for mapping | All three services use organization sources. Preview importer fcd658e2, importer 6654d7c2 and steel 0f519f62 reported live. Existing non-main importer branches retained. |
| Supabase | PARTIAL PASS | Both projects reported healthy. One project had zero old owner paths in public function bodies, views, defaults or two active cron definitions. Connection Health function active. Second project SQL and table reads failed. Storage contents, auth settings and row data were not certified. |
| Security and automation | PARTIAL PASS | No grants, credentials, schedules or database state changed. GitHub connector selection covered both accounts. Independent PAT, OAuth, webhook signing, other app installations and actual factory scheduling remain unverified. |
| Other product sources | FAIL | Two detection workflows and a pinned 3D dependency with lockfile still reference the former owner. The existing pinned revision resolves at the organization. These require separate repository write scope. Historical articles and active factory files remain unchanged. |

## Release evidence

- #195 tightened independent GitHub and Vercel identity checks in lib/command-center/probe.ts, added tests in tests/command-center-connection-health.test.mjs, corrected AGENTS.md and switched app/knowledge/[slug]/page.tsx to the verified local JPEG. Local tests 12/12. Command Center checks 50683925280 and preview succeeded at 710fee8a7462d4ed6231e91140940f701aad9476. Squash cdc977a117076432b60196bfc1372273704761e1 deployed as dpl_J1ijNzTxgzZmds8NScDooXNhgmQT. Production markup and JPEG response verified.
- #196 addresses legacy database-sourced covers during rendering and two calculator source links. The original citation revisions were preserved. Files include `lib/editorial-cover.ts`, `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, `app/blog/[slug]/article-client.tsx`, `lib/news-feed.ts`, `lib/tool-discovery.ts`, `tests/command-center-canonical-github.test.mjs`. Local tests 13/13. Command Center checks 50684633814, Marketing SEO acceptance 50684633952 and preview passed on 5f5466dedab4310f0ace61816412559aaca1b9cb. Squash 6e18855443003a35c8ad8086c320801c9a575366 deployed as dpl_Agot8E7rT3UfqhbveX6m6RiZrtHF. Production verification returned HTTP 200 and no former owner path on all six affected pages. Both images returned their expected MIME types.

- https://www.linkoteq.com/blog
- https://www.linkoteq.com/knowledge/ai-structural-engineering
- https://www.linkoteq.com/news
- https://www.linkoteq.com/tools/snow-load
- https://www.linkoteq.com/tools/w-section
- https://www.linkoteq.com/blog/seven-checks-before-trusting-a-converted-structural-model

Seven historical article pages with source citations were retained. 

## Resume and rollback

Recheck current main, active branches and factory ownership before any further work. Keep CAT-001 #188 separate and preserve MODULE_PRODUCTION_HOLD, beta classification and indexing gates. Verify the owner-only connection panel, review provider Git settings and run a complete checkout scan with trusted transport. Confirm project identity and branch before considering reconnection. Require owner approval for any access changes.

For a regression, revert the affected squash commit in a new branch, run the same checks and merge via PR. Verify the production alias and corresponding pages. For urgent rollback use the previous verified deployment only after checking for intervening releases. No database rollback is required.
