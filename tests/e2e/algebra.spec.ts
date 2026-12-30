// Lecția model de algebră: tastatura matematică pe telefon, verdictele „neterminat / greșit / corect”,
// vizualele interactive, „de ce?” și testul capitolului.
import { test, expect, devices } from '@playwright/test';
import { scrollThrough } from './helpers';

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 } });

test('radicali: răspuns tastat pe tastatura proprie, cu cele trei verdicte', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/numere-reale/scoaterea-factorilor');
  await scrollThrough(page);
  const ex = page.locator('#exercises .exercise').first();
  await ex.scrollIntoViewIfNeeded();
  // numărul de sub radical, citit din enunț
  const n = Number(await ex.locator('.q-prompt msqrt mn').textContent());
  let k = 1;
  for (let p = 2; p * p <= n; p++) if (n % (p * p) === 0) k = p;
  const rest = n / (k * k);
  const input = ex.locator('input.math-input');
  await expect(input).toHaveAttribute('inputmode', 'none');
  await input.tap();
  const pad = ex.locator('.math-pad');
  await expect(pad).toBeVisible();
  for (const key of await pad.locator('.math-key').all()) {
    const box = (await key.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(43.5);
    expect(box.height).toBeGreaterThanOrEqual(43.5);
  }
  const type = async (s: string) => {
    for (const c of s) await pad.getByRole('button', { name: c === '√' ? 'radical' : c, exact: true }).tap();
  };
  const verify = () => ex.getByRole('button', { name: 'Verifică' }).tap();
  // 1. neterminat: chiar enunțul
  await type(`√${n}`);
  await expect(input).toHaveValue(`√${n}`);
  await expect(ex.locator('.math-preview msqrt')).toHaveCount(1);
  await verify();
  await expect(ex.locator('.q-feedback')).toContainText('nu e adus la forma cerută');
  await expect(ex.locator('.q-feedback.bad')).toHaveCount(0);
  // 2. greșit
  await input.fill(`${k}`);
  await verify();
  await expect(ex.locator('.q-feedback.bad')).toHaveCount(1);
  // 3. corect, de pe tastatură
  await input.fill('');
  await input.tap();
  await type(`${k}√${rest}`);
  await verify();
  await expect(ex.locator('.q-feedback.ok')).toContainText('Acum e corect');
  await expect(pad).toBeHidden();
  expect(errors).toEqual([]);
});

test('radicali: vizualele răspund, demonstrația are „de ce?”, termenii se explică, testul pornește', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/numere-reale/scoaterea-factorilor');
  const first = page.locator('#explore .figure').first();
  await first.scrollIntoViewIfNeeded();
  await expect(first.locator('.check')).toContainText('irațional');
  await page.locator('#explore input[type=range]').first().fill('49');
  await expect(first.locator('.check')).toContainText('pătrat perfect');
  const grid = page.locator('#explore .figure').nth(1);
  await grid.getByRole('button', { name: 'aria 5' }).tap();
  await expect(grid.locator('.check msqrt').first()).toContainText('20');
  await page.locator('.statement [data-g="radical"]').tap();
  await expect(page.locator('.xp-panel')).toContainText('înmulțit cu el însuși');
  await page.keyboard.press('Escape');
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await expect(page.locator('#proof .why-btn')).toHaveCount(1);
  await page.goto('/#/numere-reale/test');
  await expect(page.locator('.quiz-item')).toHaveCount(10);
  await page.goto('/#/');
  await expect(page.getByRole('link', { name: 'Mulțimea numerelor reale' })).toBeVisible();
});

