// Toate lecțiile capitolului Trapez: „de ce?” la fiecare pas al demonstrației, desen apăsabil,
// legături care duc la lecții și scenă reală care răspunde la cursoare.
import { test, expect } from '@playwright/test';
import { scrollThrough } from './helpers';

const LESSONS = [
  'segmentul-dintre-diagonale',
  'aria-si-perimetrul',
  'unghiurile-alaturate',
  'isoscel-unghiurile',
  'isoscel-diagonalele',
  'isoscel-proiectia',
  'trapezul-dreptunghic',
];

for (const id of LESSONS) {
  test(id, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/trapez/${id}`);
    await page.locator('#explore svg').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.locator('#explore .hitline[aria-label="baza mare AB"]').click({ force: true });
    await expect(page.locator('.xp-panel .xp-live')).toContainText('Acum: B =');
    await page.keyboard.press('Escape');

    await page.locator('#proof').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    for (let i = 0; i < 12; i++) {
      await expect(page.locator('#proof .why-btn')).toHaveCount(1);
      const next = page.locator('#proof .btn-main').first();
      if (!(await next.isEnabled())) break;
      await next.click();
    }
    await scrollThrough(page);
    await expect(page.locator('#links a').first()).toBeVisible();
    if (id !== 'segmentul-dintre-diagonale') {
      await page.locator('#life').scrollIntoViewIfNeeded();
      const readout = page.locator('#life .readout');
      const before = await readout.innerText();
      const slider = page.locator('#life input[type=range]').first();
      await slider.focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      // fie valorile se schimbă, fie sunt cele invariante (de exemplu suma de 180°)
      if (id !== 'unghiurile-alaturate') expect(await readout.innerText()).not.toBe(before);
    }
    expect(errors).toEqual([]);
  });
}
