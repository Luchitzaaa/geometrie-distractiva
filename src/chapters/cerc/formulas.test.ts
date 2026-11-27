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
