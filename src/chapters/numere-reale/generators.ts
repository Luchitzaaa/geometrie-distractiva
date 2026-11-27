// Probleme cu radicali, cu seed. Toate numerele ies „frumoase”: radicand fără pătrate rămas sub radical.
import type { Rng } from '../../core/rng';
import { splitSquare } from '../../math/exact';
import { mm } from '../../math/mathml';

/** Numere fără factori pătrați, potrivite să rămână sub radical. */
export const SQUAREFREE = [2, 3, 5, 6, 7, 10, 11, 13, 15];

/** Scrierea lui a√b în forma citită de parser (coeficientul 1 nu se scrie). */
export const root = (a: number, b: number): string => `${a === 1 ? '' : a}√${b}`;

export interface Pick2 {
  a: number;
  b: number;
  n: number;
}

/** a ≥ 2, b fără pătrate, n = a²·b. */
export function pickRoot(rng: Rng, maxA = 9, maxN = 800): Pick2 {
  for (;;) {
    const a = rng.int(2, maxA);
    const b = rng.pick(SQUAREFREE);
    if (a * a * b <= maxN) return { a, b, n: a * a * b };
  }
}

/** Cel mai mare pătrat perfect care îl divide pe n. */
export const bigSquare = (n: number): number => splitSquare(n).k ** 2;

/** O greșeală se păstrează doar dacă are altă valoare decât răspunsul (comparată ca pătrat, cu semnul). */
export const mistake = (expr: string, msg: string) => ({ expr, msg });

/** Rezolvarea standard: n = a² · b → √n = a√b. */
export const extractSteps = (a: number, b: number): string =>
  `<p>${mm(`√${a * a * b} = √(${a}²·${b}) = √(${a}²)·√${b} = ${root(a, b)}`)}</p>`;
