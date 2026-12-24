# Reviewing standalone labeling updates

The website owns the runtime, authentication, secrets, database policies and release process. The independent repository is a development source. No remote code runs during website build or request handling. No webhook, deployment or automatic merge is required.

Baseline website commit 35e0e479a2d6ff8a7d93f0c4f18d70c84e63297b. The initial import aligns the assistant Dockerfile with the worker's Phase 2 imports. The source pin identifies the exact reviewed tree, including the draft branch before its merge. A squash merge requires an explicit ancestry review and a new verified baseline.

1. In a sibling clone of Linko-teq/linkoteq-labeling fetch the contributor branch and verify its full SHA and diff. Keep the pinned history locally. For the initial draft fetch feature/role2-labeling-extraction.
2. From a clean Main-website feature branch, run `node lib/structural-labeling/integration/sync.mjs ../linkoteq-labeling` to check parity against the pin.
3. Append the reviewed 40-character commit SHA for a dry run. Append `--apply` after the SHA to update the working tree only. Inspect `git diff` before running tests.
4. Run `npm run test:labeling` and `npm run validate:prepush`. Submit a draft PR and verify employee and owner behavior on an isolated preview. Keep deployment separate.

Only the explicit 75 existing paths can transfer. Review additions, deletions, renames and changes to shared dependencies separately. The owner diagnostics endpoint, root login, standalone Supabase client and workflow files are never imported. Reject unexpected changes to authorization or external dispatch. The script checks source ancestry, file modes and drift. It does not establish approval or validate engineering evidence.

To roll back, revert the update and its source pin together on a new branch. No change to database state is part of this process.
