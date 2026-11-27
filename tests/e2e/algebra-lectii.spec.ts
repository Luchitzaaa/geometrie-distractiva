// Toate lecțiile capitolului „Numere reale”: cursoarele la capete, demonstrația pas cu pas, secțiunile,
// și ecuația cu două soluții.
import { test, expect, devices } from '@playwright/test';
import { scrollThrough } from './helpers';

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 } });

const LESSONS = ['radical-din-patrat-perfect', 'numere-irationale', 'compararea-numerelor', 'modulul', 'operatii-numere-reale', 'rationalizarea', 'mediile', 'ecuatia-x-patrat'];

for (const id of LESSONS) {
  test(`lecția ${id}: desen, demonstrație, secțiuni, cursoare`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/numere-reale/${id}`);
    await page.locator('#explore svg').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    // fiecare cursor, la ambele capete: nimic nu se strică
    for (const sl of await page.locator('#explore input[type=range]').all()) {
      for (const key of ['End', 'Home']) {
        await sl.focus();
        await page.keyboard.press(key);
        await expect(page.locator('#explore .check').first()).not.toBeEmpty();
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
    await expect(page.locator('#links a').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('ecuația x² = a: o singură soluție e respinsă cu explicație, ± e acceptat', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/numere-reale/ecuatia-x-patrat');
  await scrollThrough(page);
  const ex = page.locator('#exercises .exercise').first();
  await ex.scrollIntoViewIfNeeded();
  const n = Number(await ex.locator('.q-prompt mn').last().textContent());
  const k = Math.round(Math.sqrt(n));
  await ex.locator('input').fill(String(k));
  await ex.getByRole('button', { name: 'Verifică' }).tap();
  await expect(ex.locator('.q-feedback.bad')).toContainText('negativ');
  await ex.locator('input').fill(`x = ±${k}`);
  await ex.getByRole('button', { name: 'Verifică' }).tap();
  await expect(ex.locator('.q-feedback.ok')).toContainText('Corect');
});
