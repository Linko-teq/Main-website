# GPT-11 on demand

In Command Center open Accounting → Fundraising → GPT-11 and choose Run GPT-11. The owner session must still be valid. The browser reads the current dashboard including existing weekly evidence, prepares rule-based drafts and provides a PowerPoint download. This does not collect a new GA4 report. Complete missing financial assumptions in the studio before relying on forecasts. Review all claims, eligibility and source links. Export JSON before leaving and import it to resume. No history migration is required.

## Optional Platform research

Off by default. When the panel reports reference list only, no live results were used. The optional worker is independent of weekly reporting. It requires an approved, running Linkoteq-Platform Role 5 host that supports long-lived processes. Opening an Antigravity conversation alone does not start it.

1. Obtain owner approval for pairing, existing quota use and activation. Use one isolated host with Node 24, a read-only gh session for the canonical Core and an authenticated Antigravity agy CLI supporting headless JSON. Restrict the agent to public web reads using host policy. Deny workspace, shell, private connectors and external writes. If isolation or quota is unavailable leave disabled.
2. From a reviewed Main-website checkout install locked dependencies using npm ci. Use the existing project's public NEXT_PUBLIC_SUPABASE_ANON_KEY on the host. Existing Supabase Realtime Broadcast must be available. Do not change project permissions or supply a service role key.
3. Provision the same dedicated 32-byte random secret encoded as 64 lowercase hexadecimal characters in the host secret store and Vercel production server environment as GPT11_DISCOVERY_SECRET. Never expose this via NEXT_PUBLIC, logs, chat or git. Set GPT11_PUBLIC_RESEARCH=enabled only on the worker. Apply server environment changes on an approved deployment.
4. From the project root run `node ops/antigravity/platform/role5/gpt11/bridge.mjs` under the host's process supervisor. Check for SUBSCRIBED. Run once from the owner UI and confirm the live label and official sources. Check the worker's Core revision. Retry after one minute for busy. Offline means no acknowledgement, blocked can indicate a failed bootstrap, unavailable search or invalid output. Preview always uses the reference path.
5. Stop the worker to disable. Remove the pairing secret from both stores and redeploy to unpair. No change to weekly schedules or database tables.

The server broadcasts an encrypted request ID and timestamp only. No studio fields, session tokens or private metrics go to the worker. The worker reads Core instructions on each run and supplies GPT-11 guidance to the authorized CLI. Public research results are unverified. No investor outreach, commitments or funding applications are performed.
