# Varun Shree Infotech Pvt. Ltd. Corporate Website Guide

Welcome to the website project folder for Varun Shree Infotech Pvt. Ltd. This guide is written for the site owner and non-technical editors. It explains how to preview the website on your computer, update contact information, swap photos or client logos, connect the enquiry forms, publish the site online, and submit the sitemap to search engines.

---

## 1. What this folder contains and how to preview on your computer

This project builds a fast static website (meaning plain HTML, CSS, JavaScript and image files inside the `dist/` folder that run on any web host with no database required).

Key folders:
- `src/data/site.json`: single control file holding your company name, office address, phone numbers, email, website address, form endpoint and brand list.
- `src/data/pages.json`: complete directory of all website pages, titles and descriptions.
- `src/data/clients.json`: list of all 27 client organisations and their logo files.
- `src/data/services.json`, `src/data/sectors.json`, `src/data/faq.json`: service descriptions, sector pages and frequently asked questions.
- `src/data/testimonials.json` and `src/data/case-studies.json`: empty files ready to store approved client quotes and project summaries once written permission is confirmed.
- `public/`: favicons, fonts, optimised images (`public/images/`) and `site.webmanifest`.
- `docs/`: inventory, design plan, `CONTENT_TO_CONFIRM.md` (checklist of items to verify before launch) and QA reports.
- `dist/`: finished website files created whenever you run a build command.

### Step-by-step local preview

1. Make sure Node.js (version 22 or newer) is installed on your computer.
2. Open a terminal (Command Prompt or PowerShell) inside this project folder.
3. If this is the first time running the project on this computer, install dependencies once:
   ```
   npm install
   ```
4. Start the local preview server:
   ```
   npm run dev
   ```
5. Open your web browser and go to the local address shown in the terminal (usually `http://localhost:4321/`).
6. To test the finished built output (`dist/` folder) locally:
   ```
   npm run build:preview
   npm run preview
   ```
   Then open the address shown in the terminal (usually `http://localhost:4321/`).

---

## 2. How to change phone numbers, email, address and domain

Every company contact detail is stored in one file: `src/data/site.json`. You do not need to edit any HTML pages.

1. Open `src/data/site.json` in Notepad, VS Code or any plain text editor.
2. Edit only the quoted text values on the right side of the colons:
   - `"address"` fields: update `"line1"`, `"line2"`, `"city"`, `"state"`, `"postalCode"` and `"full"`.
   - `"phones"`: update `"display"` (for example `"+91 92921 00145"`) and `"href"` (digits with country code and no spaces, for example `"+919292100145"`).
   - `"email"`: replace `"TODO_CONFIRM"` with your official email address (for example `"info@yourdomain.in"`).
   - `"siteUrl"`: replace `"TODO_CONFIRM"` with your full HTTPS website address without a trailing slash (for example `"https://varunshreeinfotech.in"`).
   - `"canonicalHostRule"`: replace `"TODO_CONFIRM"` with either `"bare-domain"` or `"www"`.
   - `"formEndpoint"`: replace `"TODO_CONFIRM"` with the URL provided by your form service (see Section 6).
   - `"businessHours"`: replace `"TODO_CONFIRM"` with your office hours (for example `"Monday to Saturday, 9:30 AM to 6:30 PM"`).
3. Save `src/data/site.json`.
4. Rebuild the site:
   - Before all `TODO_CONFIRM` entries are filled, run `npm run build:preview`.
   - Once every `TODO_CONFIRM` value has been replaced, run `npm run build` for the live search-indexed production build.

---

## 3. How to replace a photograph or add a client logo

### Turning the client logo wall on or off

If any organisation asks for its logo to be hidden temporarily, open `src/data/site.json`, change `"showClientLogos": true` to `"showClientLogos": false`, save the file and rebuild. Every client logo wall across the site turns off automatically.

### Adding a new client logo

1. Save a clear PNG or JPG version of the client logo (ideally 250 to 400 pixels wide on a transparent or clean white background) into `assets-source/clients/`.
2. Copy the image file (or add an entry in `scripts/build-images.mjs` under `CLIENTS`, matching existing entries with `slug`, `name`, `alt`, `sector` and `src`).
   Note on alt text: write out `"and"` instead of an ampersand, and do not add symbols or emojis.
3. Run the image processor:
   ```
   npm run images
   ```
