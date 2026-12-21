import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const pages = JSON.parse(fs.readFileSync(path.resolve('src/data/pages.json'), 'utf-8'));

test.describe('All Routes, Assets & Deep Linking', () => {
  test('all 43 routes load with 200, H1, title, and zero runtime errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    for (const p of pages) {
      const resp = await page.goto(p.url, { waitUntil: 'domcontentloaded' });
      expect(resp?.status(), `Status for ${p.url}`).toBe(200);
      await expect(page).toHaveTitle(/.+/);
      expect(await page.locator('h1').count(), `H1 count on ${p.url}`).toBe(1);
    }
    expect(errors).toEqual([]);
  });

  test('deep link reload and browser back/forward navigation work', async ({ page }) => {
    await page.goto('/solutions/biometric-attendance/', { waitUntil: 'networkidle' });
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toContainText('Biometric Attendance Systems');

    await page.goto('/sectors/government/', { waitUntil: 'networkidle' });
    await page.goBack({ waitUntil: 'networkidle' });
    expect(page.url()).toContain('/solutions/biometric-attendance/');
    await page.goForward({ waitUntil: 'networkidle' });
    expect(page.url()).toContain('/sectors/government/');
  });

  test('unknown route returns HTTP 404 branded page', async ({ page }) => {
    const resp = await page.goto('/nonexistent-security-probe-page/', { waitUntil: 'domcontentloaded' });
    expect(resp?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('Page not found');
  });

  test('favicons and IndexNow key load with HTTP 200', async ({ request }) => {
    for (const asset of [
      '/favicon.ico',
      '/favicon-48x48.png',
      '/favicon-32x32.png',
      '/favicon-16x16.png',
      '/apple-touch-icon.png',
      '/e4f8a2c91b7d4e6093a5c8f12d7e4b60.txt',
    ]) {
      const r = await request.get(asset);
      expect(r.status(), `Asset ${asset}`).toBe(200);
    }
  });

  test('updated phone numbers render consistently across pages, JSON-LD, and client JS', async ({ page, request }) => {
    for (const url of ['/', '/contact/', '/request-a-quote/', '/service-request/', '/faq/', '/privacy-policy/', '/thank-you/']) {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      const html = await page.content();
      expect(html).not.toMatch(/98489\s*52992|92469\s*61768/);
      await expect(page.locator('footer a[href="tel:+919292100145"]')).toContainText('+91 92921 00145');
      await expect(page.locator('footer a[href="tel:+919494557373"]')).toContainText('+91 94945 57373');
    }

    await page.goto('/faq/', { waitUntil: 'domcontentloaded' });
    await page.locator('details summary', { hasText: 'request a quotation' }).click();
    await page.locator('details summary', { hasText: 'service request' }).click();
    const faqText = await page.locator('main').innerText();
    expect(faqText).toContain('+91 92921 00145');
    expect(faqText).toContain('+91 94945 57373');

    const js = await (await request.get('/js/site.js')).text();
    expect(js).toContain('+91 92921 00145');
    expect(js).toContain('+91 94945 57373');
    expect(js).not.toMatch(/98489\s*52992|92469\s*61768/);
  });
});
