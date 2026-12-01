// Asemănarea triunghiurilor și centrul de greutate: desene trase, demonstrații, toate lecțiile pe telefon.
import { test, expect, devices } from '@playwright/test';
import { scrollThrough } from './helpers';

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 } });

test('centrul de greutate: raportul rămâne 2 după ce tragi un vârf', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/paralelogram/centrul-de-greutate');
  const box = page.locator('#explore');
  await box.scrollIntoViewIfNeeded();
  const a = box.getByRole('button', { name: /punctul A/ });
  const before = await box.locator('.readout').textContent();
  await a.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  expect(await box.locator('.readout').textContent()).not.toBe(before);
  await expect(box.locator('.readout dd').last()).toHaveText('2');
});

test('Thales: rapoartele rămân egale când muți M', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/asemanare/teorema-lui-thales');
  const box = page.locator('#explore');
  await box.scrollIntoViewIfNeeded();
  await box.getByRole('button', { name: /punctul M/ }).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
  const dd = box.locator('.readout dd');
  const first = await dd.nth(0).textContent();
  expect(first).not.toBe('0,67');
  await expect(dd.nth(1)).toHaveText(first!);
});

test('reciproca: potrivind N se ajunge la MN ∥ BC', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/asemanare/reciproca-lui-thales');
  const box = page.locator('#explore');
  await box.scrollIntoViewIfNeeded();
  await expect(box.locator('.check')).toContainText('diferă');
  const n = box.getByRole('button', { name: /punctul N/ });
  await n.focus();
  for (let i = 0; i < 12; i++) {
    if ((await box.locator('.check').textContent())!.includes('∥')) break;
    await page.keyboard.press('ArrowUp');
  }
  await expect(box.locator('.check')).toContainText('Rapoarte egale');
});

const LESSONS = ['paralelogram/centrul-de-greutate', ...['segmente-proportionale', 'teorema-lui-thales', 'reciproca-lui-thales', 'teorema-fundamentala', 'criterii-de-asemanare', 'raportul-ariilor'].map((l) => `asemanare/${l}`), 'cerc/coarde-egale-paralele'];

for (const id of LESSONS) {
  test(`lecția ${id}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/${id}`);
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
