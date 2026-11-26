// Fiecare formulă e verificată pe trapeze construite din coordonate: măsurăm direct pe figură
// (distanțe, mijloace, unghiuri, aria prin formula lui Gauss) și comparăm cu formula.
import { describe, it, expect } from 'vitest';
import { pt, dist, mid, angleDeg, polygonArea, projectOnLine, isParallel, rotate, type Pt } from '../../core/geometry';
import { makeRng } from '../../core/rng';
import * as F from './formulas';
import { measure, dragVertex, defaultState, type TrapState, type V } from './model';

type Q = { A: Pt; B: Pt; C: Pt; D: Pt };

/** Trapez oarecare aleator, cu AB ∥ CD și AB > CD, eventual rotit (ca să nu depindem de baze orizontale). */
function randomTrap(seed: number, kind: 'oarecare' | 'isoscel' | 'dreptunghic' = 'oarecare'): Q & { Bv: number; bv: number; hv: number } {
  const r = makeRng(seed);
  const B = 2 + r.next() * 20;
  const b = 0.5 + r.next() * (B - 1);
  const h = 0.5 + r.next() * 15;
  const off = kind === 'isoscel' ? (B - b) / 2 : kind === 'dreptunghic' ? 0 : -5 + r.next() * (B + 10 - b);
  const rot = r.next() * 360;
  const O = pt(r.next() * 10, r.next() * 10);
  const R = (p: Pt) => rotate(p, O, rot);
  return {
    A: R(pt(0, 0)),
    B: R(pt(B, 0)),
    C: R(pt(off + b, h)),
    D: R(pt(off, h)),
    Bv: B,
    bv: b,
    hv: h,
  };
}

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 13);
const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 9);

describe('orice trapez', () => {
  it('bazele construite sunt paralele (testul își verifică singur datele)', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s);
      expect(isParallel(t.A, t.B, t.D, t.C)).toBe(true);
    }
  });

  it('linia mijlocie: MN = (B + b) / 2 și MN ∥ AB', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s);
      const M = mid(t.A, t.D);
      const N = mid(t.B, t.C);
      close(dist(M, N), F.linieMijlocie(t.Bv, t.bv));
      expect(isParallel(M, N, t.A, t.B, 1e-9)).toBe(true);
    }
  });

  it('segmentul dintre mijloacele diagonalelor: (B − b) / 2, și stă pe linia mijlocie', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s);
      const P = mid(t.B, t.D);
      const Q = mid(t.A, t.C);
      close(dist(P, Q), F.segmentDiagonale(t.Bv, t.bv));
      const M = mid(t.A, t.D);
      const N = mid(t.B, t.C);
      close(dist(P, projectOnLine(P, M, N)), 0);
      close(dist(Q, projectOnLine(Q, M, N)), 0);
    }
  });

  it('aria: (B + b) · h / 2 = Lm · h = aria măsurată', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s);
      const real = polygonArea([t.A, t.B, t.C, t.D]);
      close(F.aria(t.Bv, t.bv, t.hv), real);
      close(F.ariaDinLm(F.linieMijlocie(t.Bv, t.bv), t.hv), real);
    }
  });

  it('unghiurile alăturate unei laturi neparalele sunt suplementare', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s);
      const A = angleDeg(t.D, t.A, t.B);
      const D = angleDeg(t.C, t.D, t.A);
      const B = angleDeg(t.A, t.B, t.C);
      const C = angleDeg(t.B, t.C, t.D);
      close(A + D, 180);
      close(B + C, 180);
      close(F.unghiSuplementar(A), D);
    }
  });

  it('perimetrul e suma laturilor', () => {
    expect(F.perimetru(3, 4, 5, 6)).toBe(18);
    expect(F.perimetru()).toBe(0);
  });

  it('formulele inverse dau înapoi datele', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s);
      const Lm = F.linieMijlocie(t.Bv, t.bv);
      const Ls = F.segmentDiagonale(t.Bv, t.bv);
      close(F.bazaDinLm(Lm, t.Bv), t.bv);
      close(F.bazaDinLm(Lm, t.bv), t.Bv);
      const back = F.bazeDinLmLs(Lm, Ls);
      close(back.B, t.Bv);
      close(back.b, t.bv);
      close(F.inaltimeDinArie(F.aria(t.Bv, t.bv, t.hv), t.Bv, t.bv), t.hv);
    }
  });
});

