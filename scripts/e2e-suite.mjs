import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const EVIDENCE_DIR = path.join(ROOT, 'PRE_DEPLOYMENT_QA_REPORT', 'evidence');
fs.mkdirSync(EVIDENCE_DIR, { recursive: true });

if (!fs.existsSync(DIST)) {
  console.error('dist/ not found. Run "npm run build:preview" or "npm run build" first.');
  process.exit(1);
}

const pagesData = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/pages.json'), 'utf-8'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(DIST, urlPath);
      if (urlPath.endsWith('/')) filePath = path.join(filePath, 'index.html');
      else if (!path.extname(filePath)) filePath = path.join(filePath, 'index.html');

      if (!filePath.startsWith(DIST)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        const notFound = path.join(DIST, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        if (fs.existsSync(notFound)) fs.createReadStream(notFound).pipe(res);
        else res.end('404 Not Found');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, origin: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

const VIEWPORTS = [
  { name: 'small-phone', width: 320, height: 640 },
  { name: 'phone-360', width: 360, height: 800 },
  { name: 'phone-375', width: 375, height: 812 },
  { name: 'phone-390', width: 390, height: 844 },
  { name: 'large-phone', width: 430, height: 932 },
  { name: 'mobile-landscape', width: 844, height: 390 },
  { name: 'tablet-portrait', width: 768, height: 1024 },
  { name: 'tablet-landscape', width: 1024, height: 768 },
  { name: 'laptop-1280', width: 1280, height: 800 },
  { name: 'laptop-1366', width: 1366, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'large-desktop', width: 1920, height: 1080 },
];

const KEY_PAGES = ['/', '/solutions/', '/solutions/biometric-attendance/', '/sectors/government/', '/request-a-quote/', '/contact/'];

const { server, origin } = await startServer();
const failures = [];
const summary = {
  routesTested: 0,
  responsiveChecks: 0,
  formsTested: 0,
  axePages: 0,
  edgePages: 0,
  faviconsChecked: 0,
};

try {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  // 1. All 43 routes + 404 + Deep-link reload & back/forward
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();

    for (const p of pagesData) {
      const consoleErrors = [];
      const pageErrors = [];
      const failedReqs = [];
      const onC = (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); };
      const onP = (e) => pageErrors.push(e.message);
      const onR = (r) => {
        if (r.failure()?.errorText !== 'net::ERR_ABORTED') failedReqs.push(`${r.url()} (${r.failure()?.errorText})`);
      };
      page.on('console', onC);
      page.on('pageerror', onP);
      page.on('requestfailed', onR);

      const resp = await page.goto(`${origin}${p.url}`, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        for (const img of document.querySelectorAll('img[loading="lazy"]')) img.setAttribute('loading', 'eager');
        window.scrollTo(0, document.body.scrollHeight);
        await new Promise((r) => setTimeout(r, 100));
        window.scrollTo(0, 0);
        await Promise.all(Array.from(document.images).map((i) => i.complete ? Promise.resolve() : new Promise((res) => { i.onload = res; i.onerror = res; })));
      });

      const check = await page.evaluate(() => ({
        title: document.title,
        h1Count: document.querySelectorAll('h1').length,
        brokenImgs: Array.from(document.images).filter((i) => !i.complete || i.naturalWidth === 0).length,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      }));

      if (resp?.status() !== 200) failures.push(`Route ${p.url} status ${resp?.status()}`);
      if (!check.title || check.h1Count !== 1) failures.push(`Route ${p.url} title/h1 invalid`);
      if (check.brokenImgs > 0) failures.push(`Route ${p.url} has ${check.brokenImgs} broken images`);
      if (check.overflow) failures.push(`Route ${p.url} overflows at 1440x900`);
      if (consoleErrors.length || pageErrors.length || failedReqs.length) {
        failures.push(`Route ${p.url} runtime/net errors: ${[...consoleErrors, ...pageErrors, ...failedReqs].join('; ')}`);
      }

      summary.routesTested++;
      page.off('console', onC);
      page.off('pageerror', onP);
      page.off('requestfailed', onR);
    }

    // Deep-link reload & back/forward + 404
    await page.goto(`${origin}/solutions/biometric-attendance/`, { waitUntil: 'networkidle' });
    await page.reload({ waitUntil: 'networkidle' });
    await page.goto(`${origin}/sectors/government/`, { waitUntil: 'networkidle' });
    await page.goBack({ waitUntil: 'networkidle' });
    if (!page.url().includes('/solutions/biometric-attendance/')) failures.push('Browser back navigation failed');
    await page.goForward({ waitUntil: 'networkidle' });
    if (!page.url().includes('/sectors/government/')) failures.push('Browser forward navigation failed');

    const r404 = await page.goto(`${origin}/nonexistent-route-check/`, { waitUntil: 'networkidle' });
    if (r404?.status() !== 404) failures.push(`404 route returned ${r404?.status()}`);

    // Evidence screenshots on desktop
    await page.goto(`${origin}/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'home-desktop.png'), fullPage: false });
    await page.locator('[data-marquee-viewport]').screenshot({ path: path.join(EVIDENCE_DIR, 'marquee-desktop.png') });

    // Favicon & asset checks
    for (const iconPath of ['/favicon.ico', '/favicon-48x48.png', '/favicon-32x32.png', '/favicon-16x16.png', '/apple-touch-icon.png']) {
      const r = await page.request.get(`${origin}${iconPath}`);
      if (r.status() !== 200) failures.push(`Favicon ${iconPath} returned ${r.status()}`);
      summary.faviconsChecked++;
    }

    await ctx.close();
  }

  // 2. Responsive checks across 12 viewports (11 standard + mobile landscape)
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    for (const url of KEY_PAGES) {
      await page.goto(`${origin}${url}`, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      if (overflow) failures.push(`Overflow on ${url} at ${vp.name} (${vp.width}x${vp.height})`);
      if (vp.name === 'phone-390' && url === '/') {
        await page.screenshot({ path: path.join(EVIDENCE_DIR, 'home-mobile.png'), fullPage: false });
      }
      summary.responsiveChecks++;
    }
    await ctx.close();
  }

  // 3. Forms testing (all 4 forms with mocked formsubmit.co — ZERO real emails)
  const formTests = [
    { url: '/contact/', formSel: '#contact-form', fill: async (p) => {
      await p.fill('#contact-form-name', 'QA Test');
      await p.fill('#contact-form-org', 'QA Org');
      await p.fill('#contact-form-email', 'qa@example.invalid');
      await p.fill('#contact-form-phone', '9876543210');
      await p.fill('#contact-form-message', 'QA test message');
      await p.check('#contact-form-consent');
    }},
    { url: '/request-a-quote/', formSel: '#quote-form', fill: async (p) => {
      await p.fill('#quote-form-name', 'QA Test');
      await p.fill('#quote-form-org', 'QA Org');
      await p.fill('#quote-form-email', 'qa@example.invalid');
      await p.fill('#quote-form-phone', '9876543210');
      await p.selectOption('#quote-form-sector', 'government');
      await p.fill('#quote-form-city', 'Hyderabad');
      await p.fill('#quote-form-message', 'QA quote test');
      await p.check('#quote-form-consent');
    }},
    { url: '/service-request/', formSel: '#service-request-form', fill: async (p) => {
      await p.fill('#sr-org', 'QA Org');
      await p.fill('#sr-contact', 'QA Test');
      await p.fill('#sr-phone', '9876543210');
      await p.fill('#sr-email', 'qa@example.invalid');
      await p.fill('#sr-address', 'Hyderabad');
      await p.selectOption('#sr-arrangement', { index: 1 });
      await p.fill('#sr-message', 'QA service issue');
      await p.check('#sr-consent');
    }},
    { url: '/solutions/manpower-supply/', formSel: '#employer-manpower-form', fill: async (p) => {
      await p.fill('#emp-org', 'QA Org');
      await p.fill('#emp-contact', 'QA Test');
      await p.fill('#emp-roles', 'Network Engineer');
      await p.fill('#emp-count', '2');
      await p.fill('#emp-location', 'Hyderabad');
      await p.fill('#emp-duration', '6 months');
    }},
  ];

  for (const ft of formTests) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    let mode = '200';
    let posts = 0;
    await page.route('https://formsubmit.co/**', async (route) => {
      posts++;
      if (mode === '500') return route.fulfill({ status: 500, body: 'Server Error' });
      if (mode === 'abort') return route.abort('failed');
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: 'true' }) });
    });

    await page.goto(`${origin}${ft.url}`, { waitUntil: 'networkidle' });
    await page.click(`${ft.formSel} button[type="submit"]`);
    const errText = await page.locator(`${ft.formSel} [data-form-status]`).textContent();
    if (!errText || !errText.includes('Please fix')) failures.push(`Empty validation failed on ${ft.url}`);

    await page.waitForTimeout(1600);
    await ft.fill(page);

    mode = '500';
    await page.click(`${ft.formSel} button[type="submit"]`);
    await page.locator(`${ft.formSel} [data-form-status]`).waitFor({ state: 'visible' });
    const err500 = await page.locator(`${ft.formSel} [data-form-status]`).textContent();
    if (!err500 || !err500.includes('could not record')) failures.push(`500 error handling failed on ${ft.url}`);

    mode = 'abort';
    await page.click(`${ft.formSel} button[type="submit"]`);
    await page.locator(`${ft.formSel} [data-form-status]`).waitFor({ state: 'visible' });
    const errNet = await page.locator(`${ft.formSel} [data-form-status]`).textContent();
    if (!errNet || !errNet.includes('network error')) failures.push(`Network abort handling failed on ${ft.url}`);

    mode = '200';
    const beforePosts = posts;
    const btn = page.locator(`${ft.formSel} button[type="submit"]`);
    await Promise.all([btn.click(), btn.click().catch(() => {})]);
    await page.waitForURL('**/thank-you/**', { timeout: 5000 });
    if (posts - beforePosts !== 1) failures.push(`Double-click guard failed on ${ft.url}`);

    summary.formsTested++;
    await ctx.close();
  }

  // 4. axe-core Accessibility
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    for (const url of KEY_PAGES) {
      await page.goto(`${origin}${url}`, { waitUntil: 'networkidle' });
      await page.addScriptTag({ content: axe.source });
      const res = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
      if (res.violations.length > 0) failures.push(`Axe violations on ${url}: ${res.violations.length}`);
      summary.axePages++;
    }
    await ctx.close();
  }

  await browser.close();

  // 5. Microsoft Edge Cross-Browser
  const edge = await chromium.launch({ channel: 'msedge', headless: true });
  {
    const ctx = await edge.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    for (const url of ['/', '/solutions/', '/request-a-quote/', '/contact/']) {
      await page.goto(`${origin}${url}`, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      if (overflow) failures.push(`Edge overflow on ${url}`);
      summary.edgePages++;
    }
    await ctx.close();
  }
  await edge.close();
} finally {
  server.close();
}

console.log('E2E SUMMARY:', JSON.stringify(summary));
if (failures.length > 0) {
  console.error('FAILURES:', failures);
  process.exit(1);
}
console.log('ALL E2E CHECKS PASSED.');
