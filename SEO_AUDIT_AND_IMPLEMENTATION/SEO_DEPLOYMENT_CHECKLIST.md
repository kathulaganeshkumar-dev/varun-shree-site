# SEO Deployment Checklist

1. Confirm the permanent production domain (`siteUrl`) and `canonicalHostRule` (`bare` or `www`).
2. Populate remaining `TODO_CONFIRM` fields in `src/data/site.json` (`businessHours`, `googleSiteVerification`, `bingSiteVerification`, `socialLinks`).
3. Confirm `educational-institution-seal` name in `src/data/clients.json`.
4. Update `vercel.json` `buildCommand` from `"npm run build:preview"` to `"npm run build"`.
5. Run `npm.cmd run build` and `npm.cmd run verify` locally to verify 0 blocking placeholders and `robots.txt` `Allow: /`.
6. Deploy to Vercel production and verify `https://<domain>/robots.txt`, `https://<domain>/sitemap.xml`, and `https://<domain>/e4f8a2c91b7d4e6093a5c8f12d7e4b60.txt`.
7. Submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools, and run `npm.cmd run indexnow:submit`.
