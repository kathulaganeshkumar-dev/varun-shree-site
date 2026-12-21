# SEO Bug Tracker

| ID | Priority | Issue | Source File | Fix / Status |
|---|---|---|---|---|
| SEO-001 | P1 | Missing `WebSite` JSON-LD schema and `@id` entity linking | `src/lib/siteData.ts`, `src/pages/index.astro` | **FIXED** - Added `getWebSiteJsonLd()` and consistent `@id`s; verified in Playwright. |
| SEO-002 | P2 | Missing standalone `favicon-48x48.png` `<link>` (Google 48x48 PNG guidance) | `scripts/make-favicons.mjs`, `src/layouts/BaseLayout.astro` | **FIXED** - Generated `public/favicon-48x48.png` and added `<link rel="icon" type="image/png" sizes="48x48">`; verified HTTP 200. |
| SEO-003 | P2 | Missing IndexNow key file and submission script | `public/e4f8a2c91b7d4e6093a5c8f12d7e4b60.txt`, `scripts/indexnow-submit.mjs`, `package.json` | **FIXED** - Implemented IndexNow key + `indexnow:dry` / `indexnow:submit`; verified HTTP 200 and 41-URL dry run. |
| SEO-004 | P0/P1 | Production `siteUrl`, `canonicalHostRule`, `businessHours`, verification tokens, and social links are `TODO_CONFIRM`; `vercel.json` uses `build:preview` | `src/data/site.json`, `vercel.json` | **BLOCKED** - Requires owner domain decision (`varunsystems.in` vs `varun-shree-website.vercel.app` vs new domain). |
| SEO-005 | P2 | Client logo alt placeholder `"Educational institution (name to confirm)"` | `src/data/clients.json` | **BLOCKED** - Requires owner confirmation of institution name. |
