import { describe, it, expect } from 'vitest';
import { pt, dist, polygonArea, angleDeg, mid } from '../../core/geometry';
import * as F from './formulas';

describe('formulele dreptunghiului și ale pătratului, din coordonate', () => {
  it('dreptunghi: aria, perimetrul, diagonalele egale', () => {
    for (let L = 1; L < 25; L += 2)
      for (let l = 1; l < 20; l += 3) {
        const [A, B, C, D] = [pt(0, 0), pt(L, 0), pt(L, l), pt(0, l)];
        expect(F.ariaDreptunghi(L, l)).toBeCloseTo(Math.abs(polygonArea([A, B, C, D])), 9);
        expect(F.perimetruDreptunghi(L, l)).toBeCloseTo(2 * (dist(A, B) + dist(B, C)), 9);
        expect(dist(A, C)).toBeCloseTo(dist(B, D), 9);
        expect(F.diagonalaDreptunghi(L, l)).toBeCloseTo(dist(A, C), 9);
      }
  });

  it('pătrat: d² = 2l², aria = d²/2, diagonale perpendiculare și bisectoare', () => {
    for (let l = 1; l < 30; l++) {
      const [A, B, C, D] = [pt(0, 0), pt(l, 0), pt(l, l), pt(0, l)];
      const d = dist(A, C);
      expect(F.diagonalaPatratLaPatrat(l)).toBeCloseTo(d * d, 9);
      expect(F.ariaPatratDinDiagonala(d)).toBeCloseTo(F.ariaPatrat(l), 9);
      expect(F.perimetruPatrat(l)).toBe(4 * l);
      expect(angleDeg(A, mid(A, C), B)).toBeCloseTo(90, 9);
      expect(angleDeg(B, A, C)).toBeCloseTo(45, 9);
      expect(angleDeg(D, A, C)).toBeCloseTo(45, 9);
    }
  });
});
