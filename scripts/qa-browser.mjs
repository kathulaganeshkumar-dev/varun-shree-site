import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { chromium } from 'playwright';
import axe from 'axe-core';
import lighthouse from 'lighthouse';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SCREENSHOT_DIR = path.join(
  'C:/Users/kathu/.gemini/antigravity/brain/5fe3fbc5-f4f5-4a7b-8fa4-f55e77be36c5/scratch/screenshots'
);
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

const CSP_VALUE =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'";

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const u = new URL(req.url || '/', 'http://127.0.0.1');
    let p = decodeURIComponent(u.pathname);
    let full = path.join(DIST, p);
    if (fs.existsSync(full) && fs.statSync(full).isDirectory()) {
      full = path.join(full, 'index.html');
    }
    if (!fs.existsSync(full)) {
      const notFound = path.join(DIST, '404.html');
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(notFound).pipe(res);
      return;
    }
    const ext = path.extname(full).toLowerCase();
    const isImmutable = p.startsWith('/fonts/') || p.startsWith('/images/') || p.startsWith('/_astro/') || p.startsWith('/js/');
    const isCompressible = ['.html', '.css', '.js', '.json', '.xml', '.txt', '.webmanifest'].includes(ext);
    const acceptEnc = String(req.headers['accept-encoding'] || '');
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Security-Policy': CSP_VALUE,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
      ...(isImmutable ? { 'Cache-Control': 'public, max-age=31536000, immutable' } : {}),
    };
    if (isCompressible && acceptEnc.includes('gzip')) {
      res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
      fs.createReadStream(full).pipe(zlib.createGzip()).pipe(res);
      return;
    }
    res.writeHead(200, headers);
    fs.createReadStream(full).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

