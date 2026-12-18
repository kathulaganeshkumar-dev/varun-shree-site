# Design Plan: Varun Shree Infotech Pvt. Ltd.

## 1. Purpose, Audience and Character

Varun Shree Infotech Pvt. Ltd. supplies, installs, integrates and maintains IT hardware, enterprise networking, AV systems, surveillance, power and data center infrastructure, and annual maintenance contracts from Hyderabad across Telangana and Andhra Pradesh.

Primary visitors split cleanly into two intents on arrival:
1. Procurement managers, IT heads, registrars and project directors commissioning new equipment, cabling, server rooms, AV halls or security installations.
2. Operations and facility managers seeking reliable ongoing support, multi-site printer or UPS servicing, repair, or annual maintenance contracts for existing systems.

Character: grounded architectural engineering, editorial precision, clear hierarchy, calm light surfaces punctuated by deep corporate purple and decisive safety-signal orange actions. No dark SaaS neon tropes, no generic rounded card mosaics, no ungrounded claims.

## 2. Color Tokens and Verified Contrast

Brand colors sampled directly from `VSIT-Logo Name-png.png` (`#612268` monogram V, `#864388` brush stroke, `#F47A2D` / `#F27B30` script) and the supplied profile covers:

| Token | Value | Role |
|---|---|---|
| `--purple-700` | `#612268` | Primary brand color, headings on light surfaces, major dark section bands, focus rings |
| `--purple-500` | `#864388` | Secondary purple rules, interactive outlines, hover border shifts |
| `--purple-900` | `#3E1445` | Text on `--orange-500` buttons, deepest structural header/banner accents |
| `--lilac-200` | `#C3A5D0` | Soft structural dividers and tint frames on light surfaces |
| `--mist-50` | `#F6F1F8` | Alternate light section surface |
| `--orange-500` | `#F27B30` | Primary button fills, active layer indicator in hero stack, structural bar highlights |
| `--orange-700` | `#B8501A` | Text-safe orange on `#FFFFFF` only (5.00:1) |
| `--ink` | `#14213D` | Primary body copy on light surfaces |
| `--ink-soft` | `#4A4F63` | Secondary body copy, captions, metadata |
| `--white` | `#FFFFFF` | Primary surface and logo panel ground |

WCAG 2.2 AA contrast audit (computed programmatically):
- `--ink` (`#14213D`) on `--white` (`#FFFFFF`): 15.97:1 (pass)
- `--ink-soft` (`#4A4F63`) on `--white` (`#FFFFFF`): 8.11:1 (pass)
- `--ink` (`#14213D`) on `--mist-50` (`#F6F1F8`): 14.34:1 (pass)
- `--ink-soft` (`#4A4F63`) on `--mist-50` (`#F6F1F8`): 7.28:1 (pass)
- `--purple-700` (`#612268`) on `--white` (`#FFFFFF`): 10.84:1 (pass)
- `--purple-700` (`#612268`) on `--mist-50` (`#F6F1F8`): 9.73:1 (pass)
- `--purple-900` (`#3E1445`) on `--orange-500` (`#F27B30`): 5.50:1 (pass)
- `--orange-700` (`#B8501A`) on `--white` (`#FFFFFF`): 5.00:1 (pass)
- `--orange-700` (`#B8501A`) on `--mist-50` (`#F6F1F8`): 4.49:1 (fail for normal text; `--orange-700` text is restricted strictly to `--white` surfaces, never `--mist-50`)
- `--white` (`#FFFFFF`) on `--purple-700` (`#612268`): 10.84:1 (pass)
- `--white` (`#FFFFFF`) on `--purple-900` (`#3E1445`): 15.10:1 (pass)
- `--mist-50` (`#F6F1F8`) on `--purple-700` (`#612268`): 9.73:1 (pass)
- `--purple-900` (`#3E1445`) on `--lilac-200` (`#C3A5D0`): 6.91:1 (pass)
- `--orange-500` (`#F27B30`) on `--white` (`#FFFFFF`): 2.74:1 (shapes, borders and button fills only; never used for text)

