// Un elev greșește în mod tipic, primește explicația potrivită, apoi răspunde corect. Progresul se salvează.
import { test, expect } from '@playwright/test';
import { scrollThrough } from './helpers';

test('quiz: greșeala „B + b fără :2” e recunoscută, iar progresul se salvează', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/trapez/linia-mijlocie');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await scrollThrough(page);

  const q = page.locator('#quiz .quiz-item').first();
  await q.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const prompt = (await q.locator('.q-prompt').textContent()) ?? '';
  const [B, b] = [...prompt.matchAll(/=\s*(\d+)\s*cm/g)].map((m) => Number(m[1]));
  // greșeala tipică: adună bazele și uită să împartă
  await q.locator('input').fill(String(B + b));
  await q.getByRole('button', { name: 'Verifică' }).click();
  await expect(q.locator('.q-feedback.bad')).toContainText('n-ai împărțit la 2');
  await expect(q.getByRole('button', { name: 'Arată rezolvarea' })).toHaveCount(0);
  await expect(q.locator('.q-solution')).toBeHidden();

  // acum corect, scris cu virgulă
  await q.locator('input').fill(String((B + b) / 2).replace('.', ','));
  await q.getByRole('button', { name: 'Verifică' }).click();
  await expect(q.locator('.q-feedback.ok')).toContainText('Acum e corect');

  // restul întrebărilor: răspundem la variante până nimerim
  for (const item of await page.locator('#quiz .quiz-item').all()) {
    const opts = item.locator('.q-opt');
    if ((await opts.count()) === 0) continue;
    for (let i = 0; i < (await opts.count()); i++) {
      if (await item.locator('.q-feedback.ok').count()) break;
      const o = opts.nth(i);
      if ((await o.getAttribute('aria-disabled')) === 'true') continue;
      await o.click();
    }
  }
  // întrebarea a treia e numerică: o lăsăm nerezolvată, deci quiz-ul nu e încă terminat
  await expect(page.locator('#quiz .quiz-summary')).toBeHidden();

  // exercițiile cu indicii: indiciile apar pe rând
  const ex = page.locator('#exercises .exercise').first();
  await ex.getByRole('button', { name: /indiciu/ }).click();
  await expect(ex.locator('.hints li')).toHaveCount(1);
  await ex.getByRole('button', { name: /indiciu/ }).click();
  await expect(ex.locator('.hints li')).toHaveCount(2);

  // progresul apare în pagina capitolului
  const stored = await page.evaluate(() => localStorage.getItem('caiet-geometrie.v1'));
  expect(stored).toContain('trapez/linia-mijlocie');
  await page.goto('/#/trapez');
  await expect(page.locator('.toc li').nth(1).locator('.p')).not.toHaveText('');
});
