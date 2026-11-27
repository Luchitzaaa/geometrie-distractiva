// Generează iconițele aplicației (PNG) din desenul trapezului de pe favicon. Se rulează o dată: node scripts/icons.mjs
import { chromium } from '@playwright/test';
const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#f6f0e2"/>
<g transform="translate(${pad} ${pad}) scale(${(32 - 2 * pad) / 32})">
<path d="M4 25 L28 25 L21 8 L10 8 Z" fill="none" stroke="#1c3d8c" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M7 16.5 L24.5 16.5" stroke="#c23a2b" stroke-width="2.2" stroke-linecap="round"/></g></svg>`;
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad] of [['icon-192.png', 192, 2], ['icon-512.png', 512, 2], ['icon-maskable-512.png', 512, 6]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${svg(pad)}`);
  await page.screenshot({ path: `public/${name}` });
}
await browser.close();
console.log('iconițe gata');
