# Accessibility Audit Report (WCAG 2.2 AA)

**Tools:** `axe-core` v4.14.1 (tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), Lighthouse Accessibility, and Playwright keyboard/DOM checks.

## Automated `axe-core` Results

| Page | Violations |
|---|---:|
| `/` | 0 |
| `/solutions/` | 0 |
| `/solutions/biometric-attendance/` | 0 |
| `/sectors/government/` | 0 |
| `/request-a-quote/` | 0 |
| `/contact/` | 0 |
| `/faq/` | 0 |
| `/clients/` | 0 |
| `/about/` | 0 |

**Total Violations:** **0** across all 9 audited pages; **Lighthouse Accessibility Score:** **100 / 100** on all tested pages.

## Manual & Keyboard Checks

- **Skip Link:** `<a class="skip-link" href="#main-content">` present on all pages — **PASS**.
- **Mega Menu & Mobile Drawer:** Keyboard `Escape` closes both and returns focus to the trigger; mobile drawer implements a `Tab`/`Shift+Tab` focus trap — **PASS**.
- **Forms:** Every input has an explicit `<label>`, `aria-required="true"`, `aria-describedby` linked to `.field-error` (`role="alert"`), and `aria-invalid="true"` on error; submit button sets `aria-busy="true"` during submission — **PASS**.
- **Marquee Accessibility:** Duplicate `.marquee-clone` container has `aria-hidden="true"` and empty `alt=""` on cloned images so screen readers do not announce duplicate logos — **PASS**.
- **Known Content Item (`CONTENT_TO_CONFIRM.md` C-10):** One client logo (`educational-institution-seal`) uses `"Educational institution (name to confirm)"` as its label; requires owner confirmation of the actual institution name.
- **Reduced Motion Trade-off:** Per explicit owner instruction, `.marquee-track` continues to animate horizontally under `prefers-reduced-motion: reduce` rather than collapsing to a static grid. All other animations and transitions remain reduced.
