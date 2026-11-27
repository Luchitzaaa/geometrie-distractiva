import { describe, it, expect } from 'vitest';
import { pt, dist, angleDeg, polygonArea, mid, lineIntersection } from '../../core/geometry';
import { makeRng } from '../../core/rng';
import * as F from './formulas';
import { parFromAngle, PAR } from './kit';

const r = makeRng(5);
const randPar = () => {
  const A = pt(r.int(0, 50), r.int(0, 50));
  const B = pt(A.x + r.int(5, 80), A.y + r.int(-10, 10));
  const D = pt(A.x + r.int(-30, 40), A.y + r.int(10, 60));
  return { A, B, D, C: pt(B.x + D.x - A.x, B.y + D.y - A.y) };
};

describe('formulele paralelogramului, verificate pe figuri din coordonate', () => {
  it('laturile opuse egale, unghiurile opuse egale, alăturate suplementare', () => {
    for (let i = 0; i < 300; i++) {
      const { A, B, C, D } = randPar();
      expect(dist(A, B)).toBeCloseTo(dist(D, C), 9);
      expect(dist(A, D)).toBeCloseTo(dist(B, C), 9);
      const a = angleDeg(B, A, D);
      expect(angleDeg(B, C, D)).toBeCloseTo(a, 8);
      expect(angleDeg(A, B, C)).toBeCloseTo(F.unghiAlaturat(a), 8);
      expect(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A)).toBeCloseTo(F.perimetruPar(dist(A, B), dist(A, D)), 9);
    }
  });

  it('diagonalele se înjumătățesc', () => {
    for (let i = 0; i < 300; i++) {
      const { A, B, C, D } = randPar();
      const O = lineIntersection(A, C, B, D)!;
      expect(dist(A, O)).toBeCloseTo(F.jumatateDiagonala(dist(A, C)), 8);
      expect(dist(B, O)).toBeCloseTo(F.jumatateDiagonala(dist(B, D)), 8);
    }
  });

  it('linia mijlocie în triunghi', () => {
    for (let i = 0; i < 300; i++) {
      const A = pt(r.int(0, 99), r.int(0, 99));
      const B = pt(r.int(0, 99), r.int(0, 99));
      const C = pt(r.int(0, 99), r.int(0, 99));
      const M = mid(A, B);
      const N = mid(A, C);
      expect(dist(M, N)).toBeCloseTo(F.linieMijlocieTri(dist(B, C)), 9);
      // paralelă: produsul vectorial e zero
      expect((N.x - M.x) * (C.y - B.y) - (N.y - M.y) * (C.x - B.x)).toBeCloseTo(0, 9);
    }
  });

  it('aria = baza · înălțimea, cu oricare latură ca bază', () => {
    for (let i = 0; i < 300; i++) {
      const ab = r.int(2, 30);
      const ad = r.int(2, 30);
      const deg = r.int(10, 170);
      const p = parFromAngle(ab, ad, deg);
      const area = Math.abs(polygonArea([p.A, p.B, p.C, p.D]));
      const h1 = p.D.y;
      expect(F.ariaPar(ab, h1)).toBeCloseTo(area, 8);
      const h2 = area / ad;
      expect(F.aDouaInaltime(ab, h1, ad)).toBeCloseTo(h2, 8);
      expect(angleDeg(p.B, p.A, p.D)).toBeCloseTo(deg, 8);
    }
  });

  it('paralelogramele din demonstrații au piciorul înălțimii pe bază (pentru tăiere)', () => {
    for (const [A, B, D] of PAR) {
      expect(D.x).toBeGreaterThan(A.x);
      expect(D.x).toBeLessThan(B.x);
      expect(B.x + D.x - A.x).toBeLessThanOrEqual(395);
    }
  });
});
