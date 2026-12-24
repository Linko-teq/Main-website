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
| Vercel | PARTIAL PASS | 22 projects and latest production records checked. 21 commits resolved against the corresponding current repositories. At intake there were three canonical owner records, 18 historical personal owner records and one without a repository name. Git settings confirmed the canonical main website link. Discovery and Timesheet still displayed the personal owner despite canonical production commits. The 3D Model link was later refreshed with owner approval. Current Git settings, authorization, env scope, webhooks and build triggers were not visible for all projects. |
| Render | PASS for mapping | All three services use organization sources. Preview importer fcd658e2, importer 6654d7c2 and steel 0f519f62 reported live. Existing non-main importer branches retained. |
| Supabase | PARTIAL PASS | Both projects reported healthy. One project had zero old owner paths in public function bodies, views, defaults or two active cron definitions. Connection Health function active. Second project SQL and table reads failed. Storage contents, auth settings and row data were not certified. |
| Security and automation | PARTIAL PASS | No grants, credentials, schedules or database state changed. GitHub connector selection covered both accounts. Independent PAT, OAuth, webhook signing, other app installations and actual factory scheduling remain unverified. |
| Other product sources | PASS for the identified paths | The two detection workflows and the pinned 3D dependency and lockfile now use the organization. Historical article citations and factory files were preserved. |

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

## Follow-up after the 3D Model reconnect

- Detection PR #3 merged at 176cb2081e8afd60a7d2086474fd745732403cd6. Trigger 50696397925 and downstream queue 50696416131 succeeded. The manual preparation workflow received static checks only.
- 3D Model #19 restored the pinned private dependency build. After reconnecting the existing project, #20 produced an automatic preview and a Git production deployment at 359b3122ca2863bb6c7152982826e0057455b019. The domain and client script returned 200. All 244 PR tests passed.
- Vercel reported 17 Git-linked projects out of 22. Two links were canonical, two mapped to repositories still on the personal account, and 13 used the prior owner for six transferred repositories. The remaining five did not appear in the Git-linked list. A missing link alone does not show a deployment fault.
- The six primary targets below matched GitHub repository IDs, app selection and current main commits. HTTP checks validate page availability only. The seven additional projects for Discovery, Timesheet and Wind require separate usage review. Do not assume they are redundant.

| Primary target | Canonical repository | Production commit | HTTP |
| --- | --- | --- | --- |
| discovery.linkoteq.com | Linko-teq/customer-discovery-platform | d85cccc51965070402e17935ff187da1aef37075 | 200 |
| timesheet.linkoteq.com | Linko-teq/timesheet | d95567c2198eb9b7dc4bf91689ef05d3fd579822 | 200 |
| linkoteq-2d-analysis.vercel.app | Linko-teq/2D-Analysis | f132384b561fde1272eb47ad6e12e8222dd6d092 | 200 |
| wind.linkoteq.com | Linko-teq/wind-calculator | 142cc13e91d1b2096b24898e8471f81284224c42 | 200 |
| wsection.linkoteq.com | Linko-teq/steel-verification | 0f519f62e01aaeb73430686b0e1ce260ac5f6bdf | 200 |
| snow.linkoteq.com | Linko-teq/Snow-Calculator | 7fa9316615192c2369ef504485066dfb4f1d6713 | 200 |

### Alternate deployments

The four alternate Wind projects and the alternate Timesheet project returned 200 at their default aliases. For the two alternate Discovery projects, all six aliases returned 404 at the root despite READY status. The primary Discovery domain returned 200. All three target the same revision, but only the primary project reported the Next.js framework and a Next.js build. The indexed website search found no references to the six failing aliases. This does not establish whether external clients use them. No alternate project was repointed or removed.

The six primary projects are already selected by the existing Vercel GitHub App. Reconnecting their Git links does not require distributing a private dependency credential. Retain project-specific secret scope.

## Six authorized production Git connections · 2026-12-20

**PASS for configuration and availability.** Vercel Git settings and deployment context now agree on Linko-teq for all six primary projects listed above. Each Production environment tracks main. The existing GitHub App was used without new grants or tokens. All six existing production deployments remained READY with unchanged IDs and matched the respective GitHub main revisions. Each primary URL returned HTTP 200 with the expected page title.

Project IDs, teams, domain lists, frameworks, Node settings and metadata for 12 environment variable records matched the pre-change snapshot. No secret values were decrypted or compared. No production release or new Git event was initiated to test these six links. Verify automatic deployment on the next authorized change by matching the Git-triggered deployment SHA to the merged revision and checking the production alias.

