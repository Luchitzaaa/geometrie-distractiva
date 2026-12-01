// Capitolele se descarcă doar când sunt deschise, iar o descărcare eșuată nu lasă pagina goală.
import { test, expect, type Page } from '@playwright/test';

/** Capitolele ale căror lecții au fost cerute de la server. */
function watch(page: Page): Set<string> {
  const seen = new Set<string>();
  page.on('request', (r) => {
    const m = r.url().match(/\/src\/chapters\/([a-z-]+)\/index\.ts/);
    if (m) seen.add(m[1]);
  });
  return seen;
}

test('pagina de pornire nu descarcă niciun capitol, iar lecția doar pe al ei', async ({ page }) => {
  const seen = watch(page);
  await page.goto('/');
  await expect(page.locator('.toc li')).toHaveCount(11);
  await page.waitForTimeout(800);
  expect([...seen]).toEqual([]);

  await page.goto('/#/romb/aria-rombului');
  await expect(page.locator('h1')).toHaveText('Aria rombului');
  expect([...seen]).toEqual(['romb']);
  // termenii explicați în alt capitol merg și așa
  await page.locator('#statement [data-g="paralelogram"]').click();
  await expect(page.locator('.xp-panel')).toContainText('patrulater');
});

test('paginile care au nevoie de toate capitolele le primesc', async ({ page }) => {
  await page.goto('/#/fisa?c=trapez&n=4&seed=11');
  await expect(page.locator('select[aria-label="capitolul"] option')).toHaveCount(11);
  await page.goto('/#/progres');
  await expect(page.locator('main')).toContainText('Rombul');
  await page.goto('/#/dictionar');
  await expect(page.locator('main')).toContainText('diametru');
});

test('dacă descărcarea nu reușește, apare un mesaj cu buton de reîncercare', async ({ page }) => {
  await page.route(/\/src\/chapters\/romb\/index\.ts/, (r) => r.abort());
  await page.goto('/#/romb/aria-rombului');
  await expect(page.locator('h1')).toHaveText('Pagina nu s-a putut încărca');
  await expect(page.getByRole('button', { name: 'Încearcă din nou' })).toBeVisible();
  // restul aplicației merge în continuare
  await page.goto('/#/');
  await expect(page.locator('.toc li')).toHaveCount(11);
});
