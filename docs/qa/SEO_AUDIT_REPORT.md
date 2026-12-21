# SEO Technical Audit Report

**Target:** `https://varun-shree-website.vercel.app/` & local `dist/` (`build:preview`)

## 1. Page-Level SEO (43 Pages)

- **Unique `<title>` & `<meta name="description">`:** **PASS** on all 43 pages.
- **Single `<h1>` per page:** **PASS** (all 43 pages have `h1Count === 1`).
- **Heading hierarchy & internal linking:** **PASS** (max crawl depth = 1, verified by `verify:preview`).
- **Open Graph & Twitter Cards:** **PASS** (`og:title`, `og:description`, `og:url`, `og:image`, `twitter:card` present).
- **JSON-LD Structured Data:** `Organization`, `LocalBusiness`, `WebSite`, `BreadcrumbList`, `Service`, and `FAQPage` emitted cleanly.

## 2. Technical SEO & Indexing Status

- **Live Preview Behaviour (`npm run build:preview`):**
  - `robots.txt` currently serves `User-agent: *\nDisallow: /`.
  - `<meta name="robots" content="noindex, nofollow">` is emitted on all pages because `buildMode.preview === true`.
  - `sitemap.xml` uses `https://preview.invalid/...` because `site.siteUrl` in `src/data/site.json` is `"TODO_CONFIRM"`.
  - Lighthouse SEO score is **69** solely because of the preview `noindex` + `robots.txt` `Disallow: /`.
- **404 Handling:** `/nonexistent-test-page/` returns HTTP **404** with branded `Page not found` H1 — **PASS**.

## 3. Required Owner Actions Before Production Indexing

1. Replace `"TODO_CONFIRM"` in `src/data/site.json` for `siteUrl`, `canonicalHostRule`, `businessHours`, `googleSiteVerification`, `bingSiteVerification`, and `socialLinks`.
2. Update `vercel.json` `buildCommand` from `"npm run build:preview"` to `"npm run build"` once all `TODO_CONFIRM` values are populated.
3. Confirm whether `https://varun-shree-website.vercel.app/` or a custom domain is the intended canonical public origin.
