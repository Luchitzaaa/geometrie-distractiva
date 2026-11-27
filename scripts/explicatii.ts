// Scoate într-un fișier Markdown toate textele de explicație ale unei lecții, ca să poată fi citite de un profesor.
// Folosire: npx tsx scripts/explicatii.ts trapez linia-mijlocie docs/explicatii-linia-mijlocie.md
import { readFileSync, writeFileSync } from 'node:fs';
import { TRAPEZ_GLOSSARY } from '../src/chapters/trapez/glossary';
import { etajera } from '../src/chapters/trapez/scenes/etajera';
import { LIFE_TEXTS } from '../src/chapters/life';

const [chapterId = 'trapez', lessonId = 'linia-mijlocie', out = 'docs/explicatii-linia-mijlocie.md'] = process.argv.slice(2);
const src = readFileSync(`src/chapters/${chapterId}/lessons/${lessonId}.ts`, 'utf8');
const plain = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\$\{[^}]+\}/g, '…').trim();

// termenii folosiți în lecție (g('id', …) și sym(…, …, 'id'))
const used = new Set([...src.matchAll(/g\('([^']+)'/g), ...src.matchAll(/sym\('[^']*', '[^']*', '([^']+)'\)/g)].map((m) => m[1]));
const terms = TRAPEZ_GLOSSARY.filter((e) => used.has(e.id) || e.id === 'trapez');

const lines: string[] = [`# Textele de explicație: ${chapterId} / ${lessonId}`, '', 'Generat din codul aplicației. Fiecare text e exact cel pe care îl vede elevul.', ''];
lines.push('## 1. Termeni (Dicționar și „apasă ca să afli”)', '');
for (const e of terms) {
  lines.push(`### ${e.title}`, '', `**Pe scurt:** ${plain(e.short)}`, '');
  if (e.long) lines.push(`**Pe larg:** ${plain(e.long)}`, '');
  if (e.why) lines.push(`**De ce e adevărat:** ${plain(e.why)}`, '');
  if (e.alt) lines.push(`**Nu am înțeles:** ${plain(e.alt)}`, '');
}

lines.push('## 2. Elementele din desen (cu valoarea de acum)', '');
for (const m of src.matchAll(/title: '([^']+)',\s*live: `([^`]+)`,\s*short: '([^']+)',(?:\s*why: '([^']+)',)?/g)) {
  lines.push(`- **${m[1]}**: ${plain(m[3])} _(valoare live: ${plain(m[2])})_${m[4] ? ` De ce e adevărat: ${plain(m[4])}` : ''}`);
}
lines.push('');

lines.push('## 3. Demonstrația: „de ce am făcut asta?”, pe pași', '');
let i = 0;
for (const m of src.matchAll(/^\s+why: '([^']+)',\n\s+apply:/gm)) lines.push(`${++i}. ${plain(m[1])}`);
lines.push('');

lines.push('## 4. Problema rezolvată: „de ce?” la fiecare pas', '');
const ex = src.match(/why: \[\n([\s\S]*?)\n\s+\],/);
if (ex) [...ex[1].matchAll(/'([^']+)'/g)].forEach((m, k) => lines.push(`${k + 1}. ${plain(m[1])}`));
lines.push('');

lines.push('## 5. Unde apare asta', '', plain(LIFE_TEXTS[chapterId]?.[lessonId] ?? ''), '', `**${etajera.title}.** ${plain(etajera.intro)}`, '');
lines.push(
  'Sub desen: „Polița din mijloc: (B + b) : 2. Verificare de bun-simț: e mai lungă decât cea de sus și mai scurtă decât cea de jos. Iar toate trei la un loc au de 3 ori polița din mijloc.”',
  '',
);

lines.push('## 6. Legături cu alte lecții', '');
for (const m of src.matchAll(/\{ chapter: '([^']+)', lesson: '([^']+)', why: '([^']+)' \}/g)) lines.push(`- ${m[1]} / ${m[2]}${plain(m[3])}`);
lines.push('');

writeFileSync(out, lines.join('\n'));
console.log(`${out}: ${terms.length} termeni`);
