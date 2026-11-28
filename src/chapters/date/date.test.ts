// Reperul, distanțele și frecvențele; răspunsurile exercițiilor, verificate independent pe 500 de seed-uri.
import { describe, it, expect } from 'vitest';
import { makeRng } from '../../core/rng';
import { valueOf } from '../../math/parse';
import { equals, toNumber } from '../../math/exact';
import { simplestIssue } from '../../math/check';
import { parse } from '../../math/parse';
import { toSvg, fromSvg, dist2, pair, XMAX, YMAX } from './plane';
import { product, rootText } from './lessons/plan';
import { frequencies } from './lessons/grafice';
import { date } from './index';

const SEEDS = Array.from({ length: 500 }, (_, i) => 9 + i * 49979687);

describe('reperul cartezian', () => {
  it('coordonatele merg dus-întors prin desen', () => {
    for (let x = -XMAX; x <= XMAX; x++) for (let y = -YMAX; y <= YMAX; y++) expect(fromSvg(toSvg(x, y))).toEqual({ x, y });
  });
  it('punctele trase în afară rămân în reper', () => {
    expect(fromSvg({ x: -500, y: 900 })).toEqual({ x: -XMAX, y: -YMAX });
  });
  it('perechea se scrie cu semnul minus tipografic', () => {
    expect(pair(-2, 3)).toBe('(−2; 3)');
  });
  it('radicalul distanței e simplificat și corect', () => {
    for (let dx = 0; dx <= 14; dx++)
      for (let dy = 1; dy <= 10; dy++) {
        const d2 = dist2({ x: 0, y: 0 }, { x: dx, y: dy });
        const r = rootText(d2);
        expect(toNumber(valueOf(r))).toBeCloseTo(Math.hypot(dx, dy), 9);
        expect(simplestIssue(parse(r)), r).toBeNull();
      }
  });
});

describe('produsul cartezian și frecvențele', () => {
  it('numărul de perechi', () => {
    for (let m = 1; m < 8; m++)
      for (let n = 1; n < 8; n++) {
        const p = product(Array.from({ length: m }, (_, i) => i), Array.from({ length: n }, (_, i) => i));
        expect(p.length).toBe(m * n);
        expect(new Set(p.map(String)).size).toBe(m * n);
      }
  });
  it('suma frecvențelor = numărul de date', () => {
    for (const s of SEEDS) {
      const r = makeRng(s);
      const data = Array.from({ length: r.int(1, 30) }, () => r.int(6, 10));
      expect(frequencies(data, [6, 7, 8, 9, 10]).reduce((a, b) => a + b, 0)).toBe(data.length);
    }
  });
});

describe('exercițiile cu distanțe', () => {
  const gens = date.lessons.find((l) => l.id === 'distanta-dintre-puncte')!;
  it('răspunsul = distanța calculată din punctele scrise în enunț', () => {
    for (const g of [...(gens.exercises ?? []), ...(gens.quiz ?? [])]) {
      for (const s of SEEDS) {
        const q = g.make(makeRng(s));
        if (q.type !== 'expr') continue;
        expect(equals(valueOf(q.of), valueOf(q.answer)), `${g.id}#${s}`).toBe(true);
        const pts = [...q.prompt.replace(/−/g, '-').matchAll(/\((-?\d+); (-?\d+)\)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
        const [a, b] = pts.length >= 2 ? pts : [{ x: 0, y: 0 }, pts[0]];
        expect(toNumber(valueOf(q.answer)), `${g.id}#${s}: ${q.prompt}`).toBeCloseTo(Math.sqrt(dist2(a, b)), 9);
      }
    }
  });
  it('problema ca la EN: isoscel și aria', () => {
    for (const s of SEEDS) {
      const { x, y, area } = gens.practice!.exam![0].make(makeRng(s)).check;
      expect(dist2({ x: -x, y: 0 }, { x: 0, y })).toBe(dist2({ x, y: 0 }, { x: 0, y }));
      expect(area).toBe((2 * x * y) / 2);
    }
  });
});
