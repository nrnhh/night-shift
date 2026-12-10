import { expect, test } from '@playwright/test';
import { allowLocalHttpWebkit } from './helpers';

test.beforeEach(async ({ page, browserName, baseURL }) => {
  await allowLocalHttpWebkit(page, browserName, baseURL);
});

test.describe('night-shift smoke', () => {
  test('loads with zero console errors and all 7 scenes visible in DOM', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('./');
    await expect(page.locator('#top h1')).toContainText('Nuran');
    for (const id of ['#top', '#before', '#pour', '#after', '#work', '#path', '#contact']) {
      await expect(page.locator(id)).toBeAttached();
    }
    expect(errors).toEqual([]);
  });

  test('hero drag paints the canvas', async ({ page }) => {
    await page.goto('./');
    const puck = page.locator('#puck');
    const box = await puck.boundingBox();
    expect(box).not.toBeNull();
    const sx = box!.x + box!.width / 2;
    const sy = box!.y + box!.height / 2;
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    await page.mouse.move(sx - 120, sy + 40, { steps: 10 });
    await page.mouse.up();

    const painted = await page.evaluate(() => {
      const c = document.getElementById('splat') as HTMLCanvasElement | null;
      if (!c) return 0;
      const ctx = c.getContext('2d');
      if (!ctx) return 0;
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let count = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 0) count++;
      }
      return count;
    });
    expect(painted).toBeGreaterThan(0);
  });

  test('holding pour button fills meter and shows served message', async ({ page }) => {
    await page.goto('./');
    const holdBtn = page.locator('#holdBtn');
    await holdBtn.scrollIntoViewIfNeeded();
    await page.locator('html.html-gsap').waitFor({ timeout: 5000 }).catch(() => {});
    await holdBtn.scrollIntoViewIfNeeded();
    const box = await holdBtn.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(5200);
    await page.mouse.up();

    await expect(page.locator('#served')).not.toBeEmpty();
    const widthPct = await page.evaluate(() => {
      const bar = document.querySelector('#meter i') as HTMLElement | null;
      return bar ? bar.style.width : '';
    });
    expect(widthPct).toBe('100%');
  });
});