Logo placement rule: `logo.webp` / `logo.png` always sits on `--white` or `--mist-50` with at least 8 px clear margin around it (exceeding 1/4 of monogram height). Never placed directly over `#612268` or `#3E1445`.

## 3. Typography

Two self-hosted Latin-subset variable WOFF2 families (`font-display: swap`), zero runtime Google Fonts calls:
1. Headlines and figures: `Bricolage Grotesque` (`@fontsource-variable/bricolage-grotesque`), matched fallback `"Segoe UI", system-ui, sans-serif`. Tight leading (`1.06` to `1.18`), sentence case, no single-word accent highlighting inside headings, no all-caps tracked eyebrow labels above headings.
2. Body and interface controls: `Public Sans` (`@fontsource-variable/public-sans`), matched fallback `"Segoe UI", system-ui, sans-serif`. 17.5 px (`clamp(1rem, 0.96rem + 0.25vw, 1.125rem)`) desktop base, 16 px minimum on mobile, line length capped at `66ch` (strictly under 80 characters), tabular numerals (`font-variant-numeric: tabular-nums`) on statistics and specification figures.

Type scale:
- H1 (Home): `clamp(2.25rem, 1.5rem + 3.2vw, 3.85rem)`
- H1 (Interior pages): `clamp(1.95rem, 1.4rem + 2.2vw, 3.1rem)`
- H2: `clamp(1.55rem, 1.2rem + 1.3vw, 2.35rem)`
- H3: `clamp(1.2rem, 1.05rem + 0.55vw, 1.5rem)`
- Body: `clamp(1rem, 0.96rem + 0.2vw, 1.125rem)`
- Small/caption: `0.9rem` (minimum 14.4 px for legible labels)

## 4. Layout System and Wireframes

12-column responsive CSS grid (`max-width: 1240px`, fluid side gutters `clamp(1rem, 3vw, 2.5rem)`). Content is left-aligned throughout for technical scannability. Alternating surface bands (`white`, `mist-50`, `purple-700`) establish cadence without identical card mosaics.

### Home Page ASCII Wireframe (Desktop 1280+ px)

```text
+-------------------------------------------------------------------------+
| [Logo on white]   Solutions  Sectors  Clients  About  Contact           |
|                                   [Service request]  [Request a quote]  |
+-------------------------------------------------------------------------+
| HERO (white, min-height 85svh)                                          |
| Left 7 cols:                         | Right 5 cols:                    |
| Powering businesses with             | INTERACTIVE LAYERED STACK        |
| end-to-end technology solutions      |  [01] IT Infrastructure          |
| We take care of your technology...   |  [02] Networking and Security    |
|                                      |  [03] Enterprise AV              |
| [Path 1: New equipment/installation] |  [04] Surveillance and Access    |
| [Path 2: Support for existing run]   |  [05] Data Center and Power      |
|                                      |  [06] AMC and Support            |
|                                      | (Active layer lifts + shows 3    |
|                                      |  services and pillar link)       |
+-------------------------------------------------------------------------+
| CLIENT MARQUEE BAND (mist-50)                                           |
| Organisations we serve                         [Pause]  View all clients|
| [Tile] [Tile] [Tile] [Tile] [Tile] [Tile] [Tile] ... (27 real logos)    |
+-------------------------------------------------------------------------+
| VERIFIED FIGURES BAND (white, hairline top/bottom rules)                |
| 12+ Years since 2014 | 6 Solution areas | 27 Client orgs | 1-1000 kVA   |
+-------------------------------------------------------------------------+
| SOLUTIONS EDITORIAL LIST (white)                                        |
| IT Infrastructure Solutions       | Servers, desktops...  | [Photo rev] |
| Networking and Security Solutions | Cabling, LAN, WAN...  |             |
| ... (6 full-width rows separated by hairline rules; focus/tap reveals)  |
+-------------------------------------------------------------------------+
| AMC FEATURE BAND (purple-700, white text, orange CTA)                   |
| Annual maintenance contracts across desktops, printers, LAN and UPS     |
+-------------------------------------------------------------------------+
| WHY ORGANISATIONS CHOOSE US (mist-50, asymmetric 7/5 split + photo)     |
+-------------------------------------------------------------------------+
| SECTORS (white, 4 large architectural panels with photography)          |
+-------------------------------------------------------------------------+
| HOW AN ENGAGEMENT WORKS (mist-50, true sequence 01 to 04)               |
| 01 Assessment, 02 Proposal, 03 Supply and install, 04 AMC support        |
+-------------------------------------------------------------------------+
|FAQ PREVIEW (white, 3 expandable native/ARIA accordions to /faq/)       |
+-------------------------------------------------------------------------+
| CLOSING BAND + FOOTER (purple-900 structural footer, white logo tile)   |
+-------------------------------------------------------------------------+
```

