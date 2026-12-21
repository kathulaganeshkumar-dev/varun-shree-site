# Google Search Console Setup Guide

**Official URL:** `https://search.google.com/search-console/`  
**Current Status:** BLOCKED (requires owner Google account and finalized production domain).

## Setup Steps

1. Confirm `siteUrl` in `src/data/site.json` and attach the production domain in Vercel (if using a custom domain).
2. Switch `vercel.json` `buildCommand` from `"npm run build:preview"` to `"npm run build"` and deploy.
3. In Google Search Console, add a **Domain** property (DNS TXT verification) or **URL prefix** property (`HTML tag` method).
4. If using the HTML tag method, paste the verification token into `googleSiteVerification` in `src/data/site.json` (which `BaseLayout.astro` renders automatically as `<meta name="google-site-verification" content="..." />`).
5. Submit `https://<YOUR-PRODUCTION-DOMAIN>/sitemap.xml` under **Indexing > Sitemaps**.
6. Inspect key URLs (`/`, `/solutions/`, `/sectors/`, `/contact/`, `/request-a-quote/`) via **URL Inspection** and monitor **Page indexing**, **Core Web Vitals**, **HTTPS**, and **Manual Actions**.