describe('trapez isoscel', () => {
  it('unghiurile de la aceeași bază sunt egale (∢A = ∢B, ∢C = ∢D)', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s, 'isoscel');
      close(angleDeg(t.D, t.A, t.B), angleDeg(t.A, t.B, t.C));
      close(angleDeg(t.B, t.C, t.D), angleDeg(t.C, t.D, t.A));
    }
  });

  it('diagonalele sunt congruente', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s, 'isoscel');
      close(dist(t.A, t.C), dist(t.B, t.D));
    }
  });

  it('proiecția laturii neparalele pe baza mare = (B − b) / 2', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s, 'isoscel');
      const E = projectOnLine(t.D, t.A, t.B);
      const Fp = projectOnLine(t.C, t.A, t.B);
      close(dist(t.A, E), F.proiectieIsoscel(t.Bv, t.bv));
      close(dist(t.B, Fp), F.proiectieIsoscel(t.Bv, t.bv));
    }
  });

  it('laturile neparalele sunt egale (definiția) și înălțimea se află cu Pitagora', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s, 'isoscel');
      close(dist(t.A, t.D), dist(t.B, t.C));
      close(F.inaltimeIsoscel(dist(t.A, t.D), t.Bv, t.bv), t.hv);
    }
  });

  it('la un trapez oarecare, proprietățile isoscelului NU sunt adevărate în general', () => {
    // Un contra-exemplu concret, ca să nu ajungem să le aplicăm peste tot.
    const A = pt(0, 0), B = pt(10, 0), C = pt(7, 4), D = pt(1, 4);
    expect(Math.abs(angleDeg(D, A, B) - angleDeg(A, B, C))).toBeGreaterThan(1);
    expect(Math.abs(dist(A, C) - dist(B, D))).toBeGreaterThan(0.1);
  });
});

describe('trapez dreptunghic', () => {
  it('∢A = ∢D = 90°, AD = h și BC² = h² + (B − b)²', () => {
    for (const s of SEEDS) {
      const t = randomTrap(s, 'dreptunghic');
      close(angleDeg(t.D, t.A, t.B), 90);
      close(angleDeg(t.C, t.D, t.A), 90);
      close(dist(t.A, t.D), t.hv);
      close(F.lateraDreptunghic(t.Bv, t.bv, t.hv), dist(t.B, t.C));
    }
  });
});

describe('modelul tragabil', () => {
  const bounds = { minX: 20, maxX: 380, minY: 30, maxY: 250 };
  const kinds = ['oarecare', 'isoscel', 'dreptunghic'] as const;

  it('oricum ai trage, figura rămâne trapez de tipul ales, cu B > b > 0 și h > 0', () => {
    const r = makeRng(42);
    for (const kind of kinds) {
      let s: TrapState = defaultState(kind);
      for (let i = 0; i < 3000; i++) {
        const v: V = r.pick(['A', 'B', 'C', 'D'] as const);
        s = dragVertex(s, v, pt(r.int(-50, 450), r.int(-50, 330)), bounds);
        const m = measure(s);
        expect(m.B).toBeGreaterThan(m.b);
        expect(m.b).toBeGreaterThan(0);
        expect(m.h).toBeGreaterThan(0);
        expect(isParallel(m.v.A, m.v.B, m.v.D, m.v.C)).toBe(true);
        if (kind === 'isoscel') close(m.AD, m.BC);
        if (kind === 'dreptunghic') close(m.angA, 90);
        // Formula liniei mijlocii se potrivește cu măsurătoarea, la fiecare poziție.
        close(m.Lm, F.linieMijlocie(m.B, m.b));
        close(m.area, F.aria(m.B, m.b, m.h));
        for (const p of [m.v.A, m.v.B, m.v.C, m.v.D]) {
          expect(p.x).toBeGreaterThanOrEqual(bounds.minX);
          expect(p.x).toBeLessThanOrEqual(bounds.maxX);
        }
      }
    }
  });

  it('punctele se prind de pătrățele, deci bazele și înălțimea sunt multipli de 0,5 cm', () => {
    const r = makeRng(7);
    let s = defaultState('oarecare');
    for (let i = 0; i < 500; i++) {
      s = dragVertex(s, r.pick(['A', 'B', 'C', 'D'] as const), pt(r.next() * 400, r.next() * 280), bounds);
      const m = measure(s);
      for (const v of [m.B, m.b, m.h]) expect(Math.abs(v * 2 - Math.round(v * 2))).toBeLessThan(1e-9);
    }
  });
});
