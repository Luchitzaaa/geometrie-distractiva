// Capitolul Paralelogramul: desen apăsabil, „de ce?” la demonstrație, legături și scene care răspund la cursoare.
import { test, expect } from '@playwright/test';
import { scrollThrough } from './helpers';

const LESSONS: [id: string, popup: string, hasSliders: boolean][] = [
  ['ce-este-paralelogramul', 'latura AB', false],
  ['laturile-si-unghiurile', 'latura AD', true],
  ['diagonalele-paralelogramului', 'diagonala AC', true],
  ['linia-mijlocie-in-triunghi', 'linia mijlocie MN', true],
  ['centrul-de-greutate', 'mediana BM', false],
  ['aria-paralelogramului', 'înălțimea DH', true],
];

for (const [id, popup, hasSliders] of LESSONS) {
  test(id, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 360, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/paralelogram/${id}`);
    await page.locator('#explore svg').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.locator(`#explore .hitline[aria-label="${popup}"]`).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.xp-panel .xp-live')).toContainText('Acum:');
    await expect(page.locator('.xp-tabs button', { hasText: 'Nu am înțeles' })).toBeVisible();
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
    await expect(page.locator('#life')).toBeVisible();
    if (hasSliders) {
      await page.locator('#life').scrollIntoViewIfNeeded();
      const info = page.locator('#life .check');
      const svg = page.locator('#life svg.board');
      const before = (await info.innerText()) + (await svg.innerHTML());
      const slider = page.locator('#life input[type=range]').first();
      await slider.focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      expect((await info.innerText()) + (await svg.innerHTML())).not.toBe(before);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

for (const id of ['laturile-si-unghiurile', 'diagonalele-paralelogramului', 'linia-mijlocie-in-triunghi', 'aria-paralelogramului']) {
  test(`${id}: cu animație, scena rămâne desenată întreagă și încape în foaie`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`/#/paralelogram/${id}`);
    await scrollThrough(page);
    await page.locator('#life svg.board').scrollIntoViewIfNeeded();
    for (const key of ['End', 'Home']) {
      for (const slider of await page.locator('#life input[type=range]').all()) {
        await slider.focus();
        await page.keyboard.press(key);
      }
      await page.locator('#life svg.board').scrollIntoViewIfNeeded();
      await page.waitForTimeout(3500);
      const bad = await page.locator('#life svg.board').evaluate((svg) => {
        const f = svg.getBoundingClientRect();
        const out: string[] = svg.classList.contains('intro-wait') ? ['desen încă ascuns'] : [];
        svg.querySelectorAll<SVGElement>('text, polygon, line, rect:not(.grid-bg)').forEach((e) => {
          const r = e.getBoundingClientRect();
          if (getComputedStyle(e).opacity === '0') out.push(`invizibil: ${e.tagName} ${e.textContent}`);
          if (e.style.strokeDasharray && !e.classList.contains('dashed')) out.push(`trasat pe jumătate: ${e.tagName}`);
          if (r.width + r.height > 0 && (r.left < f.left - 1 || r.right > f.right + 1 || r.top < f.top - 1 || r.bottom > f.bottom + 1)) out.push(`iese din foaie: ${e.tagName} ${e.textContent}`);
        });
        return out;
      });
      expect(bad, key).toEqual([]);
      await page.locator('#life .figure').screenshot({ path: `test-results/scene-${id}-${key}.png` });
    }
  });
}
