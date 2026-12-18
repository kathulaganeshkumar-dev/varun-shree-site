import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const isPreview = process.argv.includes('--preview');

const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/site.json'), 'utf-8'));
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/pages.json'), 'utf-8'));

const rawBase = site.siteUrl && site.siteUrl !== 'TODO_CONFIRM' ? site.siteUrl : 'https://preview.invalid';
const baseUrl = rawBase.replace(/\/+$/, '');

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSitemapXml() {
  const indexable = pages.filter((p) => p.indexable === true);
  const seen = new Set();
  const entries = [];

  for (const page of indexable) {
    if (seen.has(page.url)) continue;
    seen.add(page.url);
    const loc = `${baseUrl}${page.url}`;
    entries.push(
      `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(page.lastmod)}</lastmod>\n  </url>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
}

function buildRobotsTxt() {
  if (isPreview) {
    return 'User-agent: *\nDisallow: /\n';
  }
  return `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`;
}

function buildSitemapMarkdown() {
  const byUrl = new Map(pages.map((p) => [p.url, p]));
  const indexable = pages.filter((p) => p.indexable === true);
  const nonIndexable = pages.filter((p) => p.indexable !== true);

  const lines = [
    '# Website Sitemap: Varun Shree Infotech Pvt. Ltd.',
    '',
    `Total indexable pages: ${indexable.length}`,
    `Total utility non-indexed pages: ${nonIndexable.length}`,
    '',
    '## Indexable Hierarchy',
    '',
  ];

  const topPages = indexable
    .filter((p) => !p.parent)
    .sort((a, b) => a.order - b.order);

  function emitNode(page, depth) {
    const indent = '  '.repeat(depth);
    lines.push(`${indent}- [${page.navTitle}](${page.url}): ${page.h1}`);
    const children = indexable
      .filter((c) => c.parent === page.url)
      .sort((a, b) => a.order - b.order);
    for (const child of children) {
      emitNode(child, depth + 1);
    }
  }

  for (const top of topPages) {
    emitNode(top, 0);
  }

  // Fallback for any page whose parent is not top-level (already covered recursively, verify coverage)
  const covered = new Set();
  function markCovered(page) {
    covered.add(page.url);
    indexable.filter((c) => c.parent === page.url).forEach(markCovered);
  }
  topPages.forEach(markCovered);

  const unlinked = indexable.filter((p) => !covered.has(p.url) && byUrl.has(p.url));
  if (unlinked.length > 0) {
    lines.push('', '## Additional Pages', '');
    for (const p of unlinked) {
      lines.push(`- [${p.navTitle}](${p.url}) - ${p.h1}`);
    }
  }

  lines.push('', '## Non-Indexed Utility Pages', '');
  for (const p of nonIndexable) {
    lines.push(`- [${p.navTitle}](${p.url}): ${p.h1} (noindex, excluded from sitemap.xml)`);
  }
  lines.push('');

  return lines.join('\n');
}

function buildSecurityHeadersFile() {
  let formOrigin = '';
  if (site.formEndpoint && site.formEndpoint !== 'TODO_CONFIRM') {
    try {
      formOrigin = ' ' + new URL(site.formEndpoint).origin;
    } catch {
      formOrigin = '';
    }
  }

  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${formOrigin}`,
    `form-action 'self'${formOrigin}`,
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
  ].join('; ');

  return [
    '/*',
    `  Content-Security-Policy: ${csp}`,
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    '  X-Frame-Options: DENY',
    '',
    '/fonts/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/images/*',
    '  Cache-Control: public, max-age=2592000',
    '',
  ].join('\n');
}

function main() {
  if (!fs.existsSync(DIST)) {
    throw new Error('dist/ directory does not exist. Run astro build first.');
  }

  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), buildSitemapXml(), 'utf-8');
  fs.writeFileSync(path.join(DIST, 'robots.txt'), buildRobotsTxt(), 'utf-8');
  fs.writeFileSync(path.join(DIST, '_headers'), buildSecurityHeadersFile(), 'utf-8');
  fs.writeFileSync(path.join(ROOT, 'SITEMAP.md'), buildSitemapMarkdown(), 'utf-8');

  console.log(`Postbuild complete (${isPreview ? 'preview' : 'production'}): generated dist/sitemap.xml, dist/robots.txt, dist/_headers, and SITEMAP.md.`);
}

main();
