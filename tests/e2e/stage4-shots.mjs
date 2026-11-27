// Capturi pentru Etapa 4: lecția de radicali (vizuale, formulă, tastatură, demonstrație, scenă).
import { chromium, devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const out = 'tests/e2e/shots/etapa4';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const errors = [];
for (const [name, opts] of [
  ['telefon', { ...devices['Pixel 5'], viewport: { width: 360, height: 740 } }],
  ['desktop', { viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1.5 }],
]) {
  const ctx = await browser.newContext({ ...opts, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('http://localhost:5180/#/numere-reale/scoaterea-factorilor');
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${name}-1-regula.png` });
  for (let y = 0; y < 14000; y += 500) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(600);
  const figs = page.locator('#explore .figure');
  for (let i = 0; i < 2; i++) {
    await figs.nth(i).scrollIntoViewIfNeeded();
    await figs.nth(i).screenshot({ path: `${out}/${name}-2-vizual${i}.png` });
  }
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  for (let i = 0; i < 4; i++) await page.locator('#proof .btn-main').click();
  await page.waitForTimeout(300);
  await page.locator('#proof .proof-stage').screenshot({ path: `${out}/${name}-3-demonstratie.png` });
  const ex = page.locator('#exercises .exercise').first();
  await ex.scrollIntoViewIfNeeded();
  await ex.locator('input.math-input').click();
  await ex.locator('input.math-input').fill('3√8');
  await ex.getByRole('button', { name: 'Verifică' }).click();
  await ex.screenshot({ path: `${out}/${name}-4-tastatura.png` });
  await page.locator('#life .figure').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.locator('#life .figure').screenshot({ path: `${out}/${name}-5-gradina.png` });
  await ctx.close();
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'fără erori în consolă');
