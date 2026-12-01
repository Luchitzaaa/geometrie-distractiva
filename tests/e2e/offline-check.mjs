// Verifică aplicația instalabilă pe build-ul publicat: o deschide o dată, apoi OPREȘTE serverul și
// trece prin toate capitolele, lecțiile și paginile. Folosire: npm run build, apoi node tests/e2e/offline-check.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', svg: 'image/svg+xml', png: 'image/png', json: 'application/json', webmanifest: 'application/manifest+json' };
const sockets = new Set();
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? '/index.html' : path;
  try {
    const body = await readFile('dist' + file);
    res.writeHead(200, { 'content-type': types[file.split('.').pop()] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
server.on('connection', (s) => (sockets.add(s), s.on('close', () => sockets.delete(s))));
await new Promise((r) => server.listen(5193, r));
const base = 'http://localhost:5193/';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 360, height: 740 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(base);
const manifest = await page.evaluate(async () => (await fetch('manifest.webmanifest')).json());
await page.evaluate(() => navigator.serviceWorker.ready);
await page.waitForTimeout(1500);
for (const s of sockets) s.destroy();
server.close();
await context.setOffline(true);
await page.reload();

const links = async () => page.locator('.toc a').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
await page.locator('.toc a').first().waitFor();
const routes = [];
for (const chapter of await links()) {
  await page.goto(base + chapter);
  await page.locator('.toc a').first().waitFor();
  routes.push(chapter, ...(await links()), `${chapter}/test`);
}
routes.push('#/dictionar', '#/greseli', '#/progres', '#/fisa?c=trapez&n=4&seed=1&d=g', '#/profesor', '#/confidentialitate', '#/despre', '#/atelier');
const bad = [];
for (const r of routes) {
  await page.goto(base + r);
  try {
    await page.locator('main h1').first().waitFor({ timeout: 5000 });
    const title = await page.locator('main h1').first().innerText();
    if (/nu s-a putut|nu există/i.test(title)) bad.push(`${r}: ${title}`);
  } catch {
    bad.push(`${r}: fără titlu`);
  }
}
const result = {
  instalabilă: !!(manifest.name && manifest.start_url && manifest.display === 'standalone' && manifest.icons.some((i) => i.sizes === '512x512')),
  paginiFărăInternet: routes.length - bad.length,
  paginiCareNuMerg: bad,
  erori: errors,
};
console.log(JSON.stringify(result, null, 1));
await browser.close();
process.exit(bad.length || errors.length || !result.instalabilă ? 1 : 0);