4. Rebuild and verify the site (`npm run build:preview` and `npm run verify:preview`).

### Replacing a photograph

1. Place your new high-resolution photograph inside `assets-source/custom/` (recommended at least 1200 pixels wide for landscape hero photos).
2. Open `scripts/build-images.mjs`, locate the photo ID you want to replace inside the `PHOTOS` list (see `docs/00-inventory.md` for which photo ID belongs to each page), update `"src"` to point to your new file, and update `"alt"` with a plain description of the scene.
3. Run `npm run images`, then rebuild.

---

## 4. How to add a new page so navigation and sitemaps update automatically

`src/data/pages.json` controls the HTML sitemap (`/sitemap/`), `sitemap.xml`, `SITEMAP.md`, breadcrumbs and automated checks.

1. Add a new JSON object inside `src/data/pages.json` with:
   - `"url"`: clean lowercase path ending with `/` (for example `"/solutions/video-conferencing/"`).
   - `"navTitle"`: short label for menus and breadcrumbs.
   - `"h1"`: main visible page heading.
   - `"title"`: 50 to 60 character page title ending with `Varun Shree Infotech`.
   - `"description"`: 120 to 160 character page summary.
   - `"parent"`: URL of the parent page (for example `"/solutions/enterprise-av-and-collaboration/"`).
   - `"section"`: `"solutions"`, `"sectors"`, `"company"`, `"support"` or `"legal"`.
   - `"order"`: display number within its parent group.
   - `"indexable"`: `true`.
   - `"lastmod"`: today's date as `YYYY-MM-DD`.
   - `"template"`: matching template name.
2. Add the matching content entry (for example in `src/data/services.json` if it is a service, or create a new `.astro` file in `src/pages/`).
3. Run `npm run build` (or `npm run build:preview`). Both `dist/sitemap.xml`, `/sitemap/` and `SITEMAP.md` regenerate automatically from `pages.json`.

---

## 5. How to publish the site on a free static host and connect a custom domain

You can deploy the `dist/` folder or connect a GitHub repository to Vercel, Cloudflare Pages or Netlify.

### Option A: Deploying with Vercel (already configured via `vercel.json`)

1. Sign in to Vercel (`https://vercel.com`) using your GitHub account.
2. Click **Add New** and select **Project**.
3. Import your GitHub repository (`varun-shree-site`).
4. Vercel automatically detects `vercel.json`. By default, `vercel.json` runs `npm run build:preview` so unfinished placeholder sites stay unindexed.
5. Once you have filled in every `TODO_CONFIRM` field in `src/data/site.json`, change `"buildCommand"` in `vercel.json` from `"npm run build:preview"` to `"npm run build"` and push to GitHub.
6. To connect your custom domain:
   - Open your project on Vercel, select **Settings**, then **Domains**.
   - Enter your domain (for example `varunshreeinfotech.in`).
   - Copy the A record (`76.76.21.21`) and CNAME record (`cname.vercel-dns.com`) shown by Vercel into your domain registrar's DNS panel.
   - Wait for SSL certificate verification (usually a few minutes), then update `siteUrl` in `src/data/site.json` and switch `vercel.json` to `npm run build`.

### Option B: Deploying directly to Cloudflare Pages or Netlify

1. Log in to Cloudflare Pages or Netlify and create a new site connected to your GitHub repository (or upload the `dist/` folder directly).
2. Set the Build Command to `npm run build` (once `TODO_CONFIRM` fields are complete) and Build Output Directory to `dist`.
3. Cloudflare Pages and Netlify automatically apply `dist/_headers` (security headers) and `public/_redirects`.
4. Add your custom domain in the host's **Custom Domains** panel and update your DNS records as instructed on screen.

---

## 6. How to connect the enquiry forms

All website forms (`Request a quote`, `Service request and AMC enquiry`, `Contact`, and `Manpower`) are static HTML forms that submit to an external form service endpoint.

1. Create an account on a static form provider such as Formspree (`https://formspree.io`) or Web3Forms / Netlify Forms.
2. Create a form endpoint and set your official company email address as the recipient.
3. Copy the HTTPS form endpoint URL (for example `https://formspree.io/f/yourformid`).
4. Paste that URL into `"formEndpoint"` inside `src/data/site.json`.
5. If deploying on Vercel, also add that provider's origin (for example `https://formspree.io`) to `connect-src` and `form-action` inside `vercel.json` (`dist/_headers` updates automatically during `npm run build`).
6. Rebuild and test one enquiry submission in your browser to confirm delivery and the redirect to `/thank-you/`.

