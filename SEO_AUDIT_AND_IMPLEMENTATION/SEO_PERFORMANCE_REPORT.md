# SEO Performance & Core Web Vitals Report

**Tool:** Lighthouse (Google Chrome headless) against `dist/` (`build:preview`)

| Page | Performance | Accessibility | Best Practices | SEO (Preview) | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | 97 | 100 | 100 | 69 | 2.3 s | 0 | 120 ms |
| `/solutions/biometric-attendance/` | 100 | 100 | 100 | 69 | 1.4 s | 0 | 10 ms |
| `/request-a-quote/` | 100 | 100 | 100 | 69 | 1.8 s | 0 | 60 ms |

- **LCP:** <= 2.3 s across all tested pages (target <= 2.5 s).
- **CLS:** 0 across all tested pages (target <= 0.1).
- **JS Bundle:** `public/js/site.js` is 4,684 bytes gzipped.
- **Note:** Preview SEO score (69) reflects `noindex, nofollow` and `robots.txt` `Disallow: /`, which automatically clear when built with `npm run build` (`--prod`).
