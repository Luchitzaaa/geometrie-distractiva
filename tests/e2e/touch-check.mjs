// Verifică tragerea punctelor cu degetul (evenimente touch reale prin CDP) pe câteva desene interactive.
// Folosire: node tests/e2e/touch-check.mjs  (cu serverul de dezvoltare pornit pe 5180)
import { chromium, devices } from '@playwright/test';

const routes = ['#/trapez/linia-mijlocie', '#/triunghi/suma-unghiurilor', '#/paralelogram/diagonalele-paralelogramului', '#/romb/aria-rombului', '#/cerc/unghiul-inscris'];
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Pixel 5'] });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const out = [];
for (const r of routes) {
  await page.goto('http://localhost:5180/' + r);
  await page.waitForTimeout(1200);
  const fig = page.locator('#explore svg').first();
  await fig.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const before = await page.locator('#explore .readout').first().innerText();
  const h = page.locator('#explore .handle').first();
  const box = await h.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const touch = (type, px, py) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: px, y: py }] });
  await touch('touchStart', x, y);
  for (let i = 1; i <= 10; i++) await touch('touchMove', x - i * 6, y + i * 3);
  await touch('touchEnd');
  await page.waitForTimeout(300);
  const after = await page.locator('#explore .readout').first().innerText();
  const scrolled = await page.evaluate(() => window.scrollY);
  out.push({ r, handle: `${Math.round(box.width)}×${Math.round(box.height)} px`, schimbat: before !== after });
  void scrolled;
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
