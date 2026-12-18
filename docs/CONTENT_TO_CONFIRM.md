# Content to Confirm and Placeholder Register

This register tracks two categories of items across the Varun Shree Infotech Pvt. Ltd. website:

1. **PLACEHOLDER (`TODO_CONFIRM`)**: Missing data stored in `src/data/site.json` (and empty proof arrays in `src/data/testimonials.json` and `src/data/case-studies.json`). Production builds (`npm run build`) intentionally fail until every `TODO_CONFIRM` value in `src/data/site.json` is replaced.
2. **CONFIRM**: Factual statements carried over from the Varun Systems company profiles or structured templates that the owner must verify before launch.

---

## Part 1: Blocking Placeholders (`TODO_CONFIRM` in `src/data/site.json`)

| Key | Current Value | Where Used | Action Needed |
|---|---|---|---|
| `siteUrl` | `TODO_CONFIRM` | All canonical tags, Open Graph URLs, `sitemap.xml`, `robots.txt`, JSON-LD | Supply the final production HTTPS origin, for example `https://varunshreeinfotech.in`. |
| `canonicalHostRule` | `TODO_CONFIRM` | `public/_redirects` and host DNS settings | Confirm whether canonical URLs use the bare domain or `www`. |
| `email` | `TODO_CONFIRM` | `/contact/`, `/request-a-quote/`, `/service-request/`, `/privacy-policy/`, footer, JSON-LD | Supply the official email address for Varun Shree Infotech Pvt. Ltd. (legacy `varunsystems@outlook.com` and `info@varunsystems.in` were excluded). |
| `formEndpoint` | `TODO_CONFIRM` | `/contact/`, `/request-a-quote/`, `/service-request/`, `/solutions/manpower-supply/`, `_headers` CSP | Connect a static form backend (for example Formspree or Netlify Forms) and paste its endpoint URL. |
| `businessHours` | `TODO_CONFIRM` | `/contact/` (hidden until supplied) | Supply official office working days and hours. |
| `socialLinks.linkedin` | `TODO_CONFIRM` | Footer and JSON-LD `sameAs` (hidden until supplied) | Supply corporate LinkedIn page URL if active, or remove the key. |
| `socialLinks.x` | `TODO_CONFIRM` | Footer and JSON-LD `sameAs` (hidden until supplied) | Supply corporate X profile URL if active, or remove the key. |
| `googleSiteVerification` | `TODO_CONFIRM` | Global `<head>` verification meta tag (hidden until supplied) | Add token when verifying the property in Google Search Console. |
| `bingSiteVerification` | `TODO_CONFIRM` | Global `<head>` verification meta tag (hidden until supplied) | Add token when verifying the property in Bing Webmaster Tools. |

### Optional Data-Driven Proof Files (Not Blocking)

| File | Current State | Where Rendered | Action Needed |
|---|---|---|---|
| `src/data/testimonials.json` | Empty `items: []` | `/` (hidden when empty) | Add written client testimonials only after securing documented permission (`permissionConfirmed: true`). |
| `src/data/case-studies.json` | Empty `items: []` | `/` (hidden when empty) | Add project summaries only with written client approval (`permissionConfirmed: true`). |

---

## Part 2: Profile Items and Decisions Requiring Owner Confirmation (`CONFIRM`)

