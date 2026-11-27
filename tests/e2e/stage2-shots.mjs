// Capturi pentru Etapa 2 (lecția model „Linia mijlocie”), pe telefon și pe desktop.
// Folosire: node tests/e2e/stage2-shots.mjs   (cu serverul de dezvoltare pornit pe 5180)
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const out = 'tests/e2e/shots/etapa2';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const errors = [];
for (const [name, vp] of [
  ['telefon', { width: 360, height: 740 }],
  ['desktop', { width: 1280, height: 860 }],
]) {
  const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
  await page.goto('http://localhost:5180/#/trapez/linia-mijlocie');
  await page.waitForTimeout(800);
  const shot = async (id) => page.screenshot({ path: `${out}/${name}-${id}.png` });

  // 1. litera B din formulă: se aprinde pe desen și se deschide explicația
  await page.locator('#explore svg').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.locator('.formula [data-sym="B"]').scrollIntoViewIfNeeded();
  await page.locator('.formula [data-sym="B"]').click();
  await page.waitForTimeout(250);
  await shot('1-formula-B');
  await page.keyboard.press('Escape');

  // 2. apăsare pe linia mijlocie din desen: valoarea de acum
  await page.locator('#explore svg').scrollIntoViewIfNeeded();
  await page.locator('#explore .hitline[aria-label="linia mijlocie MN"]').click({ force: true });
  await page.waitForTimeout(250);
  await shot('2-desen-MN');
  await page.keyboard.press('Escape');

  // 3. un termen din demonstrație și „de ce?”
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  for (let i = 0; i < 2; i++) await page.locator('#proof .btn-main').click();
  await page.waitForTimeout(300);
  await page.locator('#proof .why-btn').click();
  await page.waitForTimeout(250);
  await shot('3-demonstratie-de-ce');
  await page.keyboard.press('Escape');

  // 4. problema rezolvată, „de ce?” la pasul 3
  await page.locator('#example').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.locator('#example .why-btn').nth(2).click();
  await page.waitForTimeout(250);
  await shot('4-exemplu-de-ce');
  await page.keyboard.press('Escape');

  // 5. „Unde apare asta”: etajera
  for (let y = 0; y < 20000; y += 600) await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.locator('#life').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.locator('#life').screenshot({ path: `${out}/${name}-5-etajera.png` });

  // 6. legăturile
  await page.locator('#links').scrollIntoViewIfNeeded();
  await page.locator('#links').screenshot({ path: `${out}/${name}-6-legaturi.png` });
  await page.close();
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'fără erori în consolă');
