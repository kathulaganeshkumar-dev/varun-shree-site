import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const isPreview = process.argv.includes('--preview');
const isProd = process.argv.includes('--prod') || !isPreview;

const sitePath = path.join(ROOT, 'src/data/site.json');
const site = JSON.parse(fs.readFileSync(sitePath, 'utf-8'));

function findTodoPlaceholders(obj, prefix = '') {
  const found = [];
  if (typeof obj === 'string') {
    if (obj.includes('TODO_CONFIRM')) {
      found.push(prefix || '(root)');
    }
    return found;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => {
      found.push(...findTodoPlaceholders(item, `${prefix}[${idx}]`));
    });
    return found;
  }
  if (obj && typeof obj === 'object') {
    for (const [key, val] of Object.entries(obj)) {
      const nextKey = prefix ? `${prefix}.${key}` : key;
      found.push(...findTodoPlaceholders(val, nextKey));
    }
  }
  return found;
}

const placeholders = findTodoPlaceholders(site);

if (isProd && placeholders.length > 0) {
  console.error('\nPRODUCTION BUILD BLOCKED: unresolved TODO_CONFIRM values in src/data/site.json:');
  placeholders.forEach((p, idx) => {
    console.error(`  ${idx + 1}. ${p}`);
  });
  console.error('\nUpdate these fields in src/data/site.json (see docs/CONTENT_TO_CONFIRM.md), or run "npm run build:preview" for an unindexed preview build.\n');
  process.exit(1);
}

const buildMode = {
  preview: !isProd,
  mode: isProd ? 'production' : 'preview',
  buildYear: new Date().getFullYear(),
  placeholdersFound: placeholders,
};

fs.writeFileSync(
  path.join(ROOT, 'src/data/build-mode.json'),
  JSON.stringify(buildMode, null, 2) + '\n',
  'utf-8'
);

console.log(`Prebuild complete (${buildMode.mode} mode). Unresolved placeholders: ${placeholders.length}.`);
