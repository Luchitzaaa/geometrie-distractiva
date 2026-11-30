// Butoanele care aduc o problemă nouă nu au voie să mute pagina de sub degetul elevului.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { scrollThrough } from './helpers';

const top = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().top);

/** Aduce butonul în mijlocul ecranului, îl apasă de câteva ori și cere să rămână pe loc. */
async function staysPut(page: Page, button: Locator, times = 6): Promise<void> {
  await button.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(500);
  for (let i = 0; i < times; i++) {
    const before = await top(button);
    await button.click();
    await page.waitForTimeout(350);
    expect(Math.abs((await top(button)) - before), `apăsarea ${i + 1}`).toBeLessThanOrEqual(2);
  }
}

const LESSONS = ['trapez/aria-si-perimetrul', 'triunghi/teorema-lui-pitagora', 'paralelogram/aria-paralelogramului', 'dreptunghi-patrat/patratul', 'ecuatii/ecuatia-de-gradul-intai'];

for (const size of [
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
]) {
  for (const path of LESSONS) {
    test(`${path} la ${size.width}px: pagina stă pe loc`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(`/#/${path}`);
      await page.locator('main section').first().waitFor();
      await scrollThrough(page);
      const example = page.getByRole('button', { name: 'Altă problemă rezolvată' });
      if (await example.count()) {
        await staysPut(page, example);
        // problema nouă se vede sub buton, nu trebuie căutată
        await expect(page.locator('#example .example-box .hand-note')).toBeVisible();
      }
      const fresh = page.locator('.exercise .ex-new');
      for (let n = 0; n < Math.min(3, await fresh.count()); n++) await staysPut(page, page.locator('.exercise').nth(n).locator('.ex-new'), 3);
    });
  }
}