const TEST_WIDTHS = [
  { name: '320x568', width: 320, height: 568 },
  { name: '360x780', width: 360, height: 780 },
  { name: '390x844', width: 390, height: 844 },
  { name: '414x896', width: 414, height: 896 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '820x1180', width: 820, height: 1180 },
  { name: '844x390-land', width: 844, height: 390 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1920x1080', width: 1920, height: 1080 },
];

const TEMPLATE_URLS = [
  { slug: 'home', path: '/' },
  { slug: 'pillar', path: '/solutions/it-infrastructure/' },
  { slug: 'service', path: '/solutions/cctv-surveillance/' },
  { slug: 'sector', path: '/sectors/government/' },
  { slug: 'clients', path: '/clients/' },
  { slug: 'contact', path: '/contact/' },
  { slug: 'quote', path: '/request-a-quote/' },
];

const EXTRA_ROUTES_TO_AUDIT = [
  '/about/',
  '/solutions/',
  '/solutions/manpower-supply/',
  '/service-request/',
  '/faq/',
  '/sitemap/',
];

async function runPlaywrightQa(origin) {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox'],
  });

  const issues = [];
  const report = {
    responsiveChecks: 0,
    axeAudits: [],
    interactions: {},
    noJsCheck: {},
    reducedMotionCheck: {},
    screenshots: [],
  };

  try {
    // 1. Responsive matrix + screenshot captures + console/overflow/image check
    for (const vp of TEST_WIDTHS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();

      for (const tpl of TEMPLATE_URLS) {
        const consoleErrors = [];
        const pageErrors = [];
        const failedRequests = [];

        const onConsole = (msg) => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        };
        const onPageError = (err) => pageErrors.push(String(err));
        const onResponse = (resp) => {
          if (resp.status() >= 400 && !resp.url().includes('404')) {
            failedRequests.push(`${resp.status()} ${resp.url()}`);
          }
        };

        page.on('console', onConsole);
        page.on('pageerror', onPageError);
        page.on('response', onResponse);

        await page.goto(`${origin}${tpl.path}`, { waitUntil: 'networkidle' });

        // Force eager decoding of lazy images in DOM for measurement
        const metrics = await page.evaluate(async () => {
          const imgs = Array.from(document.querySelectorAll('img'));
          imgs.forEach((im) => {
            if (im.loading === 'lazy') im.loading = 'eager';
          });
          await Promise.all(
            imgs.map(
              (im) =>
                im.complete ||
                new Promise((res) => {
                  im.addEventListener('load', res, { once: true });
                  im.addEventListener('error', res, { once: true });
                })
            )
          );

          const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
          const brokenImgs = imgs.filter((im) => im.naturalWidth === 0).map((im) => im.getAttribute('src'));
          const overUpscaled = imgs
            .map((im) => {
              const r = im.getBoundingClientRect();
              const ratio = im.naturalWidth > 0 ? r.width / im.naturalWidth : 0;
              return { src: im.getAttribute('src'), renderedW: Math.round(r.width), naturalW: im.naturalWidth, ratio };
            })
            .filter((x) => x.ratio > 1.51);

          return {
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth,
            overflow,
            brokenImgs,
            overUpscaled,
          };
        });

        page.off('console', onConsole);
        page.off('pageerror', onPageError);
        page.off('response', onResponse);

        report.responsiveChecks++;

        if (metrics.overflow) {
          issues.push(`Horizontal overflow at ${vp.name} on ${tpl.path} (${metrics.scrollWidth} > ${metrics.clientWidth})`);
        }
        if (metrics.brokenImgs.length > 0) {
          issues.push(`Broken images at ${vp.name} on ${tpl.path}: ${metrics.brokenImgs.join(', ')}`);
        }
        if (metrics.overUpscaled.length > 0) {
          issues.push(`Upscaled >1.5x image at ${vp.name} on ${tpl.path}: ${JSON.stringify(metrics.overUpscaled)}`);
        }
        if (consoleErrors.length > 0) {
          issues.push(`Console errors at ${vp.name} on ${tpl.path}: ${consoleErrors.join(' | ')}`);
        }
        if (pageErrors.length > 0) {
          issues.push(`Page errors at ${vp.name} on ${tpl.path}: ${pageErrors.join(' | ')}`);
        }
        if (failedRequests.length > 0) {
          issues.push(`Failed network requests at ${vp.name} on ${tpl.path}: ${failedRequests.join(' | ')}`);
        }

        // Save crisp visual review screenshots at representative desktop, tablet, and phone widths
        if (['320x568', '360x780', '390x844', '768x1024', '1440x900'].includes(vp.name)) {
          if (vp.name === '320x568' && tpl.slug !== 'home') {
            // Only capture home at 320px to confirm tight mobile header
          } else {
            const fname = `${tpl.slug}-${vp.name}.png`;
            await page.screenshot({ path: path.join(SCREENSHOT_DIR, fname), fullPage: false });
            report.screenshots.push(fname);
          }
          if (tpl.slug === 'home' && (vp.name === '390x844' || vp.name === '1440x900')) {
            const fullName = `${tpl.slug}-${vp.name}-full.png`;
            await page.screenshot({ path: path.join(SCREENSHOT_DIR, fullName), fullPage: true });
            report.screenshots.push(fullName);
          }
        }
      }
      await context.close();
    }

    // 2. Axe-core WCAG 2.2 AA accessibility audit across all templates + key routes
    const a11yContext = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      bypassCSP: true,
    });
    const a11yPage = await a11yContext.newPage();
    const auditPaths = [...TEMPLATE_URLS.map((t) => t.path), ...EXTRA_ROUTES_TO_AUDIT];

    for (const p of auditPaths) {
      await a11yPage.goto(`${origin}${p}`, { waitUntil: 'networkidle' });
      await a11yPage.addScriptTag({ content: axe.source });
      const axeRes = await a11yPage.evaluate(async () => {
        return await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
        });
      });
      const seriousOrCritical = axeRes.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      report.axeAudits.push({
        path: p,
        totalViolations: axeRes.violations.length,
        seriousOrCritical: seriousOrCritical.length,
        violations: axeRes.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
      });
      if (seriousOrCritical.length > 0) {
        issues.push(`Axe serious/critical violations on ${p}: ${JSON.stringify(seriousOrCritical.map((v) => v.id))}`);
      }
    }
    await a11yContext.close();

    // 3. Interactive checks (Mobile Drawer, Hero Stack, Marquee Pause, Topic Pre-fill, Form Validation)
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto(`${origin}/`, { waitUntil: 'networkidle' });
    await mobPage.click('[data-drawer-open]');
    const drawerVisible = await mobPage.isVisible('[data-mobile-drawer]');
    await mobPage.keyboard.press('Escape');
    const drawerClosedOnEsc = !(await mobPage.isVisible('[data-mobile-drawer]'));
    report.interactions.mobileDrawerOpenAndEsc = drawerVisible && drawerClosedOnEsc;
    if (!report.interactions.mobileDrawerOpenAndEsc) {
      issues.push('Mobile drawer open/Escape close check failed');
    }
    await mobCtx.close();

    const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const deskPage = await deskCtx.newPage();
    await deskPage.goto(`${origin}/`, { waitUntil: 'networkidle' });

    // Hover open, bridge traversal into panel, pillar highlight, screenshot, hover-leave close
    const triggerBox = await deskPage.locator('[data-mega-trigger]').boundingBox();
    if (!triggerBox) {
      issues.push('Desktop mega-menu trigger bounding box missing');
    } else {
      await deskPage.mouse.move(triggerBox.x + triggerBox.width / 2, triggerBox.y + triggerBox.height / 2);
      await deskPage.waitForTimeout(120);
      const megaOpenedOnHover = await deskPage.isVisible('[data-mega-panel]');
      const backdropVisible = await deskPage.isVisible('[data-mega-backdrop]');
      await deskPage.locator('[data-mega-pillar="it-infrastructure"]').hover();
      await deskPage.waitForTimeout(80);
      const highlightedCount = await deskPage.locator('.mega-service-link.is-highlighted').count();
      await deskPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-mega-menu-1440x900.png'), fullPage: false });
      report.screenshots.push('desktop-mega-menu-1440x900.png');
      // Move pointer away to dimmed backdrop below panel
      await deskPage.mouse.move(200, 760);
      await deskPage.waitForTimeout(260);
      const megaClosedOnLeave = !(await deskPage.isVisible('[data-mega-panel]'));
      report.interactions.desktopMegaMenuHover =
        megaOpenedOnHover && backdropVisible && highlightedCount === 3 && megaClosedOnLeave;
      if (!report.interactions.desktopMegaMenuHover) {
        issues.push(
          `Desktop mega-menu hover check failed (open=${megaOpenedOnHover}, backdrop=${backdropVisible}, highlighted=${highlightedCount}, closed=${megaClosedOnLeave})`
        );
      }
    }

    const heroNarrativeVisible = await deskPage.isVisible('.hero-narrative');
    const heroHeadingVisible = await deskPage.isVisible('#home-hero-title');
    report.interactions.heroContentReady = heroNarrativeVisible && heroHeadingVisible;
    if (!report.interactions.heroContentReady) issues.push('Hero heading or narrative missing on desktop');

    await deskPage.locator('[data-marquee-viewport]').hover();
    const marqueePlayState = await deskPage.locator('.marquee-track').evaluate((el) => getComputedStyle(el).animationPlayState);
    const clientLogoFilter = await deskPage.locator('.client-tile img').first().evaluate((el) => getComputedStyle(el).filter);
    report.interactions.marqueeHoverAndOriginalColor = marqueePlayState === 'paused' && clientLogoFilter === 'none';
    if (!report.interactions.marqueeHoverAndOriginalColor) {
      issues.push(`Marquee hover pause or full-color check failed (playState=${marqueePlayState}, filter=${clientLogoFilter})`);
    }

    // Topic prefill + validation on quote form
    await deskPage.goto(`${origin}/request-a-quote/?topic=cctv-surveillance`, { waitUntil: 'networkidle' });
    const cctvChecked = await deskPage.locator('#quote-form-area-surveillance-and-access-control').isChecked();
    await deskPage.click('#quote-form button[type="submit"]');
    const nameInvalid = await deskPage.locator('#quote-form-name').getAttribute('aria-invalid');
    const statusVisible = await deskPage.isVisible('#quote-form [data-form-status]');
    report.interactions.topicPrefillAndFormValidation = cctvChecked && nameInvalid === 'true' && statusVisible;
    if (!report.interactions.topicPrefillAndFormValidation) {
      issues.push('Topic query pre-fill or form validation failed');
    }
    await deskCtx.close();

    // 4. No-JS check
    const noJsCtx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } });
    const noJsPage = await noJsCtx.newPage();
    await noJsPage.goto(`${origin}/`, { waitUntil: 'networkidle' });
    const noJsEditorialRows = await noJsPage.locator('.editorial-row').evaluateAll(
      (els) => els.filter((el) => getComputedStyle(el).display !== 'none').length
    );
    const noJsNarrativeVisible = await noJsPage.isVisible('.hero-narrative');
    const noJsTitle = await noJsPage.locator('h1').textContent();
    report.noJsCheck = { allSixSolutionPillarsReadable: noJsEditorialRows === 6, heroNarrativeVisible: noJsNarrativeVisible, h1: noJsTitle };
    if (noJsEditorialRows !== 6 || !noJsNarrativeVisible) {
      issues.push(`No-JS check expected 6 visible solution pillars and readable hero narrative (pillars=${noJsEditorialRows}, narrative=${noJsNarrativeVisible})`);
    }
    await noJsCtx.close();

    // 5. Reduced motion check
    const rmCtx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(`${origin}/`, { waitUntil: 'networkidle' });
    const rmMarquee = await rmPage.locator('.marquee-track').evaluate((el) => {
      const st = getComputedStyle(el);
      const vp = el.parentElement.getBoundingClientRect();
      const tr = el.getBoundingClientRect();
      return { animationName: st.animationName, display: st.display, fillsWidth: Math.abs(tr.width - vp.width) < 2 };
    });
    await rmPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'home-reduced-motion-1440x900.png'), fullPage: false });
    report.screenshots.push('home-reduced-motion-1440x900.png');
    report.reducedMotionCheck = { marqueeAnimationName: rmMarquee.animationName, marqueeDisplay: rmMarquee.display, fillsWidth: rmMarquee.fillsWidth };
    if (rmMarquee.animationName !== 'none' || rmMarquee.display !== 'grid' || !rmMarquee.fillsWidth) {
      issues.push(`Reduced motion marquee check failed: ${JSON.stringify(rmMarquee)}`);
    }
    await rmCtx.close();
  } finally {
    await browser.close();
  }

  return { report, issues };
}

