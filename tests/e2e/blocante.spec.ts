// Regresii pentru bug-uri care blocau elevul, în browser, pe telefon.
import { test, expect, devices, type Page } from '@playwright/test';
import { scrollThrough } from './helpers';

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 } });

async function open(page: Page, route: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/#/${route}`);
  await page.locator('#statement').waitFor();
  await scrollThrough(page);
}

for (const lesson of ['tabele-si-grafice', 'poligonul-frecventelor']) {
  test(`B4: graficele din problemele de la ${lesson} nu spun valorile la atingere`, async ({ page }) => {
    await open(page, `date/${lesson}`);
    const sketches = page.locator('#example svg.sketch, #exercises svg.sketch, #quiz svg.sketch');
    expect(await sketches.count()).toBeGreaterThan(0);
    await expect(page.locator('#example .chart-dot, #exercises .chart-dot, #quiz .chart-dot')).toHaveCount(0);
    await expect(page.locator('#exercises svg [role=button], #quiz svg [role=button]')).toHaveCount(0);
    // în explorare punctele rămân apăsabile
    expect(await page.locator('#explore .chart-dot').count()).toBeGreaterThan(0);
  });
}

test('B4: în problemele cu grafice, fiecare valoare se poate citi de pe axă', async ({ page }) => {
  for (const lesson of ['tabele-si-grafice', 'poligonul-frecventelor']) {
    await open(page, `date/${lesson}`);
    const unreadable = await page.evaluate(() =>
      [...document.querySelectorAll('#exercises svg.sketch, #quiz svg.sketch')].flatMap((svg) => {
        // numerele de pe axa verticală stau toate în stânga axei
        const ticks = [...svg.querySelectorAll('.layer-labels text')].filter((t) => Number(t.getAttribute('x')) < 40).map((t) => Number(t.getAttribute('y')) - 4);
        return [...svg.querySelectorAll('.layer-marks circle')].map((c) => Number(c.getAttribute('cy'))).filter((y) => !ticks.some((t) => Math.abs(t - y) < 0.5));
      }),
    );
    expect(unreadable, lesson).toEqual([]);
  }
});

test('B5: „lei” scris lângă răspunsul corect e acceptat', async ({ page }) => {
  await open(page, 'date/tabele-si-grafice');
  const ex = page.locator('#exercises .exercise').first();
  // prima coloană a tabelului este prețul unui kilogram
  const perKg = Number(await ex.locator('.vtable tr').nth(1).locator('td').first().textContent());
  const kg = Number((await ex.locator('.q-prompt').textContent())!.match(/costă (\d+) kg/)![1]);
  expect(perKg * kg).toBeGreaterThan(0);
  await ex.locator('input').first().fill(`${perKg * kg} lei`);
  await ex.getByRole('button', { name: 'Verifică' }).tap();
  await expect(ex.locator('.q-feedback')).toContainText('Corect');
});
