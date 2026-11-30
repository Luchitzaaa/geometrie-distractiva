// Tragerea cu degetul (evenimente de atingere reale): punctul se mută, iar pagina nu se derulează.
import { test, expect, devices, type Page, type Locator } from '@playwright/test';

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 } });

async function swipe(page: Page, target: Locator, dx: number, dy: number) {
  const cdp = await page.context().newCDPSession(page);
  const box = (await target.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', px = x, py = y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: px, y: py }] });
  await send('touchStart');
  for (let i = 1; i <= 8; i++) await send('touchMove', x + (dx * i) / 8, y + (dy * i) / 8);
  await send('touchEnd');
}

const LESSONS = ['trapez/linia-mijlocie', 'triunghi/suma-unghiurilor', 'asemanare/teorema-lui-thales', 'relatii-metrice/teorema-inaltimii', 'date/sistemul-de-axe'];

for (const route of LESSONS) {
  test(`degetul mută un punct în ${route}, fără să deruleze pagina`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/${route}`);
    await page.locator('#explore').scrollIntoViewIfNeeded();
    const dot = page.locator('#explore .handle').first().locator('circle').last();
    await dot.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(300);
    const where = () => dot.evaluate((e) => `${e.getAttribute('cx')},${e.getAttribute('cy')}`);
    const before = await where();
    const scroll = await page.evaluate(() => scrollY);
    // prima direcție în care figura permite mișcarea
    for (const [dx, dy] of [[50, 40], [-50, -40], [0, 60], [60, 0]]) {
      await swipe(page, dot, dx, dy);
      await page.waitForTimeout(100);
      if ((await where()) !== before) break;
    }
    expect(await where()).not.toBe(before);
    expect(Math.abs((await page.evaluate(() => scrollY)) - scroll)).toBeLessThanOrEqual(1);
  });
}
