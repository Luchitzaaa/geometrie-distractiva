import { describe, it, expect } from 'vitest';
import { pt, dist, angleDeg, mid } from '../../core/geometry';
import * as F from './formulas';
import { onCircle, arcWithout, minorArc } from '../common';
import { sectorTarget } from './lessons/lungime-arie';

const O = pt(0, 0);

describe('formulele cercului, din coordonate', () => {
  it('unghiul la centru = arcul mic; arcul mare = restul', () => {
    for (let a = 0; a < 360; a += 20)
      for (let b = a + 10; b < a + 180; b += 30) {
        const A = onCircle(O, 5, a);
        const B = onCircle(O, 5, b);
        expect(minorArc(O, A, B)).toBeCloseTo(F.arcDinUnghiLaCentru(angleDeg(A, O, B)), 8);
        expect(F.arcMare(minorArc(O, A, B))).toBeCloseTo(360 - (b - a), 8);
      }
  });

  it('unghiul înscris = arcul cuprins : 2, pentru vârful oriunde pe celălalt arc', () => {
    for (let a = 0; a < 360; a += 30)
      for (let span = 20; span < 350; span += 40)
        for (let k = 1; k < 6; k++) {
          const A = onCircle(O, 1, a);
          const B = onCircle(O, 1, a + span);
          // P pe arcul care NU e cuprins între A și B în sensul trigonometric
          const P = onCircle(O, 1, a + span + ((360 - span) * k) / 6);
          expect(angleDeg(A, P, B)).toBeCloseTo(F.unghiInscris(arcWithout(O, A, B, P)), 7);
        }
  });

  it('coarde: perpendiculara din centru cade în mijloc, d² + (l : 2)² = r²', () => {
    for (let a = 0; a < 360; a += 25)
      for (let span = 10; span < 180; span += 20) {
        const r = 7;
        const A = onCircle(O, r, a);
        const B = onCircle(O, r, a + span);
        const M = mid(A, B);
        const l = dist(A, B);
        expect(dist(O, M)).toBeCloseTo(F.distantaCoarda(r, l), 9);
        expect(F.coardaDinDistanta(r, dist(O, M))).toBeCloseTo(l, 8);
      }
  });

  it('lungimea și aria, ca numere din fața lui π', () => {
    expect(F.lungimeCercPi(5)).toBe(10);
    expect(F.ariaCercPi(5)).toBe(25);
  });

  it('animația ariei: feliile vecine din rând se ating de-a lungul laturilor', () => {
    for (const n of [8, 12, 16, 20]) {
      const r = 80;
      const half = 180 / n;
      const w = 2 * r * Math.sin((half * Math.PI) / 180);
      const row = { x0: 100, yT: 110 };
      for (let i = 0; i + 1 < n; i++) {
        const a = sectorTarget(i, n, r, row).apex;
        const b = sectorTarget(i + 1, n, r, row).apex;
        expect(Math.abs(b.x - a.x)).toBeCloseTo(w / 2, 9);
        expect(Math.abs(b.y - a.y)).toBeCloseTo(r * Math.cos((half * Math.PI) / 180), 9);
      }
    }
  });
});

import { regularPolygon } from './lessons/poligoane';
import { tangentPoints } from './lessons/tangenta';

describe('tangente și poligoane regulate, din coordonate', () => {
  it('tangentele dintr-un punct exterior: perpendiculare pe rază și egale', () => {
    for (const d of [6, 9, 13, 20]) {
      const r = 5;
      const P = pt(d, 0);
      const { A, B } = tangentPoints(O, r, d);
      expect(dist(O, A)).toBeCloseTo(r, 9);
      expect(angleDeg(O, A, P)).toBeCloseTo(90, 8);
      expect(dist(P, A)).toBeCloseTo(dist(P, B), 9);
      expect(dist(P, A)).toBeCloseTo(Math.sqrt(d * d - r * r), 9);
      expect(angleDeg(A, O, B)).toBeCloseTo(180 - angleDeg(A, P, B), 8);
    }
  });

  it('poligoane regulate: unghiul la centru, unghiul poligonului, latura (l₆ = R, l₄ = R√2, l₃ = R√3)', () => {
    for (const n of [3, 4, 5, 6, 8, 9, 10, 12]) {
      const V = regularPolygon(O, 1, n);
      expect(angleDeg(V[0], O, V[1])).toBeCloseTo(F.unghiCentralPoligon(n), 8);
      expect(angleDeg(V[n - 1], V[0], V[1])).toBeCloseTo(F.unghiInteriorPoligon(n), 8);
      expect(dist(V[0], V[1])).toBeCloseTo(F.laturaPoligon(n, 1), 9);
    }
    expect(F.laturaPoligon(6, 7)).toBeCloseTo(7, 12);
    expect(F.laturaPoligon(4, 7)).toBeCloseTo(7 * Math.SQRT2, 12);
    expect(F.laturaPoligon(3, 7)).toBeCloseTo(7 * Math.sqrt(3), 12);
  });
});
