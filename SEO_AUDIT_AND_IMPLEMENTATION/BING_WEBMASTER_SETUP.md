# Microsoft Bing Webmaster Tools Setup Guide

**Official URL:** `https://www.bing.com/webmasters/`  
**Current Status:** BLOCKED (requires owner Microsoft account and finalized production domain).

## Setup Steps

1. Complete production domain setup and deploy with `npm run build` (`--prod`).
2. Sign in to Bing Webmaster Tools and either **Import from Google Search Console** or add the site manually.
3. If verifying manually via meta tag, paste the token into `bingSiteVerification` in `src/data/site.json` (which `BaseLayout.astro` renders automatically as `<meta name="msvalidate.01" content="..." />`).
4. Submit `https://<YOUR-PRODUCTION-DOMAIN>/sitemap.xml` in **Sitemaps**.
5. Verify `robots.txt` accessibility and run **URL Inspection** and **Site Scan** to confirm Bingbot can crawl all 41 indexable pages.
