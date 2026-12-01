import { it } from 'vitest';
import { chapters } from './registry';
import { makeRng } from '../core/rng';
const plain = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/(\d)[\s ](?=\d{3}\b)/g, '$1').replace(/\s+/g, ' ').trim();
const numbers = (t: string) => [...plain(t).matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
it('răspuns egal cu o dată', () => {
  const seen = new Set<object>();
  const rows: string[] = [];
  for (const c of chapters) for (const l of c.lessons) {
    const p = l.practice ?? {};
    for (const g of [...(l.quiz ?? []), ...(l.exercises ?? []), ...(p.multi ?? []), ...(p.draw ?? [])]) {
      if (seen.has(g)) continue; seen.add(g);
      let n = 0, total = 0, sample = '';
      for (let s = 1; s <= 300; s++) {
        const q = g.make(makeRng(s));
        const parts = q.type === 'numeric' ? [q] : q.type === 'multi' ? q.parts : [];
        if (!parts.length) break;
        total++;
        const data = numbers(q.prompt);
        const hit = parts.find((x) => data.some((d) => Math.abs(d - x.answer) < 0.005));
        if (hit) { n++; if (!sample) sample = `${plain(q.prompt).slice(0, 150)} → ${hit.answer} ${hit.unit}`; }
      }
      if (n) rows.push(`${Math.round((100 * n) / total)}%\t${c.id}/${g.id}\t${sample}`);
    }
  }
  console.log(rows.length + '\n' + rows.sort((a, b) => parseInt(b) - parseInt(a)).join('\n'));
});
