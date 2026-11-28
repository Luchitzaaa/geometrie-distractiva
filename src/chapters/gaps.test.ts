// Problemele ca la Evaluarea Națională adăugate în capitolele noi: numerele verificate independent, pe 500 de seed-uri.
import { describe, it, expect } from 'vitest';
import { makeRng } from '../core/rng';
import { findChapter } from './registry';

const SEEDS = Array.from({ length: 500 }, (_, i) => 17 + i * 6700417);
const gen = (c: string, l: string, id: string) => findChapter(c)!.lessons.find((x) => x.id === l)!.practice!.exam!.find((g) => g.id === id)!;

describe('probleme ca la EN', () => {
  it('notele: totalul, elevii cu 9 și 10 și procentul', () => {
    for (const s of SEEDS) {
      const c = gen('date', 'poligonul-frecventelor', 'date-en-note').make(makeRng(s)).check;
      expect(c.a + c.b + c.c + c.d + c.e).toBe(c.total);
      expect(c.d + c.e).toBe(c.high);
      expect(c.percent).toBeCloseTo((c.high / c.total) * 100, 10);
      expect(Math.min(c.a, c.b, c.c, c.d, c.e)).toBeGreaterThan(0);
    }
  });
  it('asemănare LUL: punctele sunt pe laturi, MN iese din teorema cosinusului, triunghiul există', () => {
    for (const s of SEEDS) {
      const c = gen('asemanare', 'criterii-de-asemanare', 'asemanare-en-lul').make(makeRng(s)).check;
      expect(c.am).toBeLessThan(c.ab);
      expect(c.an).toBeLessThan(c.ac);
      const [x, y, z] = [c.ab, c.ac, c.bc].sort((a, b) => a - b);
      expect(x + y, JSON.stringify(c)).toBeGreaterThan(z);
      const cosA = (c.ab ** 2 + c.ac ** 2 - c.bc ** 2) / (2 * c.ab * c.ac);
      expect(Math.sqrt(c.am ** 2 + c.an ** 2 - 2 * c.am * c.an * cosA)).toBeCloseTo(c.mn, 8);
    }
  });
  it('trapez cu unghi de 45°', () => {
    for (const s of SEEDS) {
      const c = gen('relatii-metrice', 'rezolvarea-triunghiului', 'metrice-en-trapez').make(makeRng(s)).check;
      expect((c.big - c.small) / 2).toBe(c.h);
      expect(((c.big + c.small) * c.h) / 2).toBe(c.area);
    }
  });
});
