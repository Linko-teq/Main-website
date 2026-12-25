# SEO-001 — Antigravity daily SEO operating contract

Status: PROPOSED for owner review; this document is an implementation handoff for the **existing** daily SEO execution. It does **not** install or activate any schedule or change the Structural Core/GPT8 canonical master instructions. CAT-001 has a separate exclusive executor.

## Read-only intake and eligibility

1. Read current GPT8, GPT4 and GPT5 instructions, the website's `AGENTS.md`, the SEO owner contract and the existing automation configuration. Do not create a duplicate task.
2. Enumerate public website canonicals from the current workbook catalog, published learning guides, published articles and the production sitemap. Merge on canonical path, deduplicate and record source freshness. For released modules, only consume independent production lifecycle evidence from the authoritative public catalog; Beta/preview/planned/private are never assumed indexable. New sitemap-only URLs are **candidates**, not released products.
3. The **existing weekly** `seo-weekly-report` job also reconciles new canonical production-sitemap paths into `pending` reviews, with readback and an explicit `reviewIntake` source failure state; this does not create a new schedule. Run the owner-authenticated `sync-review-queue` through the existing `/api/admin/access-manager/seo` route when authorized. Confirm response readback. The action inserts missing `pending` rows and never overwrites existing reviews. A GET-only audit or a draft code change is not proof of Supabase persistence.
4. Track eligibility count, registered count, completed/evidence-backed count and approved count separately. A pending row means intake only. Fail visibly if the source, authorization or readback is unavailable. Never silently classify unreviewed content as approved.

## GPT8 independent page review

For **each** eligible workbook, public learning page, published article, tool and independently verified Released module, record dated per-URL evidence: product readiness; source revision; intent differentiated between module, workbook, tutorial and article; primary and supporting keyword proposals; primary real GSC query where available; country (Canada / United States); 7/28/90-day page and page/query impressions, clicks, CTR and provider-weighted average position; comparison with genuine country-specific competitor sources; unique title/description and visible first-party usefulness; code edition/units/limitations; helpful original images and alt; real canonical/robots/schema; source-to-target contextual links; substantive editorial corrections and review outcome.

Never invent search volume, rank, competitor findings, verified numerical results or rich results. An empty GSC row is **unknown**, not zero or rank zero. Competitor comparisons need dated source URLs and available market evidence; otherwise explicitly mark `not verified`. Avoid thin template-generated reviews and bulk mass approval. Detailed notes and status must persist only via the owner-authorized workflow. `approved` requires independent human/editorial evidence and owner policy.

## GPT4 technical and Google checks

- Inspect the **exact current production URL** (HTTP status, redirect chain, SSR-visible title/H1/body, canonical host/path, robots and meta robots, JSON-LD, sitemap membership, contextual internal links). Proposed fixes must be isolated to SEO-001 and must preserve engineering calculations, access controls and previews' noindex.
- Record GSC URL Inspection verdict, coverage, last crawl, Google canonical, declared canonical, robots and page-fetch state separately from search analytics rankings. Observe Google property quota (up to 2,000 URL inspections/day and 600/minute); never request indexing using the unsupported API or infer an untested URL's status.
- Compare daily URL-level and page/query data with prior snapshots, GSC latest page exports, real GitHub commits and deployments. Compare exact dates when discussing Nov 16 trends and avoid causation claims from temporal overlap.
- Raise explicit anomalies: stale or missing sitemap, many never-crawled URLs, forbidden/404/5xx, noindex vs published eligibility, duplicate titles/canonicals, orphan pages, thin archives, and previously approved review regressions.

## Command Center and reporting

The existing SEO tab must display canonical inventory, recorded vs approved review coverage, assigned GPT8/GPT4 ownership, current review status, current **verified** URL Inspection state (otherwise unknown), page/query search metrics and historical rows for 7/28/90-day periods. Preserve privacy (owner-only RLS/service-role), unmodified historical report dates and distinction between weekly overlapping windows. Reconcile future new paths on each authorized owner run.

Daily output: date/time; source revisions and connectivity; eligible/new/stale/missing counts; real records inserted/updated/read back; per-URL index inspection coverage and verdict histogram; keyword/competitor evidence coverage; technical issues with reproduction; approved PR/test SHA and preview outcome; unresolved owners and blockers. No paid APIs, new schedules, merges, publication, production deployment, permission expansion, direct unapproved DB writes, or CAT-001 edits.

## Dec 22 evidence boundary

A 2026-12-21 GSC export identified 196 formerly discovered/unindexed URLs. GitHub Nov 15 changes enabled Learning indexing and widened sitemap/guide routes, temporally consistent with the Nov 16 change in affected-page counts; independent rollout/crawl causality is **not established**. On Dec 22, 196 separate GSC inspections returned both current indexed and neutral results. The live site review table initially had zero records; source changes preparing an owner intake are **not** proof of live persistence.

## Canonical maintainer patch — SEO-001

Apply in Structural Core through its authorized maintainer, not Role 5:
- In `knowledge/gpt8/GPT8_MASTER_INSTRUCTIONS.md` and `knowledge/gpt8/SCHEDULE_AND_APPROVALS.md`, replace active repository references `dehghoon/linkoteq-modules`, `dehghoon/Main-website`, and `dehghoon/Linkoteq_Excels` with their exact `Linko-teq/` equivalents. Preserve historical provenance and private-source restrictions.
- Add a mandatory daily SEO execution section to the master and schedule instructions: update the existing Antigravity SEO task in place, daily America/Toronto; retain existing weekly reporting separately. Reconcile public canonicals and source revisions, inspect eligible pages, resume unfinished evidence-backed reviews, persist and read back each completed batch, implement verified corrections on isolated PRs, and report actual outcomes. Missing evidence remains unknown; pending intake is not a review. No automatic approval or publication.
- In `knowledge/gpt8/OPERATIONS_AND_HANDOFF.md`, require a durable per-URL checkpoint, actual execution timestamps, source revisions, persistence readback, retry/backoff and quota tracking, and independent verification of the existing scheduler. Never claim operational readiness from a written contract alone.
- Keep CAT-001 exclusively with Antigravity and consume only verified public release evidence; preserve MODULE_PRODUCTION_HOLD.

Acceptance: maintainer records canonical commit SHA; existing scheduler configuration is read back; two consecutive daily runs demonstrate discovery, substantive review persistence and a verified corrective PR or explicit evidence that no correction is required. No new schedule or paid service.
