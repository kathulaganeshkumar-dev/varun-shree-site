import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';

const siteDataPath = path.resolve(process.cwd(), 'src/data/site.json');
let siteUrl = 'https://example.invalid';
if (fs.existsSync(siteDataPath)) {
  const site = JSON.parse(fs.readFileSync(siteDataPath, 'utf-8'));
  if (site.siteUrl && site.siteUrl !== 'TODO_CONFIRM') {
    siteUrl = site.siteUrl;
  }
}

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
  compressHTML: true,
});
