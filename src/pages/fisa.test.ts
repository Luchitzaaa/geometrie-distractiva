import { describe, it, expect } from 'vitest';
import { buildSheet, paperPool } from './fisa';
import { parseProgressFile } from './progres';
import { trapez } from '../chapters/trapez';
import { parseHash } from '../core/router';
import { makeRng } from '../core/rng';

const text = (s: ReturnType<typeof buildSheet>) => JSON.stringify(s.items.map((i) => i.q.prompt)) + JSON.stringify(s.exam?.p.prompt ?? '');

describe('fișa de lucru', () => {
  it('același seed dă exact aceeași fișă (link trimis elevilor)', () => {
    for (const seed of [1, 42, 4821, 2 ** 31]) {
      expect(text(buildSheet(trapez, 8, seed, true))).toBe(text(buildSheet(trapez, 8, seed, true)));
    }
  });
  it('alt seed dă alte numere', () => {
    expect(text(buildSheet(trapez, 8, 1, true))).not.toBe(text(buildSheet(trapez, 8, 2, true)));
  });
  it('are câte probleme s-au cerut, numerotate, plus problema EN la final', () => {
    const s = buildSheet(trapez, 10, 7, true);
    expect(s.items.map((i) => i.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(s.exam?.n).toBe(11);
    expect(buildSheet(trapez, 4, 7, false).exam).toBeUndefined();
  });
  it('pe hârtie intră doar probleme cu răspuns scris (nu variante)', () => {
    for (const g of paperPool(trapez)) {
      const q = g.make(makeRng(5));
      expect(['numeric', 'multi']).toContain(q.type);
    }
  });
  it('fără repetări cât timp ajung problemele diferite', () => {
    const n = Math.min(paperPool(trapez).length, 10);
    const s = buildSheet(trapez, n, 99, false);
    expect(new Set(s.items.map((i) => i.q.prompt.replace(/\d+/g, '#'))).size).toBeGreaterThanOrEqual(n - 1);
  });
});

describe('linkuri cu seed', () => {
  it('testul și fișa citesc seed-ul din link', () => {
    expect(parseHash('#/trapez/test?seed=4821')).toEqual({ name: 'test', chapter: 'trapez', seed: 4821 });
    expect(parseHash('#/fisa?c=trapez&n=8&seed=77&en=1')).toEqual({ name: 'fisa', chapter: 'trapez', n: 8, seed: 77, en: true });
    expect(parseHash('#/trapez/test?seed=abc')).toEqual({ name: 'test', chapter: 'trapez', seed: undefined });
    expect(parseHash('#/fisa?n=500')).toMatchObject({ name: 'fisa', n: undefined });
  });
});

describe('fișierul de progres', () => {
  it('acceptă un fișier exportat și refuză altceva', () => {
    const ok = parseProgressFile(JSON.stringify({ app: 'caiet-geometrie', v: 1, exported: '2026-11-27', name: 'Ana', progress: { v: 1, lessons: { 'trapez/aria-si-perimetrul': { quiz: 0.75 } }, tests: {} }, mistakes: { v: 1, items: {}, learned: 0 } }));
    expect(typeof ok).toBe('object');
    expect(typeof parseProgressFile('nu e json')).toBe('string');
    expect(typeof parseProgressFile(JSON.stringify({ app: 'altceva', v: 1 }))).toBe('string');
    expect(typeof parseProgressFile(JSON.stringify({ app: 'caiet-geometrie', v: 1 }))).toBe('string');
  });
  it('un fișier cu intrări stricate: refuzat sau curățat, niciodată primit ca atare', () => {
    expect(typeof parseProgressFile(JSON.stringify({ app: 'caiet-geometrie', v: 1, progress: { v: 1, lessons: null } }))).toBe('string');
    const f = parseProgressFile(JSON.stringify({ app: 'caiet-geometrie', v: 1, progress: { v: 1, lessons: { a: null, b: { quiz: 1 } }, tests: { x: 'nu', y: 0.5 } }, mistakes: { v: 1, items: { z: null }, learned: 2 } }));
    expect(typeof f).toBe('object');
    if (typeof f === 'object') {
      expect(Object.keys(f.progress.lessons)).toEqual(['b']);
      expect(f.progress.tests).toEqual({ y: 0.5 });
      expect(f.mistakes.items).toEqual({});
    }
  });
  it('un fișier fără greșeli e acceptat, cu caietul gol', () => {
    const f = parseProgressFile(JSON.stringify({ app: 'caiet-geometrie', v: 1, progress: { v: 1, lessons: {} } }));
    expect(typeof f === 'object' && f.mistakes.items).toEqual({});
  });
});
