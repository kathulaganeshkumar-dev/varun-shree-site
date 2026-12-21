import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

test.describe('OWASP & Application Security Tests', () => {
  test('XSS payloads in URL query parameters and form fields render inertly as text', async ({ page }) => {
    const dialogs: string[] = [];
    page.on('dialog', (d) => {
      dialogs.push(d.message());
      d.dismiss();
    });

    const xssPayload = '"><img src=x onerror=alert(1)><script>alert(2)</script>';
    await page.goto(`/request-a-quote/?topic=${encodeURIComponent(xssPayload)}`, { waitUntil: 'networkidle' });
    await page.fill('#quote-form-name', xssPayload);
    await page.fill('#quote-form-org', '<svg onload=alert(3)>');
    await page.fill('#quote-form-email', 'invalid<script>@test');
    await page.click('#quote-form button[type="submit"]');

    expect(dialogs).toEqual([]);
    const emailErr = await page.locator('#quote-form-email-error').textContent();
    expect(emailErr).toContain('Enter a valid email');
    const injectedScripts = await page.locator('img[src="x"]').count();
    expect(injectedScripts).toBe(0);
  });

  test('honeypot and <1.5s timing guard block automated form spam', async ({ page }) => {
    let submitted = 0;
    await page.route('https://formsubmit.co/**', async (route) => {
      submitted++;
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":"true"}' });
    });

    await page.goto('/contact/', { waitUntil: 'networkidle' });
    await page.fill('#contact-form-name', 'Bot');
    await page.fill('#contact-form-org', 'Bot Corp');
    await page.fill('#contact-form-email', 'bot@example.invalid');
    await page.fill('#contact-form-phone', '9876543210');
    await page.fill('#contact-form-message', 'Spam test');
    await page.check('#contact-form-consent');
    // Populate hidden honeypot via evaluate
    await page.locator('#contact-form-hp').evaluate((el: HTMLInputElement) => { el.value = 'http://spam.invalid'; });
    await page.click('#contact-form button[type="submit"]');
    expect(submitted).toBe(0);
  });

  test('file upload rejects non-document extensions on candidate form', async ({ page }) => {
    await page.goto('/solutions/manpower-supply/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1600);
    await page.fill('#cand-name', 'Test Candidate');
    await page.fill('#cand-phone', '9876543210');
    await page.fill('#cand-email', 'cand@example.invalid');
    await page.fill('#cand-role', 'Technician');
    await page.fill('#cand-location', 'Hyderabad');
    await page.setInputFiles('#cand-cv', {
      name: 'payload.exe',
      mimeType: 'application/x-msdownload',
      buffer: Buffer.from('MZtest'),
    });
    await page.check('#cand-consent');
    await page.click('#candidate-manpower-form button[type="submit"]');
    await expect(page.locator('#cand-cv-error')).toContainText('PDF or DOC');
  });

  test('no sensitive files (.env, .git/config, QA reports) are exposed over HTTP', async ({ request }) => {
    for (const sensitive of [
      '/.env',
      '/.git/config',
      '/docs/qa/BUG_TRACKER.md',
      '/FINAL_PRE_DEPLOYMENT_REPORT/00_EXECUTIVE_SUMMARY.md',
      '/SEO_AUDIT_AND_IMPLEMENTATION/SEO_MASTER_AUDIT.md',
    ]) {
      const resp = await request.get(sensitive);
      expect(resp.status(), `Sensitive path ${sensitive} must not be 200`).toBe(404);
    }
  });

  test('external links with target=_blank use rel=noopener or safe referrer', async ({ page }) => {
    await page.goto('/contact/', { waitUntil: 'networkidle' });
    const unsafeLinks = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('a[target="_blank"]'))
        .filter((a) => {
          const rel = (a.getAttribute('rel') || '').toLowerCase();
          return !rel.includes('noopener');
        })
        .map((a) => a.getAttribute('href'));
    });
    expect(unsafeLinks).toEqual([]);
  });

  test('no sensitive secrets or credentials leaked in client JS or HTML', async ({ request }) => {
    const js = await (await request.get('/js/site.js')).text();
    expect(js).not.toMatch(/API_KEY|SECRET|PASSWORD|PRIVATE_KEY|Bearer\s+[A-Za-z0-9\-_]+/i);
    expect(js).not.toContain('innerHTML =');
  });

  test('cPanel .htaccess and package exclude dev/secret artifacts', async () => {
    const pkgDir = path.resolve('CPANEL_DEPLOYMENT_PACKAGE');
    if (fs.existsSync(pkgDir)) {
      const htaccess = fs.readFileSync(path.join(pkgDir, '.htaccess'), 'utf-8');
      expect(htaccess).toContain('Options -Indexes');
      expect(htaccess).toContain('ErrorDocument 404 /404.html');
      expect(htaccess).toContain('Content-Security-Policy');
      expect(htaccess).toContain('X-Frame-Options "DENY"');
      expect(fs.existsSync(path.join(pkgDir, '.env'))).toBe(false);
      expect(fs.existsSync(path.join(pkgDir, 'node_modules'))).toBe(false);
    }
  });
});
