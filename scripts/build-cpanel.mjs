import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const PKG_DIR = path.join(ROOT, 'CPANEL_DEPLOYMENT_PACKAGE');
const ZIP_PATH = path.join(ROOT, 'VARUN_SHREE_CPANEL_DEPLOYMENT.zip');

if (!fs.existsSync(DIST)) {
  console.error('dist/ not found. Run "npm run build:preview" or "npm run build" first.');
  process.exit(1);
}

const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/site.json'), 'utf-8'));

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

const htaccess = `# Varun Shree Infotech Pvt. Ltd. - Apache / cPanel Configuration
Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Enforce HTTPS when SSL is active (supports direct Apache SSL and reverse proxies)
  RewriteCond %{HTTPS} !=on
  RewriteCond %{HTTP:X-Forwarded-Proto} !https [NC]
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</IfModule>

<IfModule mod_headers.c>
  Header always set Content-Security-Policy "${csp}"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
  Header always set X-Frame-Options "DENY"

  <FilesMatch "\\.(woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>

  <FilesMatch "\\.(webp|png|jpg|jpeg|svg|ico)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>

  <FilesMatch "\\.html$">
    Header set Cache-Control "no-cache, must-revalidate"
  </FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/css application/javascript application/json application/xml image/svg+xml
</IfModule>
`;

fs.rmSync(PKG_DIR, { recursive: true, force: true });
fs.mkdirSync(PKG_DIR, { recursive: true });

function copyDir(src, dest) {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === '_headers' || entry.name === '_redirects') continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyDir(DIST, PKG_DIR);
fs.writeFileSync(path.join(PKG_DIR, '.htaccess'), htaccess, 'utf-8');

if (fs.existsSync(ZIP_PATH)) {
  fs.unlinkSync(ZIP_PATH);
}

execFileSync('tar.exe', ['-a', '-c', '-f', ZIP_PATH, '-C', PKG_DIR, '.'], { stdio: 'inherit' });

console.log(`Created CPANEL_DEPLOYMENT_PACKAGE/ and ${path.basename(ZIP_PATH)} (${fs.statSync(ZIP_PATH).size} bytes).`);