async function runLighthouseAudits(origin) {
  const lhResults = [];
  const issues = [];
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--remote-debugging-port=9222', '--no-sandbox'],
  });

  try {
    for (const tpl of TEMPLATE_URLS) {
      for (const formFactor of ['mobile', 'desktop']) {
        const flags = {
          port: 9222,
          output: 'json',
          logLevel: 'error',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
          formFactor,
          screenEmulation:
            formFactor === 'desktop'
              ? { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }
              : { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
        };

        const runnerResult = await lighthouse(`${origin}${tpl.path}`, flags);
        const cats = runnerResult.lhr.categories;
        const audits = runnerResult.lhr.audits;
        const seoRefs = cats.seo.auditRefs.filter((r) => r.weight > 0 && r.id !== 'is-crawlable');
        const seoTechnicalPass = seoRefs.every((r) => (audits[r.id]?.score ?? 1) === 1);
        const isPreviewBlocked = (audits['is-crawlable']?.score ?? 1) === 0;
        const row = {
          template: tpl.slug,
          path: tpl.path,
          formFactor,
          performance: Math.round((cats.performance.score || 0) * 100),
          accessibility: Math.round((cats.accessibility.score || 0) * 100),
          bestPractices: Math.round((cats['best-practices'].score || 0) * 100),
          seoPreviewScore: Math.round((cats.seo.score || 0) * 100),
          seoTechnical100: seoTechnicalPass,
          previewNoindexActive: isPreviewBlocked,
          lcpMs: Math.round(audits['largest-contentful-paint']?.numericValue || 0),
          cls: Number((audits['cumulative-layout-shift']?.numericValue || 0).toFixed(4)),
          transferBytes: Math.round(audits['total-byte-weight']?.numericValue || 0),
        };
        lhResults.push(row);

        if (row.performance < 90) issues.push(`Lighthouse Performance ${row.performance} < 90 (${tpl.path} ${formFactor})`);
        if (row.accessibility < 100) issues.push(`Lighthouse Accessibility ${row.accessibility} < 100 (${tpl.path} ${formFactor})`);
        if (row.bestPractices < 95) issues.push(`Lighthouse Best Practices ${row.bestPractices} < 95 (${tpl.path} ${formFactor})`);
        if (!row.seoTechnical100) issues.push(`Lighthouse technical SEO audits (excluding intentional preview noindex) failed (${tpl.path} ${formFactor})`);
      }
    }
  } finally {
    await browser.close();
  }

  return { lhResults, issues };
}

async function main() {
  const server = await startStaticServer();
  const port = server.address().port;
  const origin = `http://127.0.0.1:${port}`;
  console.log(`Serving dist/ on ${origin} for browser and Lighthouse QA...`);

  try {
    const pw = await runPlaywrightQa(origin);
    const lh = await runLighthouseAudits(origin);

    const allIssues = [...pw.issues, ...lh.issues];
    const fullOut = {
      timestamp: new Date().toISOString(),
      playwright: pw.report,
      lighthouse: lh.lhResults,
      issues: allIssues,
    };

    fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
    fs.writeFileSync(path.join(ROOT, 'docs/qa-metrics.json'), JSON.stringify(fullOut, null, 2) + '\n', 'utf-8');

    console.log('\n=== LIGHTHOUSE SUMMARY ===');
    console.table(lh.lhResults);

    if (allIssues.length > 0) {
      console.error(`\nQA ISSUES (${allIssues.length}):`);
      allIssues.forEach((x, i) => console.error(`  ${i + 1}. ${x}`));
      process.exit(1);
    }

    console.log('\nALL PLAYWRIGHT, AXE-CORE, RESPONSIVE, NO-JS, REDUCED-MOTION AND LIGHTHOUSE TARGETS PASSED.');
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
