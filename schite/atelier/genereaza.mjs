// Generează cele trei schițe statice ale ecranului de atelier și capturile lor. Nu face parte din aplicație.
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const dir = fileURLToPath(new URL('.', import.meta.url));

const ico = (d, extra = '') => `<svg viewBox="0 0 24 24" class="i">${d.split('|').map((p) => `<path d="${p}"/>`).join('')}${extra}</svg>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="2" class="f"/>`;
const I = {
  back: ico('M14 5 7 12l7 7'),
  undo: ico('M9 5 4 10l5 5|M4 10h9.5a5 5 0 0 1 0 10H8'),
  redo: ico('M15 5l5 5-5 5|M20 10h-9.5a5 5 0 0 0 0 10H16'),
  menu: ico('M4 7h16|M4 12h16|M4 17h16'),
  Linie: ico('M5 19 19 5', dot(5, 19) + dot(19, 5)),
  Cerc: ico('M12 4a8 8 0 1 0 .1 0|M12 12h8', dot(12, 12)),
  Unghi: ico('M20 19H4L16 5|M12 19a8 8 0 0 0-3-6'),
  Construiește: ico('M3 18h18|M12 18V4|M12 14h4v4'),
  Mută: ico('M12 3v18M3 12h18|M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3'),
  Radieră: ico('M4 16 14 6l6 6-8 8H8z|M9 11l6 6|M12 20h8'),
};
const TOOLS = ['Linie', 'Cerc', 'Unghi', 'Construiește', 'Mută', 'Radieră'];
const tools = (on, extra = '') => TOOLS.map((t) => `<button class="t${t === on ? ' on' : ''}${extra}">${I[t]}<span>${t}</span></button>`).join('');

// același desen în toate: triunghi ABC cu înălțimea AD; ▢ = un pătrățel de 20 px = 0,5 cm
const A = [160, 200], B = [60, 360], C = [300, 360], D = [160, 360];
const seg = (p, q, c = 'seg') => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="${c}"/>`;
const pt = (p, c = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="5" class="pt ${c}"/>`;
const tx = (x, y, t, c) => `<text x="${x}" y="${y}" class="${c}">${t}</text>`;
const tri = (red = false) =>
  seg(A, B, red ? 'seg gone' : 'seg') + seg(B, C) + seg(C, A) + seg(A, D, 'seg h') +
  `<path d="M160 344h16v16" class="right"/>` + [A, B, C, D].map((p) => pt(p)).join('') +
  tx(160, 184, 'A', 'n') + tx(44, 374, 'B', 'n') + tx(316, 374, 'C', 'n') + tx(160, 382, 'D', 'n') +
  (red ? tx(60, 262, '≈ 4,72 cm', 'len gone') : tx(60, 262, '≈ 4,72 cm', 'len')) + tx(288, 262, '≈ 5,31 cm', 'len') + tx(236, 380, '3,5 cm', 'len') + tx(188, 284, '4 cm', 'len');

const sheet = (inner, h) => `<svg class="sheet" width="375" height="${h}" viewBox="0 0 375 ${h}">
<defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" class="grid"/></pattern></defs>
<rect width="375" height="${h}" fill="url(#g)"/>${inner}</svg>`;

const top = `<header>${['back'].map((k) => `<button class="b" aria-label="Înapoi">${I[k]}</button>`).join('')}<i></i><button class="b">${I.undo}</button><button class="b off">${I.redo}</button><button class="b">${I.menu}</button></header>`;

const css = `
*{box-sizing:border-box;margin:0}
:root{--paper:#f6f0e2;--sheet:#fbf7ed;--ink:#1c3d8c;--ink2:#34549f;--red:#c23a2b;--wash:rgba(194,58,43,.12);--pencil:#8e887b;--text:#26221c;--grid:rgba(88,128,176,.3)}
body{width:375px;height:740px;overflow:hidden;background:var(--sheet);color:var(--text);font-family:Literata,Georgia,serif;position:relative}
header{height:48px;display:flex;align-items:center;padding:0 4px;background:var(--paper);border-bottom:1.5px solid var(--ink)}
header i{flex:1}
button{font:inherit;background:none;border:0;color:var(--ink);display:flex;align-items:center;justify-content:center}
.b{width:48px;height:47px}.b.off{opacity:.35}
.i{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.i .f{fill:currentColor}
.sheet{display:block}
.grid{fill:none;stroke:var(--grid);stroke-width:1}
.seg{stroke:var(--ink);stroke-width:3;stroke-linecap:round}.seg.h{stroke-width:2;stroke-dasharray:7 5}.seg.new{stroke:var(--red)}
.seg.gone{stroke:var(--red);stroke-width:6;opacity:.6}
.right{fill:none;stroke:var(--red);stroke-width:2}
.pt{fill:var(--sheet);stroke:var(--ink);stroke-width:2.4}.pt.gone{stroke:var(--red);fill:var(--wash)}
text{text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:var(--sheet);stroke-width:4;stroke-linejoin:round}
.n{font-style:italic;font-weight:600;font-size:17px;fill:var(--text)}
.len{font-family:'JetBrains Mono',monospace;font-weight:600;font-size:13px;fill:var(--ink)}.len.gone,.len.red{fill:var(--red)}
.ring{fill:var(--wash);stroke:var(--red);stroke-width:1.5;stroke-dasharray:4 3}
.hint{font-family:Caveat,cursive;font-size:21px;color:var(--ink2);white-space:nowrap}
.t{flex-direction:column;gap:3px;min-width:0;font-size:11px}
`;

