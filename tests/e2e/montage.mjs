// Pune mai multe screenshot-uri într-o singură imagine, ca să fie verificate dintr-o privire.
// Folosire: node tests/e2e/montage.mjs <prefix> [coloane] [lățime]
import { chromium } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.env.DIR ?? 'tests/e2e/shots';
const prefix = process.argv[2] ?? '';
const cols = Number(process.argv[3] ?? 3);
const width = Number(process.argv[4] ?? 1200);
const files = readdirSync(dir)
  .filter((f) => f.startsWith(prefix) && f.endsWith('.png') && !f.startsWith('montage'))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const cells = files
  .map((f) => `<figure><img src="data:image/png;base64,${readFileSync(join(dir, f)).toString('base64')}"><figcaption>${f}</figcaption></figure>`)
  .join('');
const html = `<style>body{margin:0;font:12px sans-serif;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px;background:#999}
figure{margin:0;background:#fff}img{width:100%;display:block}figcaption{padding:2px 4px}</style>${cells}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height: 400 } });
await page.setContent(html);
await page.screenshot({ path: join(dir, `montage-${prefix || 'all'}.png`), fullPage: true });
await browser.close();
console.log(`${files.length} imagini → ${join(dir, `montage-${prefix || 'all'}.png`)}`);
