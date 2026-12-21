# cPanel Deployment Guide - Varun Shree Infotech Pvt. Ltd.

## 1. Package Contents
- **Upload ZIP:** `VARUN_SHREE_CPANEL_DEPLOYMENT.zip` (generated from `CPANEL_DEPLOYMENT_PACKAGE/` via `npm run build:cpanel`)
- **Included at ZIP Root:** `index.html`, `404.html`, `.htaccess`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `og-default.png`, `favicon.ico`, `favicon-*.png`, `apple-touch-icon.png`, `e4f8a2c91b7d4e6093a5c8f12d7e4b60.txt`, `_astro/`, `fonts/`, `images/`, `js/`, and all pre-rendered route directories (`solutions/`, `sectors/`, `about/`, `contact/`, etc.).
- **Excluded:** `node_modules`, `src/`, `.git`, `.env`, `_headers`, `_redirects`, and internal QA report folders.

## 2. Important Pre-Production Gate
Currently `src/data/site.json` still has `TODO_CONFIRM` placeholders (`siteUrl`, `canonicalHostRule`, `businessHours`, verification tokens, `socialLinks`), so this package was built from `npm run build:preview` (`robots.txt` = `Disallow: /`, `noindex, nofollow`). Before final public launch:
1. Populate `TODO_CONFIRM` fields in `src/data/site.json`.
2. Run `npm.cmd run build && npm.cmd run build:cpanel` to rebuild `VARUN_SHREE_CPANEL_DEPLOYMENT.zip` with production canonical URLs and `Allow: /` in `robots.txt`.

## 3. Manual cPanel Upload Steps
1. **Verify Document Root:** In cPanel **Domains**, confirm the exact document root for the target domain (e.g., `public_html` for primary domain or the addon domain folder).
2. **Back Up Existing Site:** In **File Manager** (with **Show Hidden Files (dotfiles)** enabled in Settings), compress/download a backup of the current document root and `.htaccess`.
3. **Upload & Extract:** Upload `VARUN_SHREE_CPANEL_DEPLOYMENT.zip` into the verified document root and click **Extract**. Verify `index.html` and `.htaccess` sit directly in the document root (not inside a nested subfolder).
4. **SSL / HTTPS:** Verify AutoSSL / SSL certificate is active in cPanel **SSL/TLS Status** before testing `.htaccess` HTTPS redirects.
5. **Verify Live Site:** Test `/`, `/solutions/biometric-attendance/`, `/request-a-quote/`, `/404-test/`, `/favicon-48x48.png`, and check cPanel **Errors** log for any `.htaccess` issues.
6. **Rollback:** Delete the new files in the document root and extract your pre-deployment backup ZIP (including the original `.htaccess`).
