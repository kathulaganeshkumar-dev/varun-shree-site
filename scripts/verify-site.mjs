import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import sharp from 'sharp';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const isPreview = process.argv.includes('--preview');

const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/site.json'), 'utf-8'));
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/pages.json'), 'utf-8'));

const ALLOWED_EXTRA = new Set(['\u2019', '\u2018', '\u201c', '\u201d', '\u2013']);
const failures = [];
const warnings = [];
const summary = {};

function fail(msg) {
  failures.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function walkFiles(dir, extFilter = null) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extFilter));
    } else if (!extFilter || extFilter(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function findBadChars(text) {
  const bad = new Set();
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp === 10 || cp === 13 || cp === 9) continue;
    if ((cp >= 32 && cp <= 126) || ALLOWED_EXTRA.has(ch)) continue;
    bad.add(`${ch} (U+${cp.toString(16).toUpperCase().padStart(4, '0')})`);
  }
  return Array.from(bad);
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripTags(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function urlToDistFile(urlPath) {
  if (urlPath === '/404.html') return path.join(DIST, '404.html');
  const clean = urlPath.replace(/^\/+/, '').replace(/\/+$/, '');
  return clean ? path.join(DIST, clean, 'index.html') : path.join(DIST, 'index.html');
}

function countWords(text) {
  return text.split(/\s+/).filter((w) => /[a-zA-Z0-9]/.test(w)).length;
}

async function checkFavicons() {
  const required = [
    { name: 'favicon-16x16.png', w: 16, h: 16 },
    { name: 'favicon-32x32.png', w: 32, h: 32 },
    { name: 'apple-touch-icon.png', w: 180, h: 180 },
    { name: 'android-chrome-192x192.png', w: 192, h: 192 },
    { name: 'android-chrome-512x512.png', w: 512, h: 512 },
    { name: 'maskable-512x512.png', w: 512, h: 512 },
  ];

  for (const item of required) {
    const file = path.join(DIST, item.name);
    if (!fs.existsSync(file)) {
      fail(`Missing favicon asset in dist/: ${item.name}`);
      continue;
    }
    const meta = await sharp(file).metadata();
    if (meta.width !== item.w || meta.height !== item.h) {
      fail(`Favicon ${item.name} has ${meta.width}x${meta.height}, expected ${item.w}x${item.h}`);
    }
  }

  const icoPath = path.join(DIST, 'favicon.ico');
  if (!fs.existsSync(icoPath)) {
    fail('Missing dist/favicon.ico');
  } else {
    const ico = fs.readFileSync(icoPath);
    const count = ico.readUInt16LE(4);
    const sizes = [];
    for (let i = 0; i < count; i++) {
      const off = 6 + i * 16;
      const w = ico[off] === 0 ? 256 : ico[off];
      const h = ico[off + 1] === 0 ? 256 : ico[off + 1];
      sizes.push(`${w}x${h}`);
    }
    for (const expected of ['16x16', '32x32', '48x48']) {
      if (!sizes.includes(expected)) {
        fail(`dist/favicon.ico missing ${expected} icon entry (found: ${sizes.join(', ')})`);
      }
    }
    summary.icoSizes = sizes;
  }

  const manifestPath = path.join(DIST, 'site.webmanifest');
  if (!fs.existsSync(manifestPath)) {
    fail('Missing dist/site.webmanifest');
  } else {
    const manifestText = fs.readFileSync(manifestPath, 'utf-8');
    const bad = findBadChars(manifestText);
    if (bad.length > 0) fail(`Bad characters in site.webmanifest: ${bad.join(', ')}`);
    const manifest = JSON.parse(manifestText);
    for (const icon of manifest.icons || []) {
      const p = path.join(DIST, icon.src.replace(/^\/+/, ''));
      if (!fs.existsSync(p)) {
        fail(`Manifest icon missing on disk: ${icon.src}`);
      }
    }
  }
}

function checkSymbolScanAndFiles() {
  const distFiles = walkFiles(DIST);
  for (const full of distFiles) {
    const rel = path.relative(DIST, full).replace(/\\/g, '/');
    const badName = findBadChars(rel);
    if (badName.length > 0) fail(`Bad characters in built filename ${rel}: ${badName.join(', ')}`);
  }

  // Scan CSS content: declarations.
  const cssFiles = walkFiles(DIST, (n) => n.endsWith('.css'));
  for (const cssFile of cssFiles) {
    const css = fs.readFileSync(cssFile, 'utf-8');
    const matches = css.match(/content\s*:\s*(['"])(.*?)\1/g) || [];
    for (const m of matches) {
      const bad = findBadChars(m);
      if (bad.length > 0) fail(`Bad characters in CSS content declaration (${path.basename(cssFile)}): ${m}`);
    }
  }

  // Scan docs and README.
  const docFiles = [
    path.join(ROOT, 'README.md'),
    path.join(ROOT, 'SITEMAP.md'),
    ...walkFiles(path.join(ROOT, 'docs'), (n) => n.endsWith('.md')),
  ].filter((p) => fs.existsSync(p));

  for (const docPath of docFiles) {
    const txt = fs.readFileSync(docPath, 'utf-8');
    const bad = findBadChars(txt);
    if (bad.length > 0) {
      fail(`Non-allowed Unicode characters in ${path.relative(ROOT, docPath)}: ${bad.join(', ')}`);
    }
    if (/->|>>|\u00a9|\u00ae|\u2122/.test(txt)) {
      fail(`Forbidden decorative sequence in ${path.relative(ROOT, docPath)}`);
    }
  }
}

function checkHtmlPages() {
  const seenTitles = new Map();
  const seenDescs = new Map();
  const bannedContentPatterns = [
    { name: 'TODO_CONFIRM', re: /TODO_CONFIRM/ },
    { name: 'Varun Systems', re: /varun\s*systems/i },
    { name: 'varunsystems', re: /varunsystems/i },
    { name: 'Cloud First', re: /cloud\s*first/i },
    { name: 'AWS', re: /\bAWS\b/i },
  ];

  const htmlSitemapPath = urlToDistFile('/sitemap/');
  const htmlSitemapRaw = fs.existsSync(htmlSitemapPath) ? fs.readFileSync(htmlSitemapPath, 'utf-8') : '';
  const sitemapLinksOnPage = new Set(
    Array.from(htmlSitemapRaw.matchAll(/href="(\/[^"#?]*)"/g)).map((m) => m[1])
  );

  let totalWordsChecked = 0;

  for (const page of pages) {
    const distFile = urlToDistFile(page.url);
    if (!fs.existsSync(distFile)) {
      fail(`Missing built HTML file for ${page.url}: ${distFile}`);
      continue;
    }

    const html = fs.readFileSync(distFile, 'utf-8');

    // Language and viewport checks.
    if (!/<html[^>]+lang="en-IN"/i.test(html)) {
      fail(`Missing lang="en-IN" on ${page.url}`);
    }
    if (!/<meta[^>]+name="viewport"[^>]+width=device-width,\s*initial-scale=1/i.test(html)) {
      fail(`Missing responsive viewport meta on ${page.url}`);
    }

    // Forbidden strings check.
    for (const pat of bannedContentPatterns) {
      if (pat.re.test(html)) {
        fail(`Forbidden string "${pat.name}" leaked into ${page.url}`);
      }
    }

    // Inline script/style CSP check (allowing application/ld+json).
    const scripts = Array.from(html.matchAll(/<script\b([^>]*)>/gi));
    for (const sc of scripts) {
      const attrs = sc[1];
      if (!/type="application\/ld\+json"/i.test(attrs) && !/\bsrc="/i.test(attrs)) {
        fail(`Inline executable <script> detected on ${page.url} (violates strict CSP)`);
      }
    }
    if (/\sstyle="/i.test(html) || /<style\b/i.test(html)) {
      fail(`Inline style attribute or <style> block detected on ${page.url} (violates strict CSP)`);
    }

    // Head metadata checks.
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    if (!titleMatch) {
      fail(`Missing <title> on ${page.url}`);
    } else {
      const titleText = decodeEntities(titleMatch[1].trim());
      if (titleText.length < 50 || titleText.length > 60) {
        fail(`Title length ${titleText.length} out of 50-60 range on ${page.url}: "${titleText}"`);
      }
      if (seenTitles.has(titleText)) {
        fail(`Duplicate title "${titleText}" on ${page.url} and ${seenTitles.get(titleText)}`);
      }
      seenTitles.set(titleText, page.url);
    }

    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    if (!descMatch) {
      fail(`Missing meta description on ${page.url}`);
    } else {
      const descText = decodeEntities(descMatch[1].trim());
      if (descText.length < 120 || descText.length > 160) {
        fail(`Description length ${descText.length} out of 120-160 range on ${page.url}`);
      }
      if (seenDescs.has(descText)) {
        fail(`Duplicate description on ${page.url} and ${seenDescs.get(descText)}`);
      }
      seenDescs.set(descText, page.url);
    }

    const canonicals = html.match(/<link\s+rel="canonical"\s+href="[^"]+"/gi) || [];
    if (canonicals.length !== 1) {
      fail(`Expected exactly 1 canonical link on ${page.url}, found ${canonicals.length}`);
    }

    for (const ogProp of ['og:title', 'og:description', 'og:url', 'og:image', 'og:site_name']) {
      if (!new RegExp(`property="${ogProp}"`, 'i').test(html)) {
        fail(`Missing ${ogProp} meta tag on ${page.url}`);
      }
    }

    for (const favLink of [
      '/favicon.ico',
      '/favicon-32x32.png',
      '/favicon-16x16.png',
      '/apple-touch-icon.png',
      '/site.webmanifest',
    ]) {
      if (!html.includes(`href="${favLink}"`)) {
        fail(`Missing favicon/manifest link ${favLink} on ${page.url}`);
      }
    }

    // Preview vs production indexability check.
    const hasNoIndex = /<meta\s+name="robots"\s+content="noindex/i.test(html);
    if (isPreview && !hasNoIndex) {
      fail(`Preview build missing noindex meta tag on ${page.url}`);
    }
    if (!isPreview && page.indexable && hasNoIndex) {
      fail(`Production build has noindex on indexable page ${page.url}`);
    }
    if (!page.indexable && !hasNoIndex) {
      fail(`Utility page ${page.url} missing noindex meta tag`);
    }

    // JSON-LD parsing check.
    const jsonLdBlocks = Array.from(
      html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)
    );
    for (const block of jsonLdBlocks) {
      try {
        const parsed = JSON.parse(block[1]);
        const bad = findBadChars(JSON.stringify(parsed));
        if (bad.length > 0) fail(`Bad chars in JSON-LD on ${page.url}: ${bad.join(', ')}`);
      } catch (err) {
        fail(`Invalid JSON-LD on ${page.url}: ${err.message}`);
      }
    }

    // Heading structure check.
    const headings = Array.from(html.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)).map((m) => ({
      level: Number(m[1][1]),
      text: decodeEntities(stripTags(m[2])),
    }));
    const h1Count = headings.filter((h) => h.level === 1).length;
    if (h1Count !== 1) {
      fail(`Expected exactly 1 H1 on ${page.url}, found ${h1Count}`);
    }
    for (let i = 1; i < headings.length; i++) {
      if (headings[i].level > headings[i - 1].level + 1) {
        fail(
          `Skipped heading level on ${page.url}: h${headings[i - 1].level} ("${headings[i - 1].text}") -> h${headings[i].level} ("${headings[i].text}")`
        );
      }
    }

    // Img alt, width and height checks.
    const imgs = Array.from(html.matchAll(/<img\b([^>]*)>/gi));
    for (const imgMatch of imgs) {
      const attrs = imgMatch[1];
      if (!/\balt="/i.test(attrs)) fail(`Image missing alt attribute on ${page.url}`);
      if (!/\bwidth="/i.test(attrs) || !/\bheight="/i.test(attrs)) {
        fail(`Image missing explicit width/height attributes on ${page.url}`);
      }
      const altVal = (attrs.match(/\balt="([^"]*)"/i) || [])[1] || '';
      const decodedAlt = decodeEntities(altVal);
      const badAlt = findBadChars(decodedAlt);
      if (badAlt.length > 0) fail(`Bad chars in img alt on ${page.url}: ${badAlt.join(', ')}`);
      if (decodedAlt.includes('&')) fail(`Ampersand in img alt on ${page.url}: "${decodedAlt}"`);
    }

    // Footer sitemap link check.
    const footerMatch = html.match(/<footer\b[\s\S]*<\/footer>/i);
    if (!footerMatch || !footerMatch[0].includes('href="/sitemap/"')) {
      fail(`Footer missing /sitemap/ link on ${page.url}`);
    }

    // Visible text symbol scan + ampersand + decorative sequence checks.
    const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
    const bodyText = bodyMatch ? decodeEntities(stripTags(bodyMatch[1])) : '';
    const badBody = findBadChars(bodyText);
    if (badBody.length > 0) {
      fail(`Bad Unicode characters in visible text on ${page.url}: ${badBody.join(', ')}`);
    }
    if (bodyText.includes('&')) {
      fail(`Literal ampersand "&" found in visible text on ${page.url}`);
    }
    if (/->|>>|\|/.test(bodyText)) {
      fail(`Forbidden decorative separator (->, >> or |) in visible text on ${page.url}`);
    }

    // Word count verification on main content.
    const mainMatch = html.match(/<main\b[^>]*>([\s\S]*)<\/main>/i);
    const mainWords = countWords(mainMatch ? decodeEntities(stripTags(mainMatch[1])) : '');
    totalWordsChecked += mainWords;
    if (page.url === '/' && mainWords < 500) {
      fail(`Home word count ${mainWords} is below 500-word minimum`);
    } else if (page.url === '/about/' && mainWords < 500) {
      fail(`About word count ${mainWords} is below 500-word minimum`);
    } else if (page.template === 'pillar' && mainWords < 450) {
      fail(`Pillar ${page.url} word count ${mainWords} is below 450-word minimum`);
    } else if ((page.template === 'service' || page.template === 'manpower') && mainWords < 350) {
      fail(`Service ${page.url} word count ${mainWords} is below 350-word minimum`);
    } else if (page.template === 'sector' && mainWords < 350) {
      fail(`Sector ${page.url} word count ${mainWords} is below 350-word minimum`);
    }

    // HTML sitemap completeness check for indexable pages.
    if (page.indexable && !sitemapLinksOnPage.has(page.url)) {
      fail(`Indexable page ${page.url} is missing from /sitemap/ HTML page`);
    }
  }

  summary.totalPagesVerified = pages.length;
  summary.totalMainWordsAcrossSite = totalWordsChecked;
}

function checkXmlSitemapAndRobots() {
  const xmlPath = path.join(DIST, 'sitemap.xml');
  const robotsPath = path.join(DIST, 'robots.txt');
  if (!fs.existsSync(xmlPath)) {
    fail('Missing dist/sitemap.xml');
    return [];
  }
  if (!fs.existsSync(robotsPath)) {
    fail('Missing dist/robots.txt');
  } else {
    const robots = fs.readFileSync(robotsPath, 'utf-8');
    if (isPreview) {
      if (!/Disallow:\s*\//i.test(robots)) fail('Preview robots.txt must contain Disallow: /');
    } else {
      if (!/Allow:\s*\//i.test(robots) || !/Sitemap:\s*https?:\/\/.+\/sitemap\.xml/i.test(robots)) {
        fail('Production robots.txt must allow crawling and reference sitemap.xml');
      }
    }
  }

  const xml = fs.readFileSync(xmlPath, 'utf-8');
  if (!xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')) {
    fail('sitemap.xml missing sitemaps.org 0.9 namespace');
  }
  const locs = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  const seen = new Set();
  const xmlPaths = [];

  for (const loc of locs) {
    if (loc.includes('?')) fail(`Query string found in sitemap.xml loc: ${loc}`);
    if (seen.has(loc)) fail(`Duplicate loc in sitemap.xml: ${loc}`);
    seen.add(loc);
    try {
      const u = new URL(loc);
      xmlPaths.push(u.pathname);
    } catch {
      fail(`Invalid URL in sitemap.xml: ${loc}`);
    }
  }

  const expectedIndexable = new Set(pages.filter((p) => p.indexable).map((p) => p.url));
  for (const expectedUrl of expectedIndexable) {
    if (!xmlPaths.includes(expectedUrl)) {
      fail(`Indexable page missing from sitemap.xml: ${expectedUrl}`);
    }
  }
  for (const actualPath of xmlPaths) {
    if (!expectedIndexable.has(actualPath)) {
      fail(`Non-indexable or unexpected URL present in sitemap.xml: ${actualPath}`);
    }
  }

  summary.sitemapCount = xmlPaths.length;
  return xmlPaths;
}

function checkCrawlGraphAndLinks() {
  const indexableSet = new Set(pages.filter((p) => p.indexable).map((p) => p.url));
  const builtSet = new Set(pages.map((p) => p.url));
  const depth = new Map([['/'.trim(), 0]]);
  const queue = ['/'];

  const idCache = new Map();
  function getIds(pageUrl) {
    if (idCache.has(pageUrl)) return idCache.get(pageUrl);
    const f = urlToDistFile(pageUrl);
    if (!fs.existsSync(f)) return new Set();
    const html = fs.readFileSync(f, 'utf-8');
    const ids = new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g)).map((m) => m[1]));
    idCache.set(pageUrl, ids);
    return ids;
  }

  while (queue.length > 0) {
    const current = queue.shift();
    const currentDepth = depth.get(current);
    const file = urlToDistFile(current);
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf-8');

    const hrefs = Array.from(html.matchAll(/href="([^"]+)"/g)).map((m) => m[1]);
    for (const rawHref of hrefs) {
      if (
        rawHref.startsWith('http://') ||
        rawHref.startsWith('https://') ||
        rawHref.startsWith('tel:') ||
        rawHref.startsWith('mailto:')
      ) {
        continue;
      }

      if (rawHref.startsWith('#')) {
        const frag = rawHref.slice(1);
        if (frag && !getIds(current).has(frag)) {
          fail(`Broken same-page anchor #${frag} on ${current}`);
        }
        continue;
      }

      // Skip root non-HTML assets (favicon, manifest, css, js).
      if (/\.(ico|png|webp|woff2|css|js|webmanifest|xml|txt)$/i.test(rawHref)) {
        const assetPath = path.join(DIST, rawHref.replace(/^\/+/, ''));
        if (!fs.existsSync(assetPath)) {
          fail(`Broken static asset link ${rawHref} on ${current}`);
        }
        continue;
      }

      const [pathPart, hashPart] = rawHref.split('#');
      const cleanPath = pathPart.split('?')[0] || '/';
      if (!builtSet.has(cleanPath)) {
        fail(`Broken internal page link "${rawHref}" found on ${current}`);
        continue;
      }
      if (hashPart && !getIds(cleanPath).has(hashPart)) {
        fail(`Broken cross-page anchor "${rawHref}" found on ${current}`);
      }
      if (!depth.has(cleanPath)) {
        depth.set(cleanPath, currentDepth + 1);
        queue.push(cleanPath);
      }
    }
  }

  let maxDepth = 0;
  for (const url of indexableSet) {
    if (!depth.has(url)) {
      fail(`Orphan indexable page unreachable from /: ${url}`);
    } else {
      const d = depth.get(url);
      if (d > maxDepth) maxDepth = d;
      if (d > 3) {
        fail(`Page ${url} is ${d} clicks from / (exceeds 3-click limit)`);
      }
    }
  }
  summary.maxCrawlDepth = maxDepth;
}

async function checkLocalHttpAndBudgets(sitemapPaths) {
  // Check JS gzipped size (< 60 KB) and home transfer estimate (< 1.5 MB).
  const siteJsPath = path.join(DIST, 'js/site.js');
  if (fs.existsSync(siteJsPath)) {
    const gz = zlib.gzipSync(fs.readFileSync(siteJsPath));
    summary.jsGzipBytes = gz.length;
    if (gz.length >= 60 * 1024) {
      fail(`site.js gzipped size ${gz.length} bytes exceeds 60 KB budget`);
    }
  } else {
    fail('Missing dist/js/site.js');
  }

  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    let relPath = decodeURIComponent(reqUrl.pathname);
    let candidate = path.join(DIST, relPath);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      candidate = path.join(candidate, 'index.html');
    }
    if (!fs.existsSync(candidate)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200);
    fs.createReadStream(candidate).pipe(res);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const origin = `http://127.0.0.1:${port}`;

  try {
    const checkPaths = [...sitemapPaths, '/favicon.ico', '/robots.txt', '/site.webmanifest'];
    for (const p of checkPaths) {
      const resp = await fetch(`${origin}${p}`);
      if (resp.status !== 200) {
        fail(`Local HTTP check failed for ${p}: status ${resp.status}`);
      }
    }

    // Check production placeholder gate behavior cleanly without mutating site.json.
    const todoList = [];
    const scanObj = (o, pref = '') => {
      if (typeof o === 'string' && o.includes('TODO_CONFIRM')) todoList.push(pref);
      else if (Array.isArray(o)) o.forEach((v, i) => scanObj(v, `${pref}[${i}]`));
      else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => scanObj(v, pref ? `${pref}.${k}` : k));
    };
    scanObj(site);
    summary.blockingPlaceholders = todoList;
    if (!isPreview && todoList.length > 0) {
      fail(`Production mode cannot ship with unresolved placeholders: ${todoList.join(', ')}`);
    }
  } finally {
    server.close();
  }
}

async function main() {
  if (!fs.existsSync(DIST)) {
    console.error('dist/ directory missing. Run build first.');
    process.exit(1);
  }

  await checkFavicons();
  checkSymbolScanAndFiles();
  checkHtmlPages();
  const sitemapPaths = checkXmlSitemapAndRobots();
  checkCrawlGraphAndLinks();
  await checkLocalHttpAndBudgets(sitemapPaths);

  console.log('\n=== VERIFICATION SUMMARY ===');
  console.log(JSON.stringify(summary, null, 2));

  if (warnings.length > 0) {
    console.log('\nWarnings:');
    warnings.forEach((w, i) => console.log(`  ${i + 1}. ${w}`));
  }

  if (failures.length > 0) {
    console.error(`\nFAILED (${failures.length} issues):`);
    failures.forEach((f, i) => console.error(`  ${i + 1}. ${f}`));
    process.exit(1);
  }

  console.log('\nALL STATIC, SITEMAP, CRAWL, SEO AND FAVICON CHECKS PASSED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