const page = (title, style, body) => `<!doctype html><html lang="ro"><meta charset="utf-8"><meta name="viewport" content="width=375"><title>${title}</title>
<link rel="stylesheet" href="../../node_modules/@fontsource/literata/400.css"><link rel="stylesheet" href="../../node_modules/@fontsource/literata/600.css"><link rel="stylesheet" href="../../node_modules/@fontsource/literata/400-italic.css"><link rel="stylesheet" href="../../node_modules/@fontsource/caveat/500.css"><link rel="stylesheet" href="../../node_modules/@fontsource/jetbrains-mono/600.css">
<style>${css}${style}</style>${body}</html>`;

// lupa: același desen mărit în jurul capătului tras
const lens = (cx, cy, fx, fy, inner, label) => `<clipPath id="l"><circle cx="${cx}" cy="${cy}" r="54"/></clipPath>
<g clip-path="url(#l)"><circle cx="${cx}" cy="${cy}" r="54" fill="var(--sheet)"/><g transform="translate(${cx} ${cy}) scale(1.8) translate(${-fx} ${-fy})"><rect x="0" y="0" width="375" height="640" fill="url(#g)"/>${inner}</g></g>
<circle cx="${cx}" cy="${cy}" r="54" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M${cx - 8} ${cy}h16M${cx} ${cy - 8}v16" stroke="var(--red)" stroke-width="1.5"/>${tx(cx, cy + 40, label, 'len red')}`;

// A: foaia până la margini, bara de unelte dintr-un rând
const draft = seg(C, [300, 520], 'seg new') + `<circle cx="300" cy="520" r="15" class="ring"/>`;
const a = page('A · Foaie întreagă', `
.hintbar{position:absolute;top:56px;left:8px;right:8px;height:34px;display:flex;align-items:center;justify-content:center;background:rgba(246,240,226,.94);border-bottom:2px solid var(--red)}
nav{height:68px;display:grid;grid-template-columns:repeat(6,1fr);background:var(--paper);border-top:2px solid var(--ink)}
.t{height:66px;border-top:4px solid transparent}.t.on{border-top-color:var(--red);color:var(--red);background:var(--wash)}
`, `${top}${sheet(tri() + draft + pt([300, 520]) + lens(282, 424, 300, 520, tri() + draft, '4 cm'), 624)}
<div class="hintbar"><p class="hint">Trage până la celălalt capăt.</p></div><nav>${tools('Linie')}</nav>`);

// B: penar plutitor peste foaie, cu fișa uneltei deasupra lui
const card = (name, d) => `<button class="c"><svg viewBox="0 0 64 40" class="i mini">${d}</svg><span>${name}</span></button>`;
const b = page('B · Penar', `
.hint{position:absolute;top:56px;left:14px}
.pen{position:absolute;left:8px;right:8px;bottom:10px;display:grid;grid-template-columns:repeat(6,1fr);background:var(--paper);border:2px solid var(--ink);box-shadow:4px 4px 0 rgba(28,61,140,.18)}
.t{height:62px;font-size:10px;letter-spacing:-.2px}.t.on{background:var(--ink);color:var(--sheet)}
.cards{position:absolute;left:8px;right:8px;bottom:86px;display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.c{flex-direction:column;gap:4px;height:92px;background:var(--paper);border:1.5px solid var(--ink);box-shadow:3px 3px 0 rgba(28,61,140,.15);font-size:12px}
.c:last-child{border-color:var(--red);color:var(--red)}
.mini{width:64px;height:40px}
`, `${top}${sheet(tri(), 692)}<p class="hint">Atinge dreapta, apoi punctul.</p>
<div class="cards">${card('Mijloc', '<path d="M6 32 58 8M20 22l4 6M40 12l4 6"/><circle cx="32" cy="20" r="3"/>')}${card('Paralelă', '<path d="M6 22 52 4M12 38l46-18"/>')}${card('Perpendiculară', '<path d="M6 34h52M32 34V4M32 26h8v8"/>')}</div>
<div class="pen">${tools('Construiește')}</div>`);

// C: caiet cu margine roșie, unelte mari pe două rânduri, indicația lipită de ele
const c = page('C · Caiet cu margine', `
.margin{position:absolute;top:48px;bottom:156px;left:26px;width:1.5px;background:var(--red);opacity:.5}
.strip{height:36px;display:flex;align-items:center;padding-left:34px;background:var(--paper);border-top:1.5px solid var(--ink)}
nav{height:120px;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:0 6px 8px;background:var(--paper)}
.t{flex-direction:row;gap:7px;font-size:13px;height:53px;border:1.5px solid rgba(28,61,140,.4);border-radius:2px;background:var(--sheet)}
.t.on{border:2.5px solid var(--red);color:var(--red)}
`, `${top}${sheet(tri(true) + `<circle cx="84" cy="286" r="22" class="ring"/>`, 536)}<div class="margin"></div>
<div class="strip"><p class="hint">Ridică degetul: șterg ce e roșu.</p></div><nav>${tools('Radieră')}</nav>`);

const files = { a, b, c };
for (const [k, v] of Object.entries(files)) writeFileSync(`${dir}schita-${k}.html`, v);
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 2 });
for (const k of Object.keys(files)) {
  await p.goto(pathToFileURL(`${dir}schita-${k}.html`).href);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${dir}schita-${k}.png` });
}
const { readFileSync } = await import('node:fs');
await p.setViewportSize({ width: 1185, height: 780 });
await p.setContent(`<body style="margin:0;display:flex;gap:15px;padding:0 15px;background:#333;font:600 16px sans-serif;color:#fff">${Object.keys(files).map((k) => `<div>${k.toUpperCase()}<br><img style="width:375px" src="data:image/png;base64,${readFileSync(`${dir}schita-${k}.png`).toString('base64')}"></div>`).join('')}</body>`);
await p.screenshot({ path: `${dir}comparatie.png` });
await browser.close();