---

## 7. How to submit the sitemap to Google Search Console and Bing Webmaster Tools

Only submit the sitemap after replacing all `TODO_CONFIRM` values and publishing with `npm run build` (so `robots.txt` allows crawling and pages do not have `noindex`).

### Google Search Console

1. Open Google Search Console (`https://search.google.com/search-console`) and click **Add property**.
2. Choose **Domain** or **URL prefix** matching your live `siteUrl`.
3. Verify ownership using DNS TXT verification or copy the HTML verification token into `"googleSiteVerification"` in `src/data/site.json`, rebuild and deploy.
4. Once verified, select **Sitemaps** in the left sidebar.
5. Type `sitemap.xml` into **Add a new sitemap** and click **Submit**.

### Bing Webmaster Tools

1. Open Bing Webmaster Tools (`https://www.bing.com/webmasters`) and sign in.
2. Import your verified property directly from Google Search Console, or paste the verification code into `"bingSiteVerification"` in `src/data/site.json`, rebuild and deploy.
3. Open **Sitemaps**, click **Submit sitemap**, enter `https://yourdomain.in/sitemap.xml`, and click **Submit**.

---

## 8. How to run the verification script and read the results

Run the verification script after any content or structural edit:

- Preview verification (allows `TODO_CONFIRM` placeholders inside `site.json`, enforces `noindex` and `Disallow: /`):
  ```
  npm run build:preview
  npm run verify:preview
  ```
- Production verification (requires all placeholders filled and production indexing enabled):
  ```
  npm run build
  npm run verify
  ```
- Browser, accessibility and Lighthouse verification:
  ```
  npm run qa:browser
  ```

What each output check confirms:
- **Favicon check**: verifies `favicon.ico` (16, 32 and 48 pixel icons), PNG icons, touch icon, maskable icon and `site.webmanifest`.
- **Symbol and text scan**: fails if any emoji, pictograph, symbol character, ampersand in visible copy, or disallowed decoration enters HTML, CSS, docs or filenames.
- **Sitemap and crawl graph**: confirms `sitemap.xml`, `robots.txt`, `/sitemap/` and every footer link match `pages.json`, every URL returns HTTP 200, and every indexable page is reachable within 3 clicks of Home.
- **Head and content checks**: verifies unique 50 to 60 character titles, unique 120 to 160 character descriptions, single H1 per page, explicit image sizes, minimum word lengths, strict CSP compliance and zero leakage of legacy names or `TODO_CONFIRM`.

---

## 9. Placeholders and confirmation checklist before launch

Full details and page mappings are stored in `docs/CONTENT_TO_CONFIRM.md`. Complete these steps before running `npm run build` for launch:

Required blocking placeholders (`src/data/site.json`):
1. `siteUrl` (production HTTPS domain)
2. `canonicalHostRule` (apex vs `www`)
3. `email` (official corporate email address)
4. `formEndpoint` (live form receiver URL)
5. `businessHours` (office working hours)
6. `googleSiteVerification` and `bingSiteVerification` (webmaster verification codes, or empty string if verifying via DNS TXT)
7. `socialLinks.linkedin` and `socialLinks.x` (official corporate social URLs, or delete unused keys)

Items copied from legacy profiles requiring owner sign-off (`docs/CONTENT_TO_CONFIRM.md`):
- Confirm Moosapet Hyderabad address (`F-403, 4th floor, Dasaiah Plaza...`) and phone numbers (`+91 92921 00145`, `+91 94945 57373`).
- Confirm founding year (`2014`), leadership summary (`Mr. Veerendra`), and geographic service area (`Hyderabad, Telangana and Andhra Pradesh`).
- Confirm hardware brand list, proactive AMC monitoring wording, and the 4-stage engagement sequence.
- Confirm display permissions for all 27 client logos (especially government and university bodies), confirm the name of the unreadable `Estd. 1987` institution seal, and confirm `Vaibhavi` sector placement.
- Confirm stock photo web usage licences and have a legal adviser review `/privacy-policy/` and `/terms-of-use/`.
