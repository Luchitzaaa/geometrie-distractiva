// Ecuații și sisteme, pe 500 de seed-uri: soluția verifică ecuația, e unică, iar răspunsurile
// din exerciții sunt egale cu un calcul independent al soluției.
import { describe, it, expect } from 'vitest';
import { makeRng } from '../../core/rng';
import { valueOf } from '../../math/parse';
import { equals, rational } from '../../math/exact';
import { checkExpr } from '../../math/check';
import { linearBoth, system, lin, lin2, fraction } from './generators';
import { solveLinear } from './lessons/ecuatii';
import { holds } from './lessons/sisteme';
import { tilt, weight } from './balance';
import { ecuatii } from './index';

const SEEDS = Array.from({ length: 500 }, (_, i) => 3 + i * 32452843);

describe('generatoarele de ecuații', () => {
  it('ax + b = cx + d: soluția verifică și coeficienții lui x diferă', () => {
    for (const s of SEEDS) {
      const e = linearBoth(makeRng(s));
      expect(e.a).not.toBe(e.c);
      expect(e.a * e.x + e.b).toBe(e.c * e.x + e.d);
      expect(e.x).not.toBe(0);
    }
  });

  it('sistemele: determinant nenul, soluția verifică ambele ecuații', () => {
    for (const shape of ['general', 'substitution', 'reduction'] as const)
      for (const s of SEEDS) {
        const q = system(makeRng(s), shape);
        expect(q.a1 * q.b2 - q.a2 * q.b1).not.toBe(0);
        expect(holds(q, q.x, q.y)).toEqual([true, true]);
        expect(q.x).toBeGreaterThan(0);
        expect(q.y).toBeGreaterThan(0);
        if (shape === 'substitution') expect(q.b1).toBe(1);
        if (shape === 'reduction') expect(q.b1 + q.b2).toBe(0);
      }
  });

  it('exercițiile: răspunsul = calculul independent din câmpul `of`', () => {
    for (const g of ecuatii.lessons.flatMap((l) => [...(l.exercises ?? []), ...(l.quiz ?? [])])) {
      for (const s of SEEDS) {
        const q = g.make(makeRng(s));
        if (q.type !== 'expr') continue;
        expect(equals(valueOf(q.of), valueOf(q.answer)), `${g.id}#${s}: ${q.of} ≠ ${q.answer}`).toBe(true);
        expect(checkExpr(q, `x = ${q.answer}`).status, g.id).toBe('correct');
      }
    }
  });

  it('soluția lui ax + b = 0', () => {
    for (let a = -9; a <= 9; a++)
      for (let b = -20; b <= 20; b++) {
        if (a === 0) continue;
        const x = valueOf(solveLinear(a, b));
        expect(equals(x, rational(-b, a))).toBe(true);
      }
    expect(solveLinear(4, -10)).toBe(fraction(5, 2));
  });

  it('scrierea expresiilor', () => {
    expect(lin(3, -5)).toBe('3x − 5');
    expect(lin(-1, 2)).toBe('−x + 2');
    expect(lin(1, 0)).toBe('x');
    expect(lin(0, -4)).toBe('−4');
    expect(lin2(2, -1)).toBe('2x − y');
  });

  it('balanța: în echilibru doar când membrii sunt egali', () => {
    expect(tilt({ a: 3, b: 2, c: 1, d: 8 }, 3)).toBe(0);
    expect(tilt({ a: 3, b: 1, c: 1, d: 8 }, 3)).toBe(1);
    expect(weight(4, 3, 3)).toBe(weight(2, 9, 3));
  });

  it('problemele ca la EN se potrivesc cu datele', () => {
    const exams = ecuatii.lessons.flatMap((l) => l.practice?.exam ?? []);
    for (const s of SEEDS) {
      for (const g of exams) {
        const c = g.make(makeRng(s)).check;
        if (g.id === 'ec-en-sistem') {
          expect(3 * c.pen + 2 * c.book).toBe(c.t1);
          expect(5 * c.pen + c.book).toBe(c.t2);
        } else expect(c.a * c.x + c.b).toBe(c.c * c.x + c.d);
      }
    }
  });
});
