# Test Coverage Report

## Automated Checks Executed

| Suite / Tool | Scope | Executed | Result |
|---|---|---|---|
| `npm.cmd run build:preview` | Prebuild, Astro static build (43 pages), postbuild (`sitemap.xml`, `robots.txt`, `_headers`, `SITEMAP.md`) | Yes | **PASS** |
| `npm.cmd run verify:preview` | 43 pages, internal link crawl (max depth 1), word-count floors, SEO tags, favicon ICO sizes (`16,32,48`), JS gzip size (`4,684 B`) | Yes | **PASS** |
| Playwright (Chrome) - All Routes | All 43 routes + `/404.html`: HTTP status, H1 count, title/desc/canonical, image loading, console/page errors | Yes | **PASS** (43/43) |
| Playwright (Chrome) - Responsive | 9 viewports (`320x640` to `1920x1080`) x 6 key pages = 54 checks | Yes | **PASS** (54/54) |
| Playwright (Chrome) - Interactions & Forms | Mega menu, mobile drawer + Escape, carousels, FAQ `<details>`, form validation, double-click guard, mocked `formsubmit.co` 200 to `/thank-you/` | Yes | **PASS** |
| `axe-core` (WCAG 2.2 AA) | 9 representative pages | Yes | **PASS** (0 violations) |
| Playwright (Microsoft Edge) | 4 key pages (`/`, `/solutions/`, `/request-a-quote/`, `/contact/`) | Yes | **PASS** |
| Lighthouse (Chrome) | `/`, `/solutions/biometric-attendance/`, `/request-a-quote/` | Yes | **PASS** (Perf 97-100, A11y 100, BP 100, SEO 69 in preview) |
| `npm.cmd audit` | Dependency vulnerability scan | Yes | **4 moderate** (`css-what`, build-time only) |

## Untested / Blocked Scope

- **Live FormSubmit Delivery:** Mocked via Playwright `page.route` to avoid sending test enquiries to `info@varunshreeinfotech.com` (**BLOCKED by safety rule**).
- **Mozilla Firefox & Mobile Safari (iOS):** Not installed on this Windows host (**NOT TESTED**).
- **Production `npm run build` (`--prod`):** Blocked until `TODO_CONFIRM` placeholders in `src/data/site.json` are supplied (**BLOCKED**).
