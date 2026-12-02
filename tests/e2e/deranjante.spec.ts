// Regresii pentru probleme care deranjau: atelier, desene tăiate, ținte mici, antet.
import { test, expect, devices, type Page } from '@playwright/test';

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 } });

async function open(page: Page, route: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/#/${route}`);
}

for (const width of [320, 360, 375, 390]) {
  test(`D1: la ${width}px toate uneltele din atelier se văd, fără derulare`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await open(page, 'atelier');
    const tools = page.locator('.at-bar .tool');
    await expect(tools).toHaveCount(6); // patru unelte, Anulează și Refă
    for (const tool of await tools.all()) {
      const box = (await tool.boundingBox())!;
      expect(box.x, (await tool.innerText()) || (await tool.getAttribute('aria-label'))).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.height).toBeGreaterThanOrEqual(43.5);
      expect(box.width).toBeGreaterThanOrEqual(43.5);
    }
    expect(await page.locator('.at-bar').evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
    const rows = new Set(await tools.evaluateAll((list) => list.map((e) => Math.round(e.getBoundingClientRect().top))));
    expect(rows.size, 'uneltele stau pe un singur rând').toBe(1);
  });
}

const SCENES = [
  ['asemanare/segmente-proportionale', 'poza mărită'],
  ['asemanare/teorema-fundamentala', 'copacul și umbra'],
] as const;

for (const [route, name] of SCENES) {
  test(`D2: ${name} încape în desen la ambele capete ale cursorului`, async ({ page }) => {
    for (const width of [360, 390, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await open(page, route);
      const life = page.locator('#life');
      await life.scrollIntoViewIfNeeded();
      const slider = life.locator('input[type=range]');
      await expect(slider).toBeVisible();
      for (const key of ['Home', 'End']) {
        await slider.focus();
        await page.keyboard.press(key);
        const outside = await life.locator('svg.board').evaluate((svg) => {
          const f = svg.getBoundingClientRect();
          return [...svg.querySelectorAll('text, rect:not(.grid-bg), polygon, line')]
            .filter((e) => {
              const r = e.getBoundingClientRect();
              return r.width + r.height > 0 && (r.left < f.left - 1 || r.right > f.right + 1 || r.top < f.top - 1 || r.bottom > f.bottom + 1);
            })
            .map((e) => `${e.tagName} ${e.textContent}`);
        });
        expect(outside, `${width}px, ${key}`).toEqual([]);
      }
    }
  });
}

test('D3: antetul, subsolul și butonul „reia” au cel puțin 44px', async ({ page }) => {
  await open(page, 'trapez/linia-mijlocie');
  await page.locator('#explore').scrollIntoViewIfNeeded();
  await expect(page.locator('#explore .replay')).toBeVisible();
  for (const sel of ['.brand', '.footer a', '#explore .replay']) {
    const all = await page.locator(sel).all();
    expect(all.length, sel).toBeGreaterThan(0);
    for (const el of all) {
      const box = (await el.boundingBox())!;
      expect(box.height, `${sel} ${await el.innerText()}`).toBeGreaterThanOrEqual(43.5);
      expect(box.width, sel).toBeGreaterThanOrEqual(43.5);
    }
  }
});

test('D4: antetul numește clasele pe care le acoperă conținutul', async ({ page }) => {
  await open(page, '');
  await expect(page.locator('.brand small')).toHaveText('gimnaziu, clasele a VI-a și a VII-a');
});
