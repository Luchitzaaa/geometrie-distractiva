// Strânge build-ul din dist-single într-un singur fișier HTML, ușor de trimis mai departe.
// Se deschide cu dublu-click, fără internet și fără server.
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'dist-single';
let html = readFileSync(join(dir, 'index.html'), 'utf8');

// stilurile: <link rel="stylesheet" href="./assets/x.css"> → <style>…</style>
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, file) => {
  let css = readFileSync(join(dir, file), 'utf8');
  // fiecare font apare și ca woff2, și ca woff; browserele de azi folosesc woff2, deci scoatem dublura
  css = css.replace(/,\s*url\(["']?data:font\/woff;base64,[^)]+\)\s*format\(["']woff["']\)/g, '');
  return `<style>${css}</style>`;
});

// codul: <script type="module" src="./assets/x.js"></script> → script inline
html = html.replace(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/g, (_, file) => {
  const js = readFileSync(join(dir, file), 'utf8').replace(/<\/script/gi, '<\\/script');
  return `<script type="module">${js}</script>`;
});

// pictograma din tab
const icon = readFileSync(join(dir, 'favicon.svg'), 'utf8');
html = html.replace(/href="\.\/favicon\.svg"/, `href="data:image/svg+xml,${encodeURIComponent(icon)}"`);

// manifestul și iconița de instalare țin de varianta publicată (PWA); fișierul unic nu se instalează
html = html.replace(/<link rel="manifest"[^>]*>\s*/, '').replace(/<link rel="apple-touch-icon"[^>]*>\s*/, '');

// nu trebuie să mai rămână trimiteri spre fișiere separate
const leftovers = html.match(/(src|href)="\.\/[^"]+"/g);
if (leftovers) throw new Error(`Au rămas fișiere externe: ${leftovers.join(', ')}`);

mkdirSync('share', { recursive: true });
const out = join('share', 'caiet-de-geometrie.html');
writeFileSync(out, html);
console.log(`${out}: ${(statSync(out).size / 1024).toFixed(0)} KB`);
