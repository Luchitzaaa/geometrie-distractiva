// Verifică fișierul unic din share/: îl deschide de pe disc, fără internet, și trece prin pagini.
// Folosire: node tests/e2e/share-check.mjs
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const url = pathToFileURL(resolve('share/caiet-de-geometrie.html')).href;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, offline: true });
const page = await ctx.newPage();
const errors = [];
const external = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('request', (r) => {
  if (!/^(file|data|blob):/.test(r.url())) external.push(r.url());
});

const routes = ['#/', '#/trapez', '#/trapez/linia-mijlocie', '#/trapez/aria-si-perimetrul', '#/trapez/trapezul-dreptunghic', '#/trapez/test', '#/atelier', '#/relatii-metrice/teorema-inaltimii', '#/asemanare/teorema-lui-thales', '#/date/sistemul-de-axe', '#/ecuatii/egalitati-echivalente', '#/numere-reale', '#/dictionar'];
const pages = {};
for (const r of routes) {
  await page.goto(url + r);
  await page.waitForTimeout(700);
  pages[r] = await page.evaluate(() => ({ titlu: document.querySelector('h1')?.textContent, desene: document.querySelectorAll('svg').length }));
}
const fonts = await page.evaluate(async () => {
  await document.fonts.ready;
  return [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))];
});

// o greșeală tipică în quiz, ca să vedem că explicațiile merg și offline
await page.goto(url + '#/trapez/linia-mijlocie');
await page.waitForTimeout(500);
// secțiunile de jos se construiesc când ajungi la ele
await page.locator('#quiz').scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
const q = page.locator('#quiz .quiz-item').first();
await q.scrollIntoViewIfNeeded();
const prompt = (await q.locator('.q-prompt').textContent()) ?? '';
const [B, b] = [...prompt.matchAll(/=\s*(\d+)\s*cm/g)].map((m) => Number(m[1]));
await q.locator('input').fill(String(B + b));
await q.getByRole('button', { name: 'Verifică' }).click();
const feedback = await q.locator('.q-feedback').innerText();
await page.goto(url + '#/trapez/aria-si-perimetrul');
await page.waitForTimeout(1500);
await page.screenshot({ path: 'share/test-offline.png' });

console.log(JSON.stringify({ errors, external, fonts, pages, feedback }, null, 1));
await browser.close();
if (errors.length || external.length) process.exit(1);
