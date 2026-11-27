// Parcurge fiecare demonstrație pas cu pas, pe telefon, și salvează câte o imagine pe pas.
// Așa verificăm că piesele animate (triunghiuri mutate, proiecții) ajung unde trebuie.
import { test, expect } from '@playwright/test';

const LESSONS = (process.env.LESSONS ?? 'linia-mijlocie').split(',').filter(Boolean);

for (const id of LESSONS) {
  test(`demonstrație ${id}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`/#/trapez/${id}`);
    const proof = page.locator('#proof');
    await proof.scrollIntoViewIfNeeded();
    await page.waitForSelector('#proof .proof-count');
    const count = (await page.locator('#proof .proof-count').textContent()) ?? '';
    const total = Number(count.match(/din (\d+)/)?.[1] ?? 1);
    for (let i = 1; i <= total; i++) {
      await page.waitForTimeout(2600);
      await proof.screenshot({ path: `tests/e2e/shots/dem-${id}-${i}.png` });
      if (i < total) await page.locator('#proof .btn-main').click();
    }
    // varianta pe alt trapez, la ultimul pas
    await page.locator('#proof .proof-extra').getByRole('button', { name: 'pe alt trapez' }).click();
    await page.waitForTimeout(2600);
    await proof.screenshot({ path: `tests/e2e/shots/dem-${id}-alt.png` });
    expect(errors).toEqual([]);
  });
}
