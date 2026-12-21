# Structured Data (Schema.org JSON-LD) Report

## Implemented Schemas

| Schema Type | Pages | Source | Status |
|---|---|---|---|
| `Organization` | `/`, `/about/` | `getOrganizationJsonLd()` in `src/lib/siteData.ts` | PRESENT AND CORRECT (added `@id` & `alternateName`) |
| `WebSite` | `/` | `getWebSiteJsonLd()` in `src/lib/siteData.ts` | PRESENT AND CORRECT (newly implemented) |
| `LocalBusiness` | `/`, `/contact/` | `getLocalBusinessJsonLd()` in `src/lib/siteData.ts` | PRESENT AND CORRECT (added `@id`) |
| `BreadcrumbList` | All indexable interior pages | `getBreadcrumbJsonLd()` in `src/lib/siteData.ts` | PRESENT AND CORRECT |
| `Service` | All 19 `/solutions/<service>/` pages | `getServiceJsonLd()` in `src/lib/siteData.ts` | PRESENT AND CORRECT (linked `@id` to `#organization`) |
| `FAQPage` | `/faq/` | `src/pages/faq.astro` | PRESENT AND CORRECT (matches visible FAQs; no fake claims) |

All JSON-LD blocks across all 43 routes parsed cleanly in Playwright (`seoErrors: 0`).
