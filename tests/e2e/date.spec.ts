// Capitolul Organizarea datelor: reperul tras cu degetul, tabelul sincron cu graficul, poligonul, toate lecțiile.
import { test, expect, devices } from '@playwright/test';
import { scrollThrough } from './helpers';

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 } });

test('punctul se mută în reper și coordonatele îl urmează', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/date/sistemul-de-axe');
  const box = page.locator('#explore');
  await box.scrollIntoViewIfNeeded();
  await expect(box.locator('.readout')).toContainText('A(4; 3)');
  const a = box.getByRole('button', { name: /punctul A/ });
  await a.focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowLeft');
  await expect(box.locator('.readout')).toContainText('A(−2; 3)');
  await expect(box.locator('.check')).toContainText('cadranul II');
  // tragere cu degetul/mouse: spre colțul din stânga-jos
  await box.locator('svg.board').scrollIntoViewIfNeeded();
  const from = (await a.locator('.hdot').boundingBox())!;
  const svg = (await box.locator('svg.board').boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(svg.x + 2, svg.y + svg.height - 2, { steps: 5 });
  await page.mouse.up();
  await expect(box.locator('.readout')).toContainText('A(−7; −5)');
});

test('comoara se găsește în (3; −2)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/date/sistemul-de-axe');
  const life = page.locator('#life');
  await life.scrollIntoViewIfNeeded();
  await life.getByRole('button', { name: /punctul S/ }).focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
  await expect(life.locator('.check')).toContainText('găsit comoara');
});

test('tabelul se schimbă odată cu graficul', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/date/tabele-si-grafice');
  const box = page.locator('#explore');
  await box.scrollIntoViewIfNeeded();
  await expect(box.locator('.vtable')).toContainText('15');
  await box.locator('input[type=range]').focus();
  await page.keyboard.press('End');
  await expect(box.locator('.vtable')).toContainText('30');
  await box.locator('.chart-dot').last().click({ force: true });
  await expect(page.locator('body')).toContainText('un punct din grafic');
});

test('o notă adăugată intră în poligon', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/date/poligonul-frecventelor');
  const box = page.locator('#explore');
  await box.scrollIntoViewIfNeeded();
  await expect(box.locator('.check')).toContainText('9 note');
  await box.getByRole('button', { name: '+ 10' }).tap();
  await expect(box.locator('.check')).toContainText('10 note');
});

const LESSONS = ['produsul-cartezian', 'sistemul-de-axe', 'distanta-dintre-puncte', 'tabele-si-grafice', 'poligonul-frecventelor'];

for (const id of LESSONS) {
  test(`lecția ${id}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/date/${id}`);
    await page.locator('#explore').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    for (const sl of await page.locator('#explore input[type=range]').all()) {
      for (const key of ['End', 'Home']) {
        await sl.focus();
        await page.keyboard.press(key);
        expect(await page.locator('#explore').textContent()).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    await page.locator('#proof').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    for (let i = 0; i < 8; i++) {
      await expect(page.locator('#proof .why-btn')).toHaveCount(1);
      const next = page.locator('#proof .btn-main').first();
      if (!(await next.isEnabled())) break;
      await next.click();
    }
    await scrollThrough(page);
    await expect(page.locator('#exercises .exercise')).toHaveCount(3);
    await expect(page.locator('.fe-step').first()).toBeAttached();
    await expect(page.locator('#links a').first()).toBeVisible();
    expect(errors).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
