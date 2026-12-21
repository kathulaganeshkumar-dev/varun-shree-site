# IndexNow Implementation Report

**Status:** PRESENT AND CORRECT (website-side implementation ready; live submission awaits confirmed production `siteUrl`)

## Implementation Details

- **Key File:** `public/e4f8a2c91b7d4e6093a5c8f12d7e4b60.txt` (served at `/e4f8a2c91b7d4e6093a5c8f12d7e4b60.txt`, verified HTTP 200 in `dist/`).
- **Submission Script:** `scripts/indexnow-submit.mjs`
  - Reads `dist/sitemap.xml` and extracts all canonical `<loc>` URLs (41 URLs).
  - Aborts safely if `site.siteUrl` in `src/data/site.json` is `TODO_CONFIRM` or `.invalid`.
  - Posts `{ host, key, keyLocation, urlList }` to `https://api.indexnow.org/indexnow`.
- **NPM Scripts (`package.json`):**
  - `npm run indexnow:dry` - safe dry-run summary (verified with 41 URLs).
  - `npm run indexnow:submit` - live submission after production deployment.
