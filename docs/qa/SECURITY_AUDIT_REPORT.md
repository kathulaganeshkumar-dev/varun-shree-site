# Security & Reliability Audit Report

**Scope:** `vercel.json`, `public/js/site.js`, `src/` templates, live HTTP headers on `https://varun-shree-website.vercel.app/`, and `npm audit`.

## 1. Security Headers (Verified Live on Vercel)

| Header | Configured Value | Status |
|---|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://formsubmit.co; form-action 'self' https://formsubmit.co; base-uri 'self'; frame-ancestors 'none'; object-src 'none'` | **PASS** |
| `X-Frame-Options` | `DENY` | **PASS** |
| `X-Content-Type-Options` | `nosniff` | **PASS** |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | **PASS** |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` | **PASS** |

## 2. Application & Form Security

- **XSS / DOM Safety:** `public/js/site.js` uses `textContent` (no `innerHTML` with user input). JSON-LD in `BaseLayout.astro` serializes static JSON data only.
- **Form Spam & Abuse Controls:** Honeypot field (`company_website_url`), 1.5s timing guard, client-side file extension (`.pdf`, `.doc`, `.docx`) & 5 MB size validation, and double-submit `isSubmitting` lock.
- **Secrets:** Static Astro build with zero private API keys, credentials, or `.env` secrets in the repository or client bundle.
- **Form Backend Note:** `formEndpoint` points to `https://formsubmit.co/ajax/info@varunshreeinfotech.com`. First-time activation on FormSubmit requires confirming the activation email sent to `info@varunshreeinfotech.com`.

## 3. Dependency Audit (`npm audit`)

- **Findings:** 4 moderate severity advisories in `css-what` (`2.0.0 - 8.0.0`) via `astro to svgo to css-select to css-what`.
- **Impact:** Build-time SVG/CSS selector parsing only; `css-what` is not shipped in the static `dist/` browser bundle.
- **Action:** `npm audit fix --force` would downgrade `astro@7.5.2` to `astro@5.15.9` (breaking change), so no forced downgrade was applied. Monitor for an upstream `astro` 7.x patch.
