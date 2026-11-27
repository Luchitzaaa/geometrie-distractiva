// Capturi pentru raportul unei etape: cuprinsul, Dicționarul și panoul de explicații, pe telefon și pe desktop.
// Folosire: node tests/e2e/stage-shots.mjs <folder>   (cu serverul de dezvoltare pornit pe 5180)
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const out = process.argv[2] ?? 'tests/e2e/shots/etapa';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [name, vp] of [
  ['telefon', { width: 360, height: 740 }],
  ['desktop', { width: 1280, height: 860 }],
]) {
  const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await page.goto('http://localhost:5180/#/');
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/${name}-cuprins.png`, fullPage: true });
  await page.goto('http://localhost:5180/#/dictionar');
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'linia mijlocie (în trapez)' }).click();
  await page.locator('.xp-panel').getByRole('button', { name: 'De ce e adevărat' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${name}-dictionar-panou.png` });
  await page.close();
}
await browser.close();
console.log('gata:', out);
