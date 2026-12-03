// Vibrațiile: pe un telefon care poate vibra se declanșează la greșit și la corect (șabloane diferite),
// comutatorul din footer le oprește, iar fără suport (iPhone, calculator) nu apare nimic și nu sunt erori.
import { test, expect, type Page } from '@playwright/test';
import { scrollThrough } from './helpers';

test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

const calls = (page: Page) => page.evaluate(() => (window as unknown as { __v: number[][] }).__v);

async function open(page: Page) {
  await page.goto('/#/trapez/linia-mijlocie');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await scrollThrough(page);
  const q = page.locator('#quiz .quiz-item').first();
  await q.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const prompt = (await q.locator('.q-prompt').textContent()) ?? '';
  const [B, b] = [...prompt.matchAll(/=\s*(\d+)\s*cm/g)].map((m) => Number(m[1]));
  return { q, B, b };
}

test('greșit și corect vibrează diferit; comutatorul le oprește', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __v: unknown[] }).__v = [];
    navigator.vibrate = (p: VibratePattern) => {
      (window as unknown as { __v: unknown[] }).__v.push(p);
      return true;
    };
  });
  const { q, B, b } = await open(page);
  await q.locator('input').fill(String(B + b));
  await q.getByRole('button', { name: 'Verifică' }).click();
  await expect(q.locator('.q-feedback.bad')).toBeVisible();
  const err = (await calls(page)).at(-1)!;
  expect(err.length).toBeGreaterThan(0);
  await q.locator('input').fill(String((B + b) / 2).replace('.', ','));
  await q.getByRole('button', { name: 'Verifică' }).click();
  await expect(q.locator('.q-feedback.ok')).toBeVisible();
  const ok = (await calls(page)).at(-1)!;
  expect(ok).not.toEqual(err);

  const toggle = page.locator('[data-haptics]');
  await toggle.scrollIntoViewIfNeeded();
  await expect(toggle).toHaveText('vibrații: pornite');
  await toggle.click();
  await expect(toggle).toHaveText('vibrații: oprite');
  await page.evaluate(() => (window as unknown as { __v: unknown[] }).__v.push('mark'));
  // un alt răspuns, cu vibrațiile oprite
  for (const item of await page.locator('#quiz .quiz-item').all()) {
    const o = item.locator('.q-opt').first();
    if ((await o.count()) === 0) continue;
    await o.scrollIntoViewIfNeeded();
    await o.click();
    break;
  }
  const all = await calls(page);
  const after = all.slice(all.findIndex((x) => (x as unknown) === 'mark') + 1);
  expect(after.filter((x) => x.length > 0)).toHaveLength(0);
});

test('fără suport pe un telefon: spune clar că nu merg, fără erori', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'vibrate', { value: undefined, configurable: true });
  });
  const { q, B, b } = await open(page);
  await q.locator('input').fill(String(B + b));
  await q.getByRole('button', { name: 'Verifică' }).click();
  await expect(q.locator('.q-feedback.bad')).toBeVisible();
  await expect(page.locator('[data-haptics]')).toHaveCount(0);
  await expect(page.locator('[data-haptics-unavailable]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('„mișcare redusă” nu oprește vibrațiile (nu e animație)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    (window as unknown as { __v: unknown[] }).__v = [];
    navigator.vibrate = (p: VibratePattern) => {
      (window as unknown as { __v: unknown[] }).__v.push(p);
      return true;
    };
  });
  const { q, B, b } = await open(page);
  await q.locator('input').fill(String(B + b));
  await q.getByRole('button', { name: 'Verifică' }).click();
  await expect(q.locator('.q-feedback.bad')).toBeVisible();
  expect((await calls(page)).filter((x) => x.length > 0).length).toBeGreaterThan(0);
  await expect(page.locator('[data-haptics]')).toHaveText('vibrații: pornite');
});

test('butonul „testează” vibrează', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __v: unknown[] }).__v = [];
    navigator.vibrate = (p: VibratePattern) => {
      (window as unknown as { __v: unknown[] }).__v.push(p);
      return true;
    };
  });
  await open(page);
  const before = (await calls(page)).length;
  await page.locator('[data-haptics-test]').scrollIntoViewIfNeeded();
  await page.locator('[data-haptics-test]').click();
  expect((await calls(page)).length).toBeGreaterThan(before);
});

test('iPhone (fără navigator.vibrate): bătăi prin comutatorul ascuns', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'vibrate', { value: undefined, configurable: true });
    Object.defineProperty(Navigator.prototype, 'userAgent', {
      get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
      configurable: true,
    });
    // numără câte ori e atins comutatorul ascuns
    (window as unknown as { __t: number }).__t = 0;
    document.addEventListener('change', (e) => {
      if ((e.target as HTMLElement).closest?.('[data-haptic-switch]')) (window as unknown as { __t: number }).__t++;
    }, true);
  });
  const { q, B, b } = await open(page);
  const ticks = () => page.evaluate(() => (window as unknown as { __t: number }).__t);
  await expect(page.locator('[data-haptics]')).toHaveText('vibrații: pornite');
  await q.locator('input').fill(String(B + b));
  await q.getByRole('button', { name: 'Verifică' }).click();
  await expect(q.locator('.q-feedback.bad')).toBeVisible();
  await page.waitForTimeout(400);
  expect(await ticks()).toBe(3); // „greșit” = trei bătăi
  await q.locator('input').fill(String((B + b) / 2).replace('.', ','));
  await q.getByRole('button', { name: 'Verifică' }).click();
  await expect(q.locator('.q-feedback.ok')).toBeVisible();
  await page.waitForTimeout(400);
  expect(await ticks()).toBe(5); // „corect” = două bătăi
  // oprit din subsol: nicio bătaie
  await page.locator('[data-haptics]').scrollIntoViewIfNeeded();
  await page.locator('[data-haptics]').click();
  const t0 = await ticks();
  await page.locator('[data-haptics-test]').click();
  await page.waitForTimeout(500);
  expect(await ticks()).toBe(t0);
});
