import { describe, it, expect } from 'vitest';
import { politaMijloc } from './etajera';
import { linieMijlocie } from '../formulas';
import { pt, lerp } from '../../../core/geometry';

describe('etajera din „Unde apare asta”', () => {
  it('polița de la jumătatea înălțimii e linia mijlocie a trapezului format de margini', () => {
    for (let B = 8; B <= 20; B++)
      for (let b = 2; b < B; b++) {
        // marginile etajerei, simetrice: jos de la −B/2 la B/2, sus de la −b/2 la b/2, înălțime 12
        const A = pt(-B / 2, 0);
        const D = pt(-b / 2, 12);
        const Bp = pt(B / 2, 0);
        const C = pt(b / 2, 12);
        const left = lerp(A, D, 0.5);
        const right = lerp(Bp, C, 0.5);
        expect(right.x - left.x).toBeCloseTo(politaMijloc(B, b), 12);
        expect(politaMijloc(B, b)).toBe(linieMijlocie(B, b));
        // cele trei polițe la un loc au de trei ori polița din mijloc
        expect(B + b + politaMijloc(B, b)).toBeCloseTo(3 * politaMijloc(B, b), 12);
        // în decimetri întregi, rezultatul are cel mult o zecimală de decimetru: se scrie exact în metri
        expect(Number.isInteger(politaMijloc(B, b) * 2)).toBe(true);
      }
  });
});
