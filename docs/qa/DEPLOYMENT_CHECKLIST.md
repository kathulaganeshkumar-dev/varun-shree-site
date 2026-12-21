# Production Deployment Checklist

**Hosting:** Vercel Static (`vercel.json`)  
**Framework:** Astro 7.5.2 (`output: 'static'`, `trailingSlash: 'always'`)  
**Output Directory:** `dist`  
**Git Remote:** `https://github.com/kathulaganeshkumar-dev/varun-shree-site.git` (`main`)

## 1. Environment Variables

No private or mandatory runtime environment variables are required; this is a static Astro site configured via `src/data/site.json`.

## 2. Pre-Production Configuration Gates (Owner Action Required)

1. Update `src/data/site.json`:
   - Set `siteUrl` to the final production HTTPS origin (e.g., `https://varunshreeinfotech.com` or `https://varun-shree-website.vercel.app`).
   - Set `canonicalHostRule` (`bare` or `www`).
   - Set `businessHours` (or remove if intentionally omitted).
   - Set `googleSiteVerification` and `bingSiteVerification` if using Search Console / Bing Webmaster Tools.
   - Set `socialLinks.linkedin` and `socialLinks.x` or remove unused keys.
2. Confirm `docs/CONTENT_TO_CONFIRM.md` items (`C-01` through `C-14`), including `C-10` ("Educational institution (name to confirm)") in `src/data/clients.json`.
3. Update `vercel.json` `buildCommand` from `"npm run build:preview"` to `"npm run build"` so `prebuild.mjs --prod` validates placeholders and `postbuild.mjs --prod` generates `Allow: /` in `robots.txt` and removes `<meta name="robots" content="noindex, nofollow">`.
4. Verify FormSubmit activation at `info@varunshreeinfotech.com` with a single controlled test enquiry.

## 3. Build & Verification Commands

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run verify
```

## 4. Backup & Rollback

- Git history on `origin/main` provides source-level rollback (`git revert <sha>`).
- Vercel retains previous production deployments for instant 1-click rollback in the Vercel Dashboard.
