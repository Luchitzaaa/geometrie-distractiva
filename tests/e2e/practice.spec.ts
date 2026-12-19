// Tipurile noi de probleme, cap-coadă, pe telefon.
import { test, expect } from '@playwright/test';
import { scrollThrough } from './helpers';

test('găsește greșeala, probleme în pași, atelier peste lecție, barem EN, demonstrație ca în caiet', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/trapez/trapezul-dreptunghic');
  await scrollThrough(page);

  const proof = page.locator('#proof');
  await proof.scrollIntoViewIfNeeded();
  await proof.getByRole('button', { name: 'Ca în caiet' }).click();
  await expect(proof.locator('.school-proof').first()).toContainText('Ipoteză');

  const fe = page.locator('.q-find').first();
  await fe.scrollIntoViewIfNeeded();
  await fe.locator('.fe-step').nth(0).click();
  await expect(fe.locator('.q-feedback').first()).toContainText('Pasul acesta e corect');
  await fe.locator('.fe-step').nth(1).click();
  await expect(fe.locator('.fe-step.is-wrong-step')).toHaveCount(1);
  await expect(fe.locator('.fe-reasons')).toBeVisible();

  const mq = page.locator('.q-multi').first();
  await mq.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const pr = (await mq.locator('.q-prompt').first().textContent()) ?? '';
  const [B, b, h] = (pr.match(/\d+(?:,\d+)?/g) || []).filter((x) => x !== '90').map((x) => Number(x.replace(',', '.')));
  const a = mq.locator('.q-part').nth(0);
  await a.locator('input').fill(String(B * h));
  await a.getByRole('button', { name: 'Verifică' }).click();
  await expect(a.locator('.q-feedback')).toContainText('lățimea CD');
  await a.locator('input').fill(String(b * h).replace('.', ','));
  await a.getByRole('button', { name: 'Verifică' }).click();
  await expect(a.locator('.q-feedback.ok')).toBeVisible();

  const draw = page.locator('.draw-first').first();
  await draw.scrollIntoViewIfNeeded();
  await draw.getByRole('button', { name: 'Desenează în atelier' }).click();
  await expect(page.locator('dialog.at-dialog[open] .at-task-pin')).toContainText('trapez dreptunghic');
  await page.getByRole('button', { name: 'Închide și răspunde' }).click();
  await expect(page.locator('dialog.at-dialog')).toHaveCount(0);

  const ex = page.locator('.exam').first();
  await ex.scrollIntoViewIfNeeded();
  await ex.getByRole('button', { name: /Arată baremul/ }).click();
  await ex.locator('.barem input').nth(0).check();
  await ex.locator('.barem input').nth(2).check();
  await expect(ex.locator('.exam-sum')).toHaveText('Ai bifat 2 din 5 puncte.');
  expect(errors).toEqual([]);
});
