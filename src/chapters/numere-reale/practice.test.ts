// Răspunsurile problemelor ca la Evaluarea Națională, recalculate independent din datele lor, pe 500 de seed-uri.
import { describe, it, expect } from 'vitest';
import { makeRng } from '../../core/rng';
import { numereReale } from './index';

const SEEDS = Array.from({ length: 500 }, (_, i) => 5 + i * 15485863);
const exam = (id: string) => numereReale.lessons.flatMap((l) => l.practice?.exam ?? []).find((g) => g.id === id)!;
const each = (id: string, fn: (check: Record<string, number>, text: string) => void) => {
  for (const s of SEEDS) {
    const e = exam(id).make(makeRng(s));
    fn(e.check, JSON.stringify(e));
  }
};

describe('ca la EN, capitolul Numere reale', () => {
  it('fiecare lecție nouă are „găsește greșeala”', () => {
    for (const l of numereReale.lessons) expect(l.practice?.findError?.length, l.id).toBeGreaterThan(0);
  });

  it('compararea: ordinea scrisă în barem e cea adevărată', () => {
    each('cmp-en', ({ a, x, y, z2 }, text) => {
      const [vx, vy, vz] = [Math.sqrt(x), Math.sqrt(y), (a + 1) * Math.SQRT2];
      expect(Math.sqrt(x)).toBeCloseTo(a * Math.SQRT2, 9);
      expect(z2).toBe(2 * (a + 1) ** 2);
      const order = vy < vz ? ['x', 'y', 'z'] : ['x', 'z', 'y'];
      const vals = { x: vx, y: vy, z: vz } as Record<string, number>;
      expect(vals[order[0]]).toBeLessThan(vals[order[1]]);
      expect(vals[order[1]]).toBeLessThan(vals[order[2]]);
      // literele care stau înaintea unui „<” în formula din barem
      const shown = [...text.matchAll(/<mi>([xyz])<\/mi>(?:<\/mrow>)*<mo>&lt;<\/mo>/g)].map((m) => m[1]);
      expect(shown.join('')).toBe(order.slice(0, 2).join(''));
    });
  });

  it('operații: a = √b și rezultatul de la b)', () => {
    each('op-en', ({ b, p, q, rezultat }) => {
      const a = Math.sqrt(p * p * b) + Math.sqrt(q * q * b) - (p + q - 1) * Math.sqrt(b);
      expect(a).toBeCloseTo(Math.sqrt(b), 9);
      expect(a * a + a * p * Math.sqrt(b)).toBeCloseTo(rezultat, 8);
    });
  });

  it('medii: media geometrică și diferența', () => {
    each('med-en', ({ a, b, mg, ma }) => {
      expect(Math.sqrt(a * b)).toBeCloseTo(mg, 9);
      expect((a + b) / 2).toBe(ma);
      expect(ma).toBeGreaterThanOrEqual(mg);
    });
  });

  it('ecuația: soluțiile și produsul lor', () => {
    each('ec-en', ({ k, b, n }) => {
      const x = k * Math.sqrt(b);
      expect(x * x).toBeCloseTo(n, 9);
      expect(x * -x).toBeCloseTo(-n, 9);
    });
  });
});
