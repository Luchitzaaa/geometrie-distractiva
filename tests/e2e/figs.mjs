// Fotografiază figurile unei lecții: desenul interactiv, fiecare pas al demonstrației, schițele.
// node figs.mjs <out-dir> <route> [<route>...]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const [out, ...routes] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
for (const r of routes) {
  const slug = r.replace(/[#/?&=]+/g, '-').replace(/^-|-$/g, '');
  await page.goto('http://localhost:5180/' + r);
  await page.waitForTimeout(400);
  for (let y = 0; y < 30000; y += 400) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(30);
    if (await page.evaluate((yy) => yy > document.body.scrollHeight, y)) break;
  }
  await page.waitForTimeout(500);
  const figs = page.locator('#explore .fig-wrap');
  for (let i = 0; i < (await figs.count()); i++) await figs.nth(i).screenshot({ path: `${out}/${slug}-explore${i}.png` });
  const sk = page.locator('svg.sketch');
  for (let i = 0; i < Math.min(await sk.count(), 6); i++) {
    await sk.nth(i).scrollIntoViewIfNeeded();
    await sk.nth(i).screenshot({ path: `${out}/${slug}-sketch${i}.png` });
  }
  const stage = page.locator('.proof-stage').first();
  if (await stage.count()) {
    await stage.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    for (let s = 0; s < 8; s++) {
      await stage.screenshot({ path: `${out}/${slug}-proof${s}.png` });
      const next = page.locator('.proof button.btn-main').first();
      if (!(await next.isEnabled())) break;
      await next.click();
      await page.waitForTimeout(250);
    }
  }
}
console.log(JSON.stringify(errors));
await browser.close();