| ID | Item | Default Shipped | Affected Pages | Confirmation Required |
|---|---|---|---|---|
| C-01 | Office address | `F-403, 4th floor, Dasaiah Plaza, 12-5-37, Patel Nagar, Moosapet, Hyderabad, Telangana 500018` (PDF2) | `/`, `/about/`, `/contact/`, `/privacy-policy/`, `/terms-of-use/`, Footer, JSON-LD | Confirm the Moosapet address from PDF2 applies to Varun Shree Infotech Pvt. Ltd. (PDF1 listed `HIG-40, Bharath Nagar Colony, Hyderabad 500081`). |
| C-02 | Telephone numbers | `+91 98489 52992` and `+91 92469 61768` (PDF1) | `/`, `/contact/`, `/request-a-quote/`, `/service-request/`, Mobile action bar, Footer, JSON-LD | Confirm both phone numbers remain active for Varun Shree Infotech Pvt. Ltd. |
| C-03 | Founding year | `2014` | `/`, `/about/`, JSON-LD `foundingDate` | Confirm whether 2014 is retained as the operational founding year under Varun Shree Infotech Pvt. Ltd., or update `foundedYear` in `site.json`. |
| C-04 | Leadership profile | `Mr. Veerendra`, "more than 7 years of background in IT marketing and services" | `/about/` | Confirm name spelling, current role/title and experience phrasing. |
| C-05 | Service geography | `Hyderabad, Telangana and Andhra Pradesh` | `/`, `/about/`, `/solutions/*`, `/sectors/*`, `/contact/`, `/faq/` | Confirm exact current coverage (PDF1 originally wrote Andhra Pradesh). |
| C-06 | Supplied hardware brands | `HP, Compaq, IBM, Dell, Acer, HCL, Zenith, Samsung, Canon` ("brands we supply and service") | `/about/`, `/solutions/it-infrastructure/`, `/solutions/desktops-laptops-workstations/`, `/solutions/servers-and-storage/`, `/solutions/printers-copiers-peripherals/`, `/faq/` | Confirm current brands and whether any formal OEM partner status exists. Do not state "authorised partner" without OEM certification. |
| C-07 | Proactive AMC monitoring | "Networks and computers under a service contract are proactively monitored." | `/solutions/amc-and-support/`, `/solutions/annual-maintenance-contracts/`, `/solutions/networking-and-security/`, `/solutions/network-security/`, `/faq/` | Source text on PDF1 page 10 was cut off. Confirm exact scope of monitoring included in service contracts. |
| C-08 | Engagement sequence | 4 steps: Assessment and requirements, Proposal and quotation, Supply and installation, Support and AMC | `/` | Process sequence structured for clarity as source profiles do not define formal engagement stages. Confirm wording accurately reflects internal workflow. |
| C-09 | Client logo display permission | All 27 logos shown when `showClientLogos: true` | `/`, `/clients/`, `/sectors/*` | Confirm permission from all 27 client organisations, especially central and state government and university seals (`ESIC`, `HMWSSB`, `APSCHE`, `A.P. State Police Housing Corporation Limited`, `Krishna University`, `Osmania University`, `College of Agriculture`, `IIRM`, `Krishi Vigyan Kendra`, `NIMS`). Toggle `showClientLogos` to `false` in `site.json` if needed. |
| C-10 | Unreadable education seal | Labelled "Educational institution (name to confirm)" (`Estd. 1987`) | `/clients/`, `/sectors/government/` | Inspect original source artwork and provide the exact institution name for `src/data/clients.json`. |
| C-11 | Tentative sector mapping and `Vaibhavi` | 26 clients mapped to 4 sector groups; `Vaibhavi` shown on `/clients/` only | `/clients/`, `/sectors/government/`, `/sectors/corporate-and-healthcare/`, `/sectors/manufacturing-and-industrial/`, `/sectors/infrastructure-and-hospitality/` | Verify every client sits in the right sector category and clarify which sector `Vaibhavi` belongs to. |
| C-12 | Photograph web usage licences | 26 photographs extracted from PDF1 and PDF2 | All content pages | Confirm that all stock and illustrative photographs embedded in PDF1 and PDF2 are licensed for public website display. |
| C-13 | Omission of legacy WiMAX | Written as "Wi-Fi access points" (WiMAX omitted) | `/solutions/wireless-and-wan-networking/` | Confirm WiMAX is no longer supplied or supported. |
| C-14 | Legal templates | Draft privacy policy (referencing Digital Personal Data Protection Act, 2023) and terms of use | `/privacy-policy/`, `/terms-of-use/` | Have a qualified legal adviser review both documents before launch. |
