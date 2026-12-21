# Technical SEO Report

## 1. Domain & Environment Identification

Probed candidate URLs:
- `http://varunsystems.in/` -> HTTP 200 (`server: Apache`, no HTTPS redirect)
- `https://varunsystems.in/` -> HTTP 200 (`server: Apache`)
- `http://www.varunsystems.in/` -> HTTP 200 (`server: Apache`, no redirect)
- `https://www.varunsystems.in/` -> HTTP 200 (`server: Apache`, no redirect)
- `https://varun-shree-website.vercel.app/` -> HTTP 200 (`server: Vercel`)

`list_project_domains` confirms only `varun-shree-website.vercel.app` is attached to Vercel project `prj_jlWVj487asVSuS2rXOW5s9JUE9mk`. `varunsystems.in` is still pointing to an Apache server.

## 2. Sitemap, Robots & Indexing

- **XML Sitemap (`scripts/postbuild.mjs`):** Generates `dist/sitemap.xml` with 41 indexable URLs (excludes `/thank-you/` and `/404.html`), valid `<lastmod>`, no fabricated `changefreq`/`priority`.
- **`robots.txt` (`scripts/postbuild.mjs`):**
  - Preview (`npm run build:preview`): `User-agent: *\nDisallow: /`
  - Production (`npm run build`): `User-agent: *\nAllow: /\n\nSitemap: https://<siteUrl>/sitemap.xml`
- **Meta Robots (`src/layouts/BaseLayout.astro`):** Emits `<meta name="robots" content="noindex, nofollow">` when `buildMode.preview === true` or `indexable === false`.
- **Canonical URLs:** Trailing slash enforced (`trailingSlash: 'always'` in `astro.config.mjs` and `vercel.json`). Currently resolves to `https://example.invalid` until `site.siteUrl` in `src/data/site.json` is confirmed.
