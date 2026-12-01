// Pagina profesorului: tabloul din fișiere reale și din exemplu, fișa pe dificultăți, centrul.
import { test, expect, type Page } from '@playwright/test';

const progress = (name: string, quiz: number) =>
  JSON.stringify({
    app: 'caiet-geometrie',
    v: 1,
    exported: '2026-11-30T10:00:00Z',
    name,
    progress: { v: 1, lessons: { 'trapez/linia-mijlocie': { seen: true, quiz } }, tests: {} },
    mistakes: { v: 1, items: { a: { key: 'a', chapter: 'trapez', lesson: 'linia-mijlocie', gen: 'x', what: '<img src=x onerror=alert(1)> A uitat să împartă la 2.', box: 1, due: 0, wrong: 2, added: 0 } }, learned: 0 },
  });

const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

// o siglă mică, desenată: pătrat roșu de 8 × 8
const LOGO = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40"><rect width="80" height="40" fill="#c23a2b"/></svg>');

for (const size of [
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
]) {
  test(`tabloul grupei la ${size.width}px`, async ({ page }) => {
    const errors: string[] = [];
    const external: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('dialog', (d) => errors.push('dialog: ' + d.message()));
    page.on('request', (r) => {
      if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) external.push(r.url());
    });
    await page.setViewportSize(size);
    await page.goto('/');
    await page.locator('.footer a', { hasText: 'pentru profesori' }).click();
    await expect(page.locator('h1')).toHaveText('Pentru profesor');

    await page.locator('#tablou input[type=file]').setInputFiles([
      { name: 'ana.json', mimeType: 'application/json', buffer: Buffer.from(progress('Ana', 0.25)) },
      { name: 'dan.json', mimeType: 'application/json', buffer: Buffer.from(progress('Dan', 0.5)) },
      { name: 'stricat.json', mimeType: 'application/json', buffer: Buffer.from('nu e json') },
    ]);
    const report = page.locator('.class-report');
    await expect(report).toContainText('Grupa: 2 elevi.');
    await expect(report).toContainText('la 2 elevi (Ana, Dan), de 4 ori în total');
    await expect(page.locator('#tablou .q-feedback.bad')).toContainText('stricat.json');
    // textul din fișier apare ca text, nu ca pagină
    await expect(report.locator('img')).toHaveCount(0);
    await expect(page.locator('.demo-banner')).toHaveCount(0);
    await noOverflow(page);
    // nimic din fișiere nu rămâne salvat
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => /Ana|Dan/.test(localStorage.getItem(k) ?? '')))).toEqual([]);

    await page.getByRole('button', { name: 'golește tabloul' }).click();
    await expect(report).toHaveCount(0);
    await page.getByRole('button', { name: 'Vezi un exemplu cu date inventate' }).click();
    await expect(page.locator('.demo-banner')).toContainText('inventate');
    await expect(report).toContainText('Elev demo 6');
    await noOverflow(page);
    // niciun tabel nu iese din ecran, nici măcar cu derulare în el
    expect(await report.locator('.table-wrap').evaluateAll((w) => w.filter((x) => x.scrollWidth > x.clientWidth + 1).length)).toBe(0);
    await page.screenshot({ path: `test-results/profesor-${size.width}.png`, fullPage: true });
    await page.getByRole('button', { name: 'închide exemplul' }).click();
    await expect(report).toHaveCount(0);

    expect(errors).toEqual([]);
    expect(external).toEqual([]);
  });

  test(`fișa pe dificultate, cu numele și sigla centrului, la ${size.width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize(size);
    await page.goto('/#/profesor');
    await expect(page.locator('#centru .center-preview')).toContainText('Niciun nume');
    await page.locator('#centru input[type=text]').fill('Centrul de meditații Exemplu');
    await page.locator('#centru input[type=text]').blur();
    await page.locator('#centru input[type=file]').setInputFiles({ name: 'sigla.svg', mimeType: 'image/svg+xml', buffer: LOGO });
    await expect(page.locator('#centru .center-preview img')).toHaveAttribute('src', /^data:image\/png;base64,/);
    await noOverflow(page);

    await page.goto('/#/');
    await expect(page.locator('.home .center-badge')).toContainText('Centrul de meditații Exemplu');
    await expect(page.locator('.home .center-badge img')).toBeVisible();

    await page.goto('/#/fisa?c=trapez&n=6&seed=4821&en=1');
    await expect(page.locator('.sheet .center-badge').first()).toContainText('Exemplu');
    const mixed = await page.locator('.sheet').first().innerText();
    await page.locator('select[aria-label="dificultatea"]').selectOption('greu');
    await expect(page).toHaveURL(/d=g/);
    await expect(page.locator('.sheet').first()).not.toHaveText(mixed, { useInnerText: true });
    await expect(page.locator('.sheet .center-badge')).toHaveCount(2);
    await expect(page.locator('.sheet .center-badge').first()).toContainText('Exemplu');
    const hard = await page.locator('.sheet').first().innerText();
    // linkul dă aceeași fișă
    await page.reload();
    await expect(page.locator('.sheet').first()).toHaveText(hard, { useInnerText: true });
    await noOverflow(page);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.sheet-controls')).toBeHidden();
    await expect(page.locator('.footer')).toBeHidden();
    await page.screenshot({ path: `test-results/fisa-print-${size.width}.png`, fullPage: true });
    if (size.width === 1280) await page.pdf({ path: 'test-results/fisa.pdf', format: 'A4' });
    await page.emulateMedia({ media: 'screen' });

    await page.goto('/#/profesor');
    await page.getByRole('button', { name: /șterge numele și sigla/ }).click();
    await expect(page.locator('#centru .center-preview')).toContainText('Niciun nume');
    await page.goto('/#/');
    await expect(page.locator('.home .center-badge')).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test('numele scris în centru.json apare fără ca profesorul să aleagă ceva', async ({ page }) => {
  await page.route('**/centru.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ nume: 'Centrul din fișier', sigla: 'https://alt.site/x.png' }) }));
  await page.goto('/');
  await expect(page.locator('.home .center-badge')).toContainText('Centrul din fișier');
  // o siglă de pe alt site este ignorată
  await expect(page.locator('.home .center-badge img')).toHaveCount(0);
});
