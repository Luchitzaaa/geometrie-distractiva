import { test, expect } from '@playwright/test';
import { scrollThrough } from './helpers';

test('Tot nu înțeleg: cuvintele, comparația, apoi pașii (Cerc)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/#/cerc/elementele-cercului');
  await scrollThrough(page);
  const ex = page.locator('#exercises .exercise').first();
  await ex.scrollIntoViewIfNeeded();
  const btn = ex.getByRole('button', { name: /Tot nu înțeleg|Încă o explicație|Arată pașii/ });
  await expect(btn).toBeVisible();
  expect((await btn.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(ex.locator('.help-layer')).toHaveCount(0);
  await btn.click();
  await expect(ex.locator('.help-layer')).toHaveCount(1);
  await expect(ex.locator('.help-layer').first()).toContainText('Ce spune enunțul');
  await btn.click();
  await expect(ex.locator('.help-layer')).toHaveCount(2);
  await expect(ex.locator('.help-layer').nth(1)).toContainText('Ca în viața de zi cu zi');
  await expect(ex.locator('.help-steps')).toHaveCount(0);
  await btn.click();
  await expect(ex.locator('.help-steps li').first()).toBeVisible();
  await page.screenshot({ path: 'C:/Users/LUCHIT~1/AppData/Local/Temp/claude/1ecf9a03ed15787c/1ce5cfc8-fa07-4a52-8c7a-bb069aacf89d/scratchpad/tni.png' });
});

test('alte numere nu repetă enunțul', async ({ page }) => {
  await page.goto('/#/cerc/elementele-cercului');
  await scrollThrough(page);
  const ex = page.locator('#exercises .exercise').first();
  await ex.scrollIntoViewIfNeeded();
  const seen = new Set<string>();
  for (let i = 0; i < 6; i++) {
    seen.add((await ex.locator('.q-prompt').textContent()) ?? '');
    await ex.getByRole('button', { name: 'alte numere' }).click();
  }
  expect(seen.size).toBe(6);
});
