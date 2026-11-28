// Tabelul trigonometric, desenul cu unghi drept și răspunsurile cu radicali, verificate independent.
import { describe, it, expect } from 'vitest';
import { makeRng } from '../../core/rng';
import { pt, sub, dot, dist } from '../../core/geometry';
import { valueOf } from '../../math/parse';
import { equals, toNumber } from '../../math/exact';
import { checkExpr } from '../../math/check';
import { onArc, foot, cm, surd, rootText, B0, C0 } from './kit';
import { value } from './lessons/trigonometrie';
import { relatiiMetrice } from './index';

const SEEDS = Array.from({ length: 500 }, (_, i) => 13 + i * 15485863);

describe('tabelul trigonometric', () => {
  const real = { sin: Math.sin, cos: Math.cos, tg: Math.tan, ctg: (x: number) => 1 / Math.tan(x) };
  for (const f of ['sin', 'cos', 'tg', 'ctg'] as const)
    for (const a of [30, 45, 60] as const)
      it(`${f} ${a}`, () => {
        const v = value(f, a);
        expect(toNumber(valueOf(v))).toBeCloseTo(real[f]((a * Math.PI) / 180), 10);
        expect(checkExpr({ answer: v, form: 'simplest', mistakes: [] }, v).status).toBe('correct');
      });
});

describe('desenul cu unghi drept', () => {
  it('oriunde tragi A, unghiul rămâne drept și relațiile metrice se păstrează', () => {
    for (const s of SEEDS) {
      const r = makeRng(s);
      const A = onArc(pt(r.int(-100, 500), r.int(-100, 400)));
      expect(Math.abs(dot(sub(B0, A), sub(C0, A))) / (dist(A, B0) * dist(A, C0))).toBeLessThan(1e-9);
      const D = foot(A);
      expect(cm(A, D) ** 2).toBeCloseTo(cm(B0, D) * cm(D, C0), 8);
      expect(cm(A, B0) ** 2).toBeCloseTo(cm(B0, D) * 10, 8);
      expect(A.y).toBeLessThan(B0.y);
    }
  });
});

describe('radicalii scriși de cod', () => {
  it('au valoarea bună', () => {
    for (let c = 1; c <= 60; c++)
      for (const r of [1, 2, 3])
        for (const d of [1, 2, 3, 4]) expect(toNumber(valueOf(surd(c, r, d)))).toBeCloseTo((c * Math.sqrt(r)) / d, 9);
    for (let n = 2; n < 300; n++) expect(toNumber(valueOf(rootText(n)))).toBeCloseTo(Math.sqrt(n), 9);
  });
  it('fiecare răspuns cu radical e egal cu expresia lui și nicio greșeală nu coincide cu el', () => {
    for (const l of relatiiMetrice.lessons)
      for (const g of [...(l.exercises ?? []), ...(l.quiz ?? [])])
        for (const s of SEEDS) {
          const q = g.make(makeRng(s));
          if (q.type !== 'expr') continue;
          expect(equals(valueOf(q.of), valueOf(q.answer)), `${g.id}#${s}: ${q.of} ≠ ${q.answer}`).toBe(true);
          for (const m of q.mistakes) expect(equals(valueOf(m.expr), valueOf(q.answer)), `${g.id}#${s}: ${m.expr}`).toBe(false);
        }
  });
});

describe('problema ca la EN', () => {
  it('datele sunt consistente', () => {
    const gen = relatiiMetrice.lessons.find((l) => l.id === 'pitagora-si-reciproca')!.practice!.exam![0];
    for (const s of SEEDS) {
      const c = gen.make(makeRng(s)).check;
      expect(c.ab ** 2 + c.ac ** 2).toBe(c.bc ** 2);
      expect(c.ad * c.bc).toBe(c.ab * c.ac);
      expect(c.bd * c.bc).toBe(c.ab ** 2);
    }
  });
});
