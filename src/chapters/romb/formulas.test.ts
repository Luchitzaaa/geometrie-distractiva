import { describe, it, expect } from 'vitest';
import { dist, polygonArea, angleDeg, rotate, pt, mid } from '../../core/geometry';
import * as F from './formulas';
import { rhomb } from './kit';

describe('formulele rombului, din coordonate', () => {
  it('latura, aria din diagonale, diagonale perpendiculare și bisectoare', () => {
    for (let p = 1; p < 30; p += 2)
      for (let q = 1; q < 30; q += 3) {
        const { A, B, C, D, O } = rhomb(p, q, pt(0, 0));
        expect(dist(A, B)).toBeCloseTo(dist(B, C), 9);
        expect(dist(A, B)).toBeCloseTo(F.laturaRomb(2 * p, 2 * q), 9);
        expect(F.ariaRomb(2 * p, 2 * q)).toBeCloseTo(Math.abs(polygonArea([A, B, C, D])), 9);
        expect(angleDeg(A, O, B)).toBeCloseTo(90, 9);
        const a = angleDeg(B, A, D);
        expect(angleDeg(B, A, O)).toBeCloseTo(F.unghiDiagLatura(a), 9);
        expect(angleDeg(A, B, O)).toBeCloseTo(F.unghiABO(a), 9);
        // aria = latura · înălțimea (distanța de la D la AB)
        const h = (2 * Math.abs(polygonArea([A, B, D]))) / dist(A, B);
        expect(F.ariaRombLh(dist(A, B), h)).toBeCloseTo(F.ariaRomb(2 * p, 2 * q), 8);
      }
  });

  it('animația ariei: triunghiurile din colțuri, rotite în jurul mijloacelor laturilor, cad în romb', () => {
    const { A, B, C, D, O } = rhomb(140, 85);
    const TL = pt(A.x, D.y);
    const r = rotate(TL, mid(A, D), 180);
    expect(r.x).toBeCloseTo(O.x, 9);
    expect(r.y).toBeCloseTo(O.y, 9);
    const BR = pt(C.x, B.y);
    const r2 = rotate(BR, mid(B, C), 180);
    expect(r2.x).toBeCloseTo(O.x, 9);
    expect(r2.y).toBeCloseTo(O.y, 9);
  });
});
