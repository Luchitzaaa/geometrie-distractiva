// Relații metrice: unghiul drept rămâne drept la tragere, tabelul trigonometric, toate lecțiile pe telefon.
import { test, expect, devices } from '@playwright/test';
import { scrollThrough } from './helpers';

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 } });

test('teorema înălțimii: valorile rămân egale după ce muți A', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/relatii-metrice/teorema-inaltimii');
  const box = page.locator('#explore');
  await box.scrollIntoViewIfNeeded();
  const dd = box.locator('.readout dd');
  const before = await dd.nth(1).textContent();
  await box.getByRole('button', { name: /punctul A/ }).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  expect(await dd.nth(1).textContent()).not.toBe(before);
  await expect(dd.nth(2)).toHaveText((await dd.nth(1).textContent())!);
});

test('tabelul trigonometric apare în enunțul lecției', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/relatii-metrice/rezolvarea-triunghiului');
  await expect(page.locator('.statement .vtable')).toContainText('√3/3');
});

const LESSONS = ['teorema-inaltimii', 'teorema-catetei', 'pitagora-si-reciproca', 'functii-trigonometrice', 'rezolvarea-triunghiului', 'figuri-regulate'];

for (const id of LESSONS) {
  test(`lecția ${id}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/relatii-metrice/${id}`);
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
    for (let i = 0; i < 9; i++) {
      const next = page.locator('#proof .btn-main').first();
      if (!(await next.isEnabled())) break;
      await next.click();
    }
    await scrollThrough(page);
    await expect(page.locator('#exercises .exercise')).toHaveCount(3);
    await expect(page.locator('.fe-step').first()).toBeAttached();
    await expect(page.locator('#links a').first()).toBeVisible();
    expect(errors).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}
