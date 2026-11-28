// Thales, asemănare și centrul de greutate: constrângerile desenelor și numerele problemelor.
import { describe, it, expect } from 'vitest';
import { makeRng } from '../../core/rng';
import { pt, mid, dist, cross, sub } from '../../core/geometry';
import { centroid } from '../paralelogram/lessons/centrul-de-greutate';
import { dragCut, cutStart, paramOf, ratioText } from './kit';
import { asemanare } from './index';

const SEEDS = Array.from({ length: 500 }, (_, i) => 11 + i * 32452843);

describe('centrul de greutate', () => {
  it('e pe toate medianele, la două treimi de vârf', () => {
    for (const s of SEEDS) {
      const r = makeRng(s);
      const [a, b, c] = [0, 1, 2].map(() => pt(r.int(0, 400), r.int(0, 280)));
      const G = centroid(a, b, c);
      for (const [v, x, y] of [[a, b, c], [b, c, a], [c, a, b]]) {
        const m = mid(x, y);
        expect(Math.abs(cross(sub(G, v), sub(m, v)))).toBeLessThan(1e-6);
        expect(dist(v, G)).toBeCloseTo(2 * dist(G, m), 6);
      }
    }
  });
});

describe('desenele cu paralela MN', () => {
  it('cu N legat de M, oricum ai trage, MN rămâne paralelă cu BC', () => {
    const drag = dragCut(true);
    let p = cutStart(0.4);
    for (const s of SEEDS) {
      const r = makeRng(s);
      p = drag(p, r.pick(['A', 'B', 'C', 'M']), pt(r.int(0, 400), r.int(0, 280)));
      expect(paramOf(p.A, p.B, p.M)).toBeCloseTo(paramOf(p.A, p.C, p.N), 6);
      expect(Math.abs(cross(sub(p.N, p.M), sub(p.C, p.B)))).toBeLessThan(1e-4);
    }
  });
  it('cu puncte separate, egalitatea rapoartelor se poate atinge', () => {
    const drag = dragCut(false);
    let p = cutStart(0.4, 0.6);
    p = drag(p, 'N', p.M);
    p = drag(p, 'N', { x: p.A.x + (p.C.x - p.A.x) * 0.41, y: p.A.y + (p.C.y - p.A.y) * 0.41 });
    expect(paramOf(p.A, p.C, p.N)).toBeCloseTo(paramOf(p.A, p.B, p.M), 6);
  });
  it('raportul se scrie simplificat', () => {
    expect(ratioText(6, 9)).toBe('2/3');
    expect(ratioText(8, 4)).toBe('2');
  });
});

describe('problema ca la EN', () => {
  it('rapoartele sunt egale și MN respectă asemănarea', () => {
    const gen = asemanare.lessons.find((l) => l.id === 'teorema-fundamentala')!.practice!.exam![0];
    for (const s of SEEDS) {
      const c = gen.make(makeRng(s)).check;
      expect(c.am * c.nc).toBe(c.mb * c.an);
      expect(c.mn * (c.am + c.mb)).toBe(c.bc * c.am);
      // triunghiul ABC există pentru laturile date
      const [x, y, z] = [c.am + c.mb, c.an + c.nc, c.bc].sort((a, b) => a - b);
      expect(x + y, JSON.stringify(c)).toBeGreaterThan(z);
    }
  });
});
