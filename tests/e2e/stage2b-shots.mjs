// Capturi cu scena reală și desenul fiecărei lecții de la trapez, pe telefon.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const out = 'tests/e2e/shots/etapa2b';
mkdirSync(out, { recursive: true });
const LESSONS = ['ce-este-trapezul', 'segmentul-dintre-diagonale', 'aria-si-perimetrul', 'unghiurile-alaturate', 'isoscel-unghiurile', 'isoscel-diagonalele', 'isoscel-proiectia', 'trapezul-dreptunghic'];
const browser = await chromium.launch();
const errors = [];
const page = await browser.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
page.on('pageerror', (e) => errors.push(e.message));
for (const id of LESSONS) {
  await page.goto(`http://localhost:5180/#/trapez/${id}`);
  await page.waitForTimeout(500);
  for (let y = 0; y < 30000; y += 500) await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(500);
  const life = page.locator('#life');
  if (await life.count()) {
    const fig = page.locator('#life .figure');
    await fig.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await fig.screenshot({ path: `${out}/${id}-scena.png` });
  }
  await page.locator('#explore .fig-wrap').first().screenshot({ path: `${out}/${id}-desen.png` });
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'fără erori');