### Pillar Page Template Wireframe

```text
[Breadcrumbs: Home / Solutions / Pillar Name]
+-------------------------------------------------------------------------+
| SPLIT HERO: H1 + 2-sentence summary + CTA | Curated pillar photograph   |
+-------------------------------------------------------------------------+
| WHAT THIS COVERS (mist-50: structured category blocks from profile)     |
+-------------------------------------------------------------------------+
| SPECIALIST SOLUTIONS IN THIS AREA (white: horizontal editorial links)   |
+-------------------------------------------------------------------------+
| WHO USES THIS (mist-50: links to matching sector pages)                 |
+-------------------------------------------------------------------------+
| WHEN AN ORGANISATION NEEDS THIS + RELATED FAQ + TWO-PATH CLOSING BAND   |
+-------------------------------------------------------------------------+
```

### Service Page Template Wireframe

```text
[Breadcrumbs: Home / Solutions / Pillar Name / Service Name]
+-------------------------------------------------------------------------+
| SPLIT HERO: H1 + 2-sentence summary + topic CTA | Service photograph    |
+-------------------------------------------------------------------------+
| WHAT WE PROVIDE (mist-50: profile checklist items)                      |
+-------------------------------------------------------------------------+
| WHERE IT IS USED (sectors) + RELATED SERVICES (sibling links)           |
+-------------------------------------------------------------------------+
| NEUTRAL TECHNOLOGY EXPLAINER + 2-3 FAQ ITEMS + TOPIC-PREFILLED CTA      |
+-------------------------------------------------------------------------+
```

## 5. Self-Critique and Plan Revisions

Before building, we reviewed this plan against generic AI defaults and the reference media (`media/main design template.png`, `Screenshot 2026-10-28...`):
1. Revision 1: Early draft sketched a 3x2 grid of rounded cards for the 6 solution pillars. That looks identical to default SaaS marketing kits and mirrors the Redington grid. Revised to a full-width editorial list with hairline rules, three child service links per row, and a single crisp photograph reveal on hover/focus/desktop (with fixed thumbnail on touch devices).
2. Revision 2: Early draft put small pill eyebrows (`ENTERPRISE IT`, `POWER SOLUTIONS`) above every H2. Rule 9.2 and frontend design standards flag uppercase tracked eyebrows as template noise. Removed all uppercase eyebrows; headings speak directly.
3. Revision 3: Confirmed contrast on `--orange-700` over `--mist-50` is 4.49:1 (0.01 short of AA 4.5:1). Restricted `--orange-700` text strictly to `--white` backgrounds (5.00:1) and used `--purple-700` (9.73:1) on `--mist-50`.
4. Revision 4: Hero layered technology stack uses six stacked isometric/perspective CSS+SVG architectural planes representing "every layer of technology" without pictograms or decorative icons, degrading to a clean accessible 6-link list when JS is off and converting to a vertical interactive accordion under 900 px.
5. Revision 5: Retained numbered markers exclusively on "How an engagement works" (steps 01 to 04), removing all numbering from the six pillars and five "Why choose us" statements.
