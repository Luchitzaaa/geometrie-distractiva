// Caietul de greșeli, cap-coadă: o greșeală ajunge în cutia 1, lecția se încercuiește, repetarea o urcă în cutia 2.
import { test, expect } from '@playwright/test';
import { scrollThrough } from './helpers';

test('o greșeală intră în caiet și urcă o cutie după repetare', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/trapez/linia-mijlocie');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await scrollThrough(page);

  // greșeala tipică la prima întrebare din quiz: B + b fără împărțire
  const q = page.locator('#quiz .quiz-item').first();
  await q.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const t = (await q.locator('.q-prompt').textContent()) ?? '';
  const [B, b] = (t.match(/\d+/g) || []).map(Number);
  await q.locator('input').fill(String(B + b));
  await q.getByRole('button', { name: 'Verifică' }).click();

  // în cuprinsul capitolului, lecția e încercuită cu roșu
  await page.goto('/#/trapez');
  await expect(page.locator('.toc li.redo .mark-circle')).toHaveCount(1);
  await expect(page.locator('.toc li.redo')).toContainText('Linia mijlocie');

  // în caiet: cutia 1, cu explicația greșelii
  await page.goto('/#/greseli');
  await expect(page.locator('.box').first()).toContainText("n-ai împărțit la 2");
  await page.getByRole('button', { name: /Repetă acum \(1\)/ }).click();
  await expect(page.locator('.session')).toContainText('Data trecută');

  // problema revine (cu alte numere); răspundem corect
  const sq = page.locator('.session .q-prompt');
  const t2 = (await sq.textContent()) ?? '';
  const [B2, b2] = (t2.match(/\d+/g) || []).map(Number);
  await page.locator('.session input').fill(String((B2 + b2) / 2).replace('.', ','));
  await page.locator('.session').getByRole('button', { name: 'Verifică' }).click();
  await page.getByRole('button', { name: 'Termină' }).click();
  await expect(page.locator('.session')).toContainText('Din prima: 1 din 1');
  await page.getByRole('button', { name: 'Înapoi la caiet' }).click();
  await expect(page.locator('.box').nth(1)).toContainText('Linia mijlocie');
  await expect(page.locator('.box').nth(1)).toContainText('mâine');

  // lecția nu mai e de refăcut
  await page.goto('/#/trapez');
  await expect(page.locator('.toc li.redo')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('progresul salvat ca fișier se pune la loc pe alt dispozitiv', async ({ page }) => {
  const file = { app: 'caiet-geometrie', v: 1, exported: '2026-12-30T10:00:00.000Z', progress: { v: 1, lessons: { 'romb/diagonalele': { seen: true, quiz: 1 } }, tests: {} }, mistakes: { v: 1, items: {}, learned: 2 } };
  await page.goto('/#/progres');
  await page.locator('input[type=file]').setInputFiles({ name: 'progres.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Folosește acest progres pe acest dispozitiv' }).click();
  await expect.poll(() => page.evaluate(() => Object.values(localStorage).join(''))).toContain('"learned":2');
});
