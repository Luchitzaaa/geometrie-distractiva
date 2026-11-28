// Capturi cu scenele reale ale capitolului „Numere reale” și o problemă ca la EN, pe telefon.
import { chromium, devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const out = 'tests/e2e/shots/etapa4c';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
for (const id of ['radical-din-patrat-perfect', 'numere-irationale', 'compararea-numerelor', 'modulul', 'mediile', 'ecuatia-x-patrat']) {
  await page.goto(`http://localhost:5180/#/numere-reale/${id}`);
  await page.waitForTimeout(500);
  for (let y = 0; y < 16000; y += 500) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(40);
  }
  const fig = page.locator('#life .figure');
  await fig.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await fig.screenshot({ path: `${out}/${id}-scena.png` });
  if (id === 'mediile') await page.locator('.exam, .q-exam').first().screenshot({ path: `${out}/${id}-en.png` }).catch(() => undefined);
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'fără erori');
