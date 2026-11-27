// Fiecare generator, pe 500 de seed-uri: răspunsul e egal cu expresia cerută, e în forma cerută,
// greșelile prevăzute nu trec drept corecte și își primesc mesajul.
import { describe, it, expect } from 'vitest';
import { makeRng } from '../../core/rng';
import { checkExpr } from '../../math/check';
import { valueOf } from '../../math/parse';
import { equals, splitSquare } from '../../math/exact';
import { numereReale } from './index';
import { closestFraction } from './figures';
import { pickRoot, SQUAREFREE } from './generators';
import type { ExprQuestion, Question } from '../../core/types';

const SEEDS = Array.from({ length: 500 }, (_, i) => 17 + i * 99991);
const lesson = numereReale.lessons[0];
const gens = [...(lesson.exercises ?? []), ...(lesson.quiz ?? [])];

function checkOne(q: ExprQuestion, where: string) {
  expect(equals(valueOf(q.of), valueOf(q.answer)), `${where}: ${q.of} ≠ ${q.answer}`).toBe(true);
  expect(checkExpr(q, q.answer).status, `${where}: răspunsul ${q.answer} nu e acceptat`).toBe('correct');
  for (const m of q.mistakes) {
    const v = checkExpr(q, m.expr);
    if (equals(valueOf(m.expr), valueOf(q.answer))) continue;
    expect(v.status, `${where}: greșeala ${m.expr}`).toBe('wrong');
  }
  // enunțul scris neprelucrat nu se acceptă drept răspuns final
  if (q.form !== 'any') expect(checkExpr(q, q.of).status, `${where}: ${q.of} trece drept gata`).toBe('form');
}

describe('generatoarele de la radicali', () => {
  for (const g of gens) {
    it(g.id, () => {
      for (const s of SEEDS) {
        const q: Question = g.make(makeRng(s));
        if (q.type === 'expr') checkOne(q, `${g.id}#${s}`);
        else if (q.type === 'choice') expect(q.options.filter((o) => o.correct).length).toBe(1);
        else if (q.type === 'numeric') expect(Number.isInteger(q.answer) && q.answer > 0).toBe(true);
        expect(/NaN|undefined|Infinity|<mtext>/.test(JSON.stringify(q)), `${g.id}#${s}`).toBe(false);
      }
    });
  }

  it('pickRoot: pătrat perfect ori număr fără pătrate', () => {
    for (const s of SEEDS) {
      const { a, b, n } = pickRoot(makeRng(s));
      expect(n).toBe(a * a * b);
      expect(splitSquare(n)).toEqual({ k: a, r: b });
      expect(SQUAREFREE).toContain(b);
    }
  });

  it('alegerea „care e mai mare” e corectă numeric', () => {
    const g = gens.find((x) => x.id === 'rad-q-compara')!;
    for (const s of SEEDS) {
      const q = g.make(makeRng(s));
      if (q.type !== 'choice') throw new Error();
      const n = (html: string) => [...html.matchAll(/<mn>(\d+)<\/mn>/g)].map((m) => Number(m[1]));
      const [big, small] = [q.options[0], q.options[1]].map((o) => n(o.text));
      expect(big[0] * big[0] * big[1]).toBeGreaterThan(small[0] * small[0] * small[1]);
    }
  });

  it('√n nu e niciodată egal cu fracția cea mai apropiată, dacă n nu e pătrat perfect', () => {
    for (let n = 2; n <= 50; n++) {
      const { p, q } = closestFraction(n);
      if (Number.isInteger(Math.sqrt(n))) expect(p * p).toBe(n * q * q);
      else expect(p * p).not.toBe(n * q * q);
    }
  });
});
