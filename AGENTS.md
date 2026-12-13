# Linkoteq SEO and Social — development requirement

Before creating or changing any public tool landing page or published article, read the current approved SEO contract at `dehghoon/Main-website/contracts/marketing/seo-social-standard-v1.json` on main. GPT-8 owns marketing requirements; engineering tool maintainers (including GPT-3/GPT-4) implement them in their own repositories. Do not change GPT plugins or Structural Core.

For new public tool pages: unique title and meta description; absolute canonical; Open Graph title, description and URL; discoverable robots.txt and sitemap.xml; truthful readiness status (Trial/Beta), appropriate registration/request-access CTA; no claim of verified calculations without evidence. Keep actual tool execution gated by existing Access Manager policies. For new published articles: SSR-visible title and description, canonical, BlogPosting structured data with real dates, OG image, relevant internal links and CTA. Avoid invented ratings/prices.

Run the repository SEO check on pull requests. Fix failing SEO checks before release; do not disable unrelated engineering CI or bypass branch protection. The SEO contract is versioned independently from Structural Core.

## Linkoteq Modules — development and release separation

For work on `feature/linkoteq-modules-prototypes`, follow [Linkoteq Modules development policy](docs/learning/linkoteq-modules-development-policy.md). This is the owner-approved workflow dated 2026-12-13. Read the current queue and branch HEAD before starting each module; never rebuild existing work or overwrite concurrent changes. Use independent US and Canadian engines, actual native Node and TypeScript evidence, one atomic commit per module when practical, and separate numerical checks, code conformance, browser and release states. A Vercel quota or deferred preview is not a development blocker. The branch-specific Vercel deployment hold must not disable production, other branches or projects. No paid upgrade, manual deployment, promotion or merge merely to bypass this hold. Keep existing Access Manager and Structural Core unchanged.
