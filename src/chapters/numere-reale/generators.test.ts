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
import { lowerRoot } from './lessons/irationale';
import { rationalized, weightedMean } from './lessons/rat-medii-ecuatie';
import { simplestIssue } from '../../math/check';
import { parse } from '../../math/parse';
import type { ExprQuestion, Question } from '../../core/types';

const SEEDS = Array.from({ length: 500 }, (_, i) => 17 + i * 99991);
const gens = numereReale.lessons.flatMap((l) => [...(l.exercises ?? []), ...(l.quiz ?? [])]);

function checkOne(q: ExprQuestion, where: string) {
  // la ecuații, `of` este soluția pozitivă din răspunsul cu ±
  expect(equals(valueOf(q.of), valueOf(q.answer.replace(/^±/, ''))), `${where}: ${q.of} ≠ ${q.answer}`).toBe(true);
  expect(checkExpr(q, q.answer).status, `${where}: răspunsul ${q.answer} nu e acceptat`).toBe('correct');
  for (const m of q.mistakes) {
    const v = checkExpr(q, m.expr);
    if (!q.answer.startsWith('±') && !m.expr.startsWith('±') && equals(valueOf(m.expr), valueOf(q.answer))) continue;
    expect(v.status, `${where}: greșeala ${m.expr}`).toBe('wrong');
  }
  // enunțul scris neprelucrat nu se acceptă drept răspuns final
  // la scoatere și introducere, enunțul copiat nu e un răspuns terminat
  if (where.startsWith('rad-') && q.form !== 'any') expect(checkExpr(q, q.of).status, `${where}: ${q.of} trece drept gata`).toBe('form');
}

describe('generatoarele capitolului Numere reale', () => {
  for (const g of gens) {
    it(g.id, () => {
      for (const s of SEEDS) {
        const q: Question = g.make(makeRng(s));
        if (q.type === 'expr') checkOne(q, `${g.id}#${s}`);
        else if (q.type === 'choice') expect(q.options.filter((o) => o.correct).length).toBe(1);
        else if (q.type === 'numeric') expect(q.answer > 0 && Math.abs(q.answer * 100 - Math.round(q.answer * 100)) < 1e-7, `${g.id}#${s}: ${q.answer}`).toBe(true);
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

describe('calculele lecțiilor noi', () => {
  it('aproximarea prin lipsă: k² ≤ n < (k + pas)²', () => {
    for (let n = 1; n <= 300; n++)
      for (let d = 0; d <= 3; d++) {
        const k = Math.round(lowerRoot(n, d) * 10 ** d);
        expect(k * k).toBeLessThanOrEqual(n * 100 ** d);
        expect((k + 1) * (k + 1)).toBeGreaterThan(n * 100 ** d);
      }
  });
  it('raționalizarea păstrează valoarea și scoate radicalul de la numitor', () => {
    for (let a = 1; a <= 20; a++)
      for (let c = 1; c <= 5; c++)
        for (const b of SQUAREFREE) {
          const r = rationalized(a, c, b);
          expect(equals(valueOf(r), valueOf(`${a}/(${c}√${b})`))).toBe(true);
          expect(simplestIssue(parse(r)), r).toBeNull();
        }
  });
  it('media ponderată și media geometrică ≤ media aritmetică', () => {
    expect(weightedMean([8, 6, 9], [1, 2, 1])).toBe(7.25);
    for (let a = 1; a < 40; a++) for (let b = 1; b < 40; b++) expect(Math.sqrt(a * b)).toBeLessThanOrEqual((a + b) / 2 + 1e-12);
  });
  it('soluțiile ecuației: ordine liberă, ambele cerute', () => {
    const q = { answer: '±2√3', form: 'simplest' as const, mistakes: [] };
    for (const ok of ['±2√3', '2√3; -2√3', '-2√3 ; 2√3', 'x = ±2√3']) expect(checkExpr(q, ok).status, ok).toBe('correct');
    expect(checkExpr(q, '2√3')).toMatchObject({ status: 'wrong' });
    expect(checkExpr(q, '±√12').status).toBe('form');
    expect(checkExpr(q, '±3').status).toBe('wrong');
  });
});
