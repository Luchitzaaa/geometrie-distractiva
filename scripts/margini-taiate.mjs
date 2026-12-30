// Caută chenare tăiate: elemente cu bordură sau contur de focus care ies dintr-un părinte care taie desenul
// (content-visibility, overflow, contain, clip-path). Trece prin toate paginile, pe telefon și pe calculator.
// Rulare: node scripts/margini-taiate.mjs
import { createServer } from 'vite';
import { chromium } from '@playwright/test';

const server = await createServer({ server: { port: 5191, strictPort: true }, logLevel: 'error' });
await server.listen();
const base = 'http://localhost:5191/';
const browser = await chromium.launch();
const found = new Map();
let pages = 0;

async function routesOf(page) {
  await page.goto(base);
  return page.evaluate(async () => {
    const path = '/src/chapters/registry.ts';
    const { chapters } = await import(/* @vite-ignore */ path);
    const out = ['', 'atelier', 'greseli', 'dictionar', 'progres', 'profesor', 'confidentialitate', 'despre'];
    for (const c of chapters) out.push(c.id, `${c.id}/test`, ...c.lessons.map((l) => `${c.id}/${l.id}`));
    return out;
  });
}

for (const width of [360, 1280]) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
  for (const route of await routesOf(page)) {
    await page.goto('about:blank');
    await page.goto(`${base}#/${route}`);
    await page.locator('main h1, main h2').first().waitFor();
    for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 600) {
      await page.evaluate((top) => scrollTo(0, top), y);
      await page.waitForTimeout(40);
    }
    // un răspuns greșit peste tot, ca să apară și mesajele și butoanele de după greșeală
    await page.evaluate(() => {
      for (const i of document.querySelectorAll('main .q-input')) {
        i.value = '999983';
        i.closest('form')?.requestSubmit();
      }
    });
    const hits = await page.evaluate(async () => {
      const RING = 4.5; // conturul de focus: 2,5px plus 2px distanță
      const FOCUS = 'input, button, select, textarea, a[href], summary, [tabindex]';
      const clips = (c) =>
        c.contentVisibility !== 'visible' || /paint|strict|content/.test(c.contain) || c.overflowX !== 'visible' || c.overflowY !== 'visible' || c.clipPath !== 'none';
      const name = (e) => e.tagName.toLowerCase() + (e.getAttribute('class') ? '.' + e.getAttribute('class').trim().split(/\s+/).join('.') : '');
      const out = [];
      // întâi secțiunile, una câte una: abia când e pe ecran are o secțiune mărimile adevărate
      const blocks = [...document.querySelectorAll('main section'), ...document.querySelectorAll('main > *')];
      const done = new Set();
      for (const block of blocks) {
        block.scrollIntoView({ block: 'start' });
        await new Promise((r) => setTimeout(r, 120));
        for (const el of [block, ...block.querySelectorAll('*')]) {
          if (done.has(el) || (el.closest('svg') && el.tagName.toLowerCase() !== 'svg')) continue;
          done.add(el);
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          if (r.width < 3 || r.height < 3 || cs.visibility === 'hidden') continue;
          const focusable = el.matches(FOCUS) && !el.disabled && cs.outlineStyle !== undefined;
          const bordered = ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(cs[`border${s}Width`]) > 0);
          if (!focusable && !bordered) continue;
          const grow = focusable ? RING : 0;
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const c = getComputedStyle(p);
            if (!clips(c)) continue;
            const b = p.getBoundingClientRect();
            const scrolls = /auto|scroll/.test(c.overflowX + c.overflowY);
            const sides = [];
            // într-un părinte cu derulare, ce iese prin dreapta sau jos se vede derulând
            if (r.left - grow < b.left - 0.5) sides.push('stânga');
            if (r.right + grow > b.right + 0.5 && !scrolls) sides.push('dreapta');
            if (r.top - grow < b.top - 0.5) sides.push('sus');
            if (r.bottom + grow > b.bottom + 0.5 && !scrolls) sides.push('jos');
            // un contur tras spre interior nu are cum fi tăiat: îi citim distanța reală, cu focus pe element
            if (sides.length && focusable) {
              el.focus({ preventScroll: true, focusVisible: true });
              const f = getComputedStyle(el);
              const inward = f.outlineStyle !== 'none' && parseFloat(f.outlineOffset) + parseFloat(f.outlineWidth) <= 0;
              el.blur();
              if (inward) continue;
            }
            if (sides.length) out.push({ el: name(el), clip: name(p), sides: sides.join(', '), kind: focusable ? 'contur de focus' : 'bordură' });
          }
        }
      }
      return out;
    });
    pages++;
    for (const h of hits) {
      const key = `${h.kind} | ${h.el} | tăiat de ${h.clip} | ${h.sides}`;
      const e = found.get(key) ?? { n: 0, where: new Set() };
      e.n++;
      e.where.add(`${route || '(cuprins)'} @${width}`);
      found.set(key, e);
    }
  }
  await page.close();
}

await browser.close();
await server.close();
for (const [key, e] of [...found].sort((a, b) => b[1].n - a[1].n)) console.log(`${e.n}× ${key}\n    ${e.where.size} pagini, ex.: ${[...e.where].slice(0, 3).join('; ')}`);
console.log(`\n${pages} pagini verificate, ${found.size} feluri de chenare tăiate.`);
process.exit(found.size ? 1 : 0);
