import { expect, test } from '@playwright/test';
import { allowLocalHttpWebkit } from './helpers';

test.beforeEach(async ({ page, browserName, baseURL }) => {
  await allowLocalHttpWebkit(page, browserName, baseURL);
});

for (const lang of ['en', 'az'] as const) {
  test.describe(`portfolio (${lang})`, () => {
    const query = lang === 'az' ? '?lang=az' : '?lang=en';

    test('loads cleanly with zero console errors and all scenes + 9 case files', async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });
      page.on('pageerror', (err) => errors.push(err.message));

      await page.goto(`./${query}`);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('#work .panel')).toHaveCount(9);
      await expect(page.locator('#path .frame')).toHaveCount(5);
      expect(errors).toEqual([]);
    });

    test('scrolling through after reveals all 3 lines and horizontal strip reaches last frame', async ({ page }) => {
      await page.goto(`./${query}`);
      await page.evaluate(() => document.fonts.ready);

      // Scroll to bottom of #after pin
      await page.evaluate(() => {
        const el = document.getElementById('work');
        if (el) el.scrollIntoView({ behavior: 'instant' });
      });
      await page.waitForTimeout(400);
      await page.evaluate(() => {
        const el = document.getElementById('work');
        if (el) el.scrollIntoView({ behavior: 'instant' });
      });
      await expect(page.locator('#lines li.on')).toHaveCount(3);

      // Scroll to #contact so #path strip reaches the end
      await page.evaluate(() => {
        const el = document.getElementById('contact');
        if (el) el.scrollIntoView({ behavior: 'instant' });
      });
      await page.waitForTimeout(300);
      await expect(page.locator('#path .frame').last()).toContainText('2026');
    });

    test('nav links land on their sections', async ({ page }) => {
      await page.goto(`./${query}`);
      await page.evaluate(() => document.fonts.ready);
      for (const href of ['#work', '#path', '#contact', '#top']) {
        await page.locator(`.menu a[href="${href}"]`).click();
        await expect
          .poll(
            async () =>
              page.evaluate((sel) => {
                const el = document.querySelector(sel);
                return el ? Math.abs(el.getBoundingClientRect().top) : 9999;
              }, href),
            { timeout: 3000 },
          )
          .toBeLessThan(120);
      }
    });

    test('no horizontal overflow at 360px', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 780 });
      await page.goto(`./${query}`);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
    });
  });
}

test.describe('cross-cutting gates', () => {
  test('language toggle switches visible strings and persists after reload', async ({ page }) => {
    await page.goto('./?lang=en');
    await expect(page.locator('#workT')).toHaveText('Case files');
    await page.locator('#langToggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'az');
    await expect(page.locator('#workT')).toHaveText('İş qovluqları');

    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('lang', 'az');
    await expect(page.locator('#workT')).toHaveText('İş qovluqları');
  });

  test('AZ glyph line renders in loaded webfonts without falling back to default', async ({ page }) => {
    await page.goto('./?lang=az');
    await page.evaluate(() => document.fonts.ready);

    const widths = await page.evaluate(() => {
      const display = document.querySelector('.glyph-probe-display') as HTMLElement;
      const body = document.querySelector('.glyph-probe-body') as HTMLElement;
      const measure = (font: string, text: string) => {
        const c = document.createElement('canvas');
        const ctx = c.getContext('2d')!;
        ctx.font = font;
        return ctx.measureText(text).width;
      };
      const displayText = display.textContent || '';
      const bodyText = body.textContent || '';
      return {
        displayLoaded: measure('900 32px "Bodoni Moda"', displayText),
        displayFallback: measure('900 32px serif', displayText),
        bodyLoaded: measure('700 32px "Archivo Narrow"', bodyText),
        bodyFallback: measure('700 32px sans-serif', bodyText),
      };
    });

    expect(Math.abs(widths.displayLoaded - widths.displayFallback)).toBeGreaterThan(2);
    expect(Math.abs(widths.bodyLoaded - widths.bodyFallback)).toBeGreaterThan(2);
  });

  test('reduced-motion emulation shows final states statically', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./?lang=en');
    await expect(page.locator('#reveal')).toHaveClass(/on/);
    await expect(page.locator('#steps li.on')).toHaveCount(6);
    await expect(page.locator('#lines li.on')).toHaveCount(3);
    await expect(page.locator('.strip-controls')).toBeVisible();
  });

  test('404 page renders in ink style with home link', async ({ page }) => {
    const res = await page.goto('./404.html');
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText('Nothing filed here');
    await expect(page.locator('a[href="/night-shift/"]')).toBeVisible();
  });
});
