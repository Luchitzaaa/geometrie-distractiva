// Ecuații și sisteme cu seed: întâi alegem soluția, apoi construim ecuația în jurul ei,
// ca numerele să iasă frumoase și problema să aibă sigur soluție unică.
import type { Rng } from '../../core/rng';
import * as X from '../../math/exact';

/** „3x − 5”, „−x + 2”, „4x”, „7”: scrierea unei expresii a·v + b. */
export function lin(a: number, b: number, v = 'x'): string {
  const head = a === 0 ? '' : `${a === 1 ? '' : a === -1 ? '−' : a < 0 ? `−${-a}` : a}${v}`;
  if (!head) return b < 0 ? `−${-b}` : `${b}`;
  if (b === 0) return head;
  return `${head} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
}

/** „2x + 3y”, „x − y”. */
export function lin2(a: number, b: number): string {
  const y = `${Math.abs(b) === 1 ? '' : Math.abs(b)}y`;
  return `${lin(a, 0)} ${b < 0 ? '−' : '+'} ${y}`;
}

/** Fracția p/q scrisă simplu și redusă („−3/2”, „4”). */
export const fraction = (p: number, q: number): string => X.show(X.rational(p, q));

const nonZero = (rng: Rng, lo: number, hi: number): number => {
  let v = 0;
  while (v === 0) v = rng.int(lo, hi);
  return v;
};

export interface Linear {
  a: number;
  b: number;
  c: number;
  d: number;
  /** Soluția întreagă a ecuației a·x + b = c·x + d. */
  x: number;
}

/** a·x + b = c·x + d, cu a ≠ c și soluție întreagă. */
export function linearBoth(rng: Rng, opts: { positive?: boolean } = {}): Linear {
  const x = opts.positive ? rng.int(1, 12) : nonZero(rng, -9, 9);
  const c = rng.int(1, 5);
  const a = c + rng.int(1, 6);
  const b = rng.int(-15, 15);
  return { a, b, c, d: (a - c) * x + b, x };
}

export interface Sys {
  a1: number;
  b1: number;
  c1: number;
  a2: number;
  b2: number;
  c2: number;
  x: number;
  y: number;
}

/** Sistem cu soluție unică întreagă și pozitivă. */
export function system(rng: Rng, shape: 'general' | 'substitution' | 'reduction' = 'general'): Sys {
  for (;;) {
    const x = rng.int(1, 9);
    const y = rng.int(1, 9);
    let a1 = rng.int(1, 5);
    let b1 = nonZero(rng, -4, 5);
    let a2 = rng.int(1, 5);
    let b2 = nonZero(rng, -4, 5);
    // la substituție, în prima ecuație y are coeficientul 1
    if (shape === 'substitution') b1 = 1;
    // la reducere, y se anulează prin adunare
    if (shape === 'reduction') {
      b1 = rng.int(1, 4);
      b2 = -b1;
    }
    if (a1 * b2 - a2 * b1 === 0) continue;
    return { a1, b1, c1: a1 * x + b1 * y, a2, b2, c2: a2 * x + b2 * y, x, y };
  }
}

/** Sistemul afișat pe două rânduri, cu acolada din caiet. */
export const sysHtml = (s: Sys, mm: (x: string) => string): string =>
  `<span class="system"><span>${mm(`${lin2(s.a1, s.b1)} = ${s.c1}`)}</span><span>${mm(`${lin2(s.a2, s.b2)} = ${s.c2}`)}</span></span>`;
