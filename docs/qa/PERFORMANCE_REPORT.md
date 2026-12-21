# Web Performance Audit Report

**Tool:** Lighthouse (Google Chrome headless) against local `dist/` (`build:preview`)  
**Targets:** Performance >= 90, Accessibility >= 95, Best Practices >= 95, SEO >= 95, LCP <= 2.5s, CLS <= 0.1

## Lighthouse Lab Results (Post-Fix)

| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | **97** | **100** | **100** | 69* | **2.3 s** | **0** | **120 ms** |
| `/solutions/biometric-attendance/` | **100** | **100** | **100** | 69* | **1.4 s** | **0** | **10 ms** |
| `/request-a-quote/` | **100** | **100** | **100** | 69* | **1.8 s** | **0** | **60 ms** |

*\*SEO is 69 in preview mode because `build:preview` intentionally emits `noindex, nofollow` and `Disallow: /` in `robots.txt`.*

## Asset & Bundle Observations

- **Total JS payload:** `public/js/site.js` is **4,684 bytes gzipped** (single deferred script, zero framework runtime bloat).
- **Fonts:** Self-hosted WOFF2 (`bricolage-grotesque` and `public-sans`) with `<link rel="preload" as="font">`.
- **Images:** Modern `.webp` responsive variants (`srcset` + `sizes`) with explicit `width` and `height` attributes yielding **CLS = 0**.
- **Caching (`vercel.json`):** Immutable 1-year cache for `/fonts/*` and 30-day cache for `/images/*`.
