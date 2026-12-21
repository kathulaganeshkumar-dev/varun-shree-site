import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const INDEXNOW_KEY = 'e4f8a2c91b7d4e6093a5c8f12d7e4b60';
const isDryRun = process.argv.includes('--dry-run');

const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/site.json'), 'utf-8'));
const sitemapPath = path.join(ROOT, 'dist/sitemap.xml');

if (!fs.existsSync(sitemapPath)) {
  console.error('Missing dist/sitemap.xml. Run "npm run build" first.');
  process.exit(1);
}

const rawSiteUrl = site.siteUrl;
if (!rawSiteUrl || rawSiteUrl === 'TODO_CONFIRM' || rawSiteUrl.includes('invalid')) {
  console.error('IndexNow aborted: siteUrl in src/data/site.json is not a confirmed production origin.');
  if (!isDryRun) process.exit(1);
}

const sitemapXml = fs.readFileSync(sitemapPath, 'utf-8');
const urlList = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);

if (urlList.length === 0) {
  console.error('No <loc> URLs found in dist/sitemap.xml.');
  process.exit(1);
}

const baseUrl = (rawSiteUrl && rawSiteUrl !== 'TODO_CONFIRM' ? rawSiteUrl : 'https://preview.invalid').replace(/\/+$/, '');
const host = new URL(baseUrl).host;
const keyLocation = `${baseUrl}/${INDEXNOW_KEY}.txt`;

const payload = {
  host,
  key: INDEXNOW_KEY,
  keyLocation,
  urlList,
};

if (isDryRun) {
  console.log('IndexNow dry-run payload summary:');
  console.log(JSON.stringify({ host, keyLocation, urlCount: urlList.length, sampleUrls: urlList.slice(0, 5) }, null, 2));
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`IndexNow submission status: ${res.status} ${res.statusText}`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