The updated inventory has eight canonical links including the main website and 3D Model, seven alternate projects with former owner links and two personal repository links. Five projects were absent from the Git-linked list. No alternate project was changed.

## Discovery automatic deployment verification

Discovery PR #7 added deployment guidance only. Vercel generated preview dpl_2pTp5ZH9LKXiek2zMRaj2UfLVfJS and Git production deployment dpl_66yAXjMcMwCcw6XQ6oGEuhQsVCnB at da0accd8a9e79bf7cae2f84321e08f631f1977cc. The primary alias matched. The homepage and survey returned 200. The production Git trigger passed. A separate pre-existing workflow failed on push. Survey persistence is tracked separately in Discovery draft #8. HTTP checks do not certify response storage. No live survey records were created. The other five primary connections still require a new Git event for end-to-end verification.

## Resume and rollback

Recheck current main, active branches and factory ownership before any further work. Keep CAT-001 #188 separate and preserve MODULE_PRODUCTION_HOLD, beta classification and indexing gates. Verify the owner-only connection panel, review provider Git settings and run a complete checkout scan with trusted transport. Confirm project identity and branch before considering reconnection. Require owner approval for any access changes.

For a regression, revert the affected squash commit in a new branch, run the same checks and merge via PR. Verify the production alias and corresponding pages. For urgent rollback use the previous verified deployment only after checking for intervening releases. No database rollback is required.

## Git verification · 21 December 2026

This checkpoint supersedes the earlier pending list.

- Linko-teq/customer-discovery-platform #8 head a7934d83ea7f1715266176a60315dfaa800b2c9f merged 654247165dcb5b19d49e017c11dfd86d2e6b9351 · production dpl_ExHGZXxN4yxXhA1jx8i1WGpPPDwm READY HTTP 200 alias confirmed discovery.linkoteq.com.
- Linko-teq/Snow-Calculator #18 head ac2fd6fb5fbe23c94905746a6a877af6f94a54f2 open · preview dpl_7gzTZuAfZ8U3rjznz1jHWpRMzYCZ READY HTTP 200.
- Linko-teq/steel-verification #10 head 2fc4bf4e7c516a76106bd5bec786ae89f4982bea open · preview dpl_AXoVf4RKn8sXwZYKuGRGd4a76v3e READY HTTP 200.
- Linko-teq/wind-calculator #7 head e3ce5afe53b7e71c62643f795a6a01e764594a44 merged 7b6bf794d8c6903dd534b8bfc36d12ac1fd12948 · production dpl_9R2fsqkw5Tiny27p9Gw5uVVtr5in READY HTTP 200 alias confirmed wind.linkoteq.com.
- Linko-teq/2D-Analysis #5 head 4901a4a1276061e7c2873ef2474f78fb5741568a open · preview dpl_739AsNtvj4zPBsU8nf7hYFZxcwfy READY HTTP 200.
- Linko-teq/timesheet #8 head d9f0be0c183d76f01b93ef6eecff49271fabd3bb merged 7dce898c32f162861acb58ce5424e6b71eb6d242 · production dpl_BSNVkR8b2yW534MdDa77CyUeVPch READY HTTP 200 alias confirmed timesheet.linkoteq.com.

Discovery #8 now requires successful storage before confirmation. Seven local synthetic checks passed. Dashboard metadata confirmed RLS, anonymous INSERT and the required JSONB response field. No live submissions or customer records read. The existing patch-survey-submit.yml push workflow fails parsing. Do not activate its direct push. The production storage path still needs an approved end-to-end test.

Snow and Steel failed Actions runs 50733290961 and 50733297661 at the second checkout in .github/workflows/core-compatibility.yml. Both use the former personal owner and lack an explicit cross-repository credential. Target Linko-teq/linkoteq-structural-core on main. Verify least privilege before retry. Wind and Timesheet also triggered auxiliary builds. No settings changed. Local Command Center regression suite passed 13/13. Local 2D lint and tests unavailable because the Git mirror required authentication after the trust chain was resolved. Follow the rollback procedure above.

Discovery /survey returned 200 and its deployed script includes the submit control and /api/survey. GET /api/survey returned 405 as expected for POST only. Push workflow run 50733764831 failed independently of the successful Git deployment. Roll back to the prior Discovery deployment listed above only if necessary, as it lacks working form submission.

Wind #7 passed all five preview statuses. Timesheet #8 passed both preview statuses. 2D #5 passed Vercel preview but remains open pending project-required Vitest and ESLint. No change to release classifications, engineering code or automation settings in these PRs.

## Core checkout follow-up · 21 December 2026

