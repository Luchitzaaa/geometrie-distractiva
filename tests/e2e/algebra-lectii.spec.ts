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
    // antrenamentul în plus
    await expect(page.locator('.fe-step').first()).toBeAttached();
    // cursoarele la capătul din dreapta (la ecuație, sub zero nu există soluții, deci nici puncte)
    for (const sl of await page.locator('#explore input[type=range]').all()) {
      await sl.focus();
      await page.keyboard.press('End');
    }
    // un element din desen se explică la apăsare
    const hit = page.locator('#explore svg .xp').first();
    await hit.scrollIntoViewIfNeeded();
    await hit.click({ force: true });
    await expect(page.locator('.xp-panel .xp-title')).not.toBeEmpty();
    await page.keyboard.press('Escape');
    // scena reală, unde există: cursoarele la capete nu strică nimic
    if (!['operatii-numere-reale', 'rationalizarea'].includes(id)) {
      await page.locator('#life .figure').scrollIntoViewIfNeeded();
      for (const sl of await page.locator('#life input[type=range]').all()) {
        for (const key of ['End', 'Home']) {
          await sl.focus();
          await page.keyboard.press(key);
          expect(await page.locator('#life').textContent()).not.toMatch(/NaN|undefined|Infinity/);
        }
      }
    }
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
  await expect(ex.locator('.q-feedback.ok')).toContainText('Acum e corect');
});
