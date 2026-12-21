import { test, expect } from '@playwright/test';
import axe from 'axe-core';

test.describe('Navigation, Sliders, Marquee, Accessibility & Responsive', () => {
  test('navigation mega-menu, carousels, and marquee operate cleanly', async ({ page, isMobile }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    if (!isMobile) {
      await page.click('[data-mega-trigger]');
      await expect(page.locator('[data-mega-panel]')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('[data-mega-panel]')).toBeHidden();
    } else {
      await page.click('[data-drawer-open]');
      await expect(page.locator('[data-mobile-drawer]')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('[data-mobile-drawer]')).toBeHidden();
    }

    // Marquee animation & screen-reader clone isolation
    const marquee = await page.locator('.marquee-track').evaluate((el) => {
      const st = getComputedStyle(el);
      return { animationName: st.animationName, display: st.display };
    });
    expect(marquee.animationName).toBe('marqueeScroll');
    expect(marquee.display).toBe('flex');
    await expect(page.locator('.marquee-clone')).toHaveAttribute('aria-hidden', 'true');

    // Carousel next/prev controls
    const nextBtn = page.locator('[data-carousel-next]').first();
    await nextBtn.click();
    const moved = await page.locator('[data-carousel-track]').first().evaluate((el) => el.style.transform);
    expect(moved).not.toBe('translateX(0px)');
  });

  test('WCAG 2.2 AA axe-core check on homepage and quote page', async ({ page }) => {
    for (const url of ['/', '/request-a-quote/']) {
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.addScriptTag({ content: axe.source });
      const res = await page.evaluate(() =>
        (window as any).axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        })
      );
      expect(res.violations, `Axe violations on ${url}`).toEqual([]);
    }
  });
});