**FAIL for compatibility, PASS for preview delivery.** Each draft changes only the checkout owner in `.github/workflows/core-compatibility.yml`. The workflow schedule and permissions are unchanged.

- Linko-teq/Snow-Calculator #19 at 033afeda485511aaa629bd78fbaf19445268c4be. Run 50735156840. Git preview dpl_3sQ1C1BcmrrAAee3GbudKqyjGdxH HTTP 200.
- Linko-teq/steel-verification #11 at e36d37bf3bd8243127fb2836db4eab66e0f6a5f4. Run 50735158376. Git preview dpl_HFLciGQUNUVebGHMpnDfJPrCTcZq HTTP 200.

Both runs checked out the application and then reported Repository not found at the canonical Core checkout. The target main branch was independently readable by the audit account. The compatibility script did not run. Other PR workflows passed. No production change. Both documentation PRs remain blocked too. Obtain owner approval before providing read access, then verify both PR heads and refresh the documentation branches after the fix lands. To abandon the change, close the drafts. No production rollback required.

## Verified Core access after remediation · 21 December 2026

This supersedes the previous checkout failure. The owner confirmed secret setup. Only the second checkout uses the read credential, with persistence disabled. Runs 50736173340 and 50736174189 passed on retry. Successful checkout proves read access. It does not independently certify token scope or expiry. No engineering code or schedules changed. The documentation branches were refreshed with the corresponding main commit.

- Linko-teq/Snow-Calculator #19 head 46f75f983a00ca1faab6e641e097379c22369142 · merged 6138fc522f4b43b74b15c3c0480b9d9815ab0e8d · dpl_Fs88ZV52ZxS9bLseTAgYHNYJUdYb · snow.linkoteq.com HTTP 200 · push checks SEO and social baseline success, Canonical Core compatibility success, Production Quality Gate success.
- Linko-teq/Snow-Calculator #18 head ae7c39e5b027d1123436d17c18f837ea4a416116 · merged d2eef4011d6935fac078a5db530a31d24397228b · dpl_BoLwjveFMrWz1NTBfdE85iQm16PZ · snow.linkoteq.com HTTP 200 · push checks Canonical Core compatibility success, SEO and social baseline success, Production Quality Gate success.
- Linko-teq/steel-verification #11 head bdf3e1ca438496295cbef4c82ad98ffc57cffc05 · merged a0ec64b6f2f31c7eac4cab2b75aa7940eb1cf05a · dpl_C5txKzjwdaGAoaEAmP9QgNpsHuyB · wsection.linkoteq.com HTTP 200 · push checks SEO and social baseline success, Canonical Core compatibility success, ci success.
- Linko-teq/steel-verification #10 head 1ece6e172351079349460cc5eff389de753ca9c7 · merged 30d4e7dddce3d7ac6a091ed035cc0ee5e0148876 · dpl_CJNQaGDawiLfadh6rCrCDLppQkr9 · wsection.linkoteq.com HTTP 200 · push checks Canonical Core compatibility success, SEO and social baseline success, ci success.

For rollback, revert the affected squash commit via a tested PR. Reverting the checkout restores a known failure. For an urgent site regression, verify and promote the previous working deployment in the same project. Keep the shared credential in place for unaffected consumers. 2D #5 remains separate pending local test and lint access.

## Command Center interface · 21 December 2026

PR #205, head 3554aecfda0670bf126fa4d40602c7cb73f18261, merged cf94f7420d95bfaf0b5e2f7897850c4a296f5343. Git deployment dpl_CQ4v65sNjPybWgJaKEWPJACk1zod reached READY with the production alias. The admin route and updated shared chunk returned 200. Preview and production served the same disclosure chunk. PR checks passed. Local regression suite passed 13 tests. Simulated UI checks covered five independent disclosures, retained failed results and employee and preview restrictions. Owner-only end-to-end verification remains pending. This UI change does not resolve provider configuration or quota issues. Revert the squash via a checked PR if needed.

## Provider routing · 21 December 2026

PR #207 head 76ad458b00025e4983a76f68367a4f8023151148 passed Command Center checks and preview. Merge bf6ca31c5bd229e3a156f27e4c205abdc941c377 reached production on dpl_6smvfZfa9sk3WtpeHXWM6yhRfnB1. The admin page and new client chunk returned HTTP 200 on the production alias. Direct API reads, production build metadata, publisher account checks and Windsor image action discovery are separate. No write test. The deployed publisher source matched the code used in the simulated integration test with five mock reads and zero writes. Fifteen local tests passed. Owner-session provider outcomes, posting rights and video delivery remain unverified. No new credentials or permissions. Revert via a tested PR if necessary.
