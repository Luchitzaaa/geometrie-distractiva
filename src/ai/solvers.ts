// Solvere pe tip de exercițiu: din parametri calculează răspunsul. AI-ul nu decide niciodată ce e corect.
// Un tip de exercițiu fără solver aici nu primește „Problemă nouă”: rămâne generatorul cu seed.

export interface Solver {
  /** Câți parametri numerici are enunțul, în ordinea în care apar. */
  n: number;
  /** Intervalele, spuse AI-ului în cuvinte. */
  ranges: string;
  unit: string;
  /** Răspunsul, sau null dacă parametrii nu dau o problemă bună (de ex. rezultat neîntreg). */
  solve(p: number[]): number | null;
}

const int = (x: number) => Number.isInteger(x);
const inRange = (x: number, a: number, b: number) => int(x) && x >= a && x <= b;
const intSqrt = (x: number): number | null => {
  const r = Math.round(Math.sqrt(x));
  return r * r === x ? r : null;
};

export const SOLVERS: Record<string, Solver> = {
  // ∢AOB = u; arcul mare AB
  'cerc-arc-mare': { n: 1, ranges: 'p1 = unghiul la centru, număr întreg între 20 și 170', unit: '°', solve: ([u]) => (inRange(u, 20, 170) ? 360 - u : null) },
  // raza dată, diametrul cerut
  'cerc-diametru': { n: 1, ranges: 'p1 = raza în cm, număr întreg între 2 și 60', unit: 'cm', solve: ([r]) => (inRange(r, 2, 60) ? 2 * r : null) },
  'pol-central': { n: 1, ranges: 'p1 = numărul de laturi al poligonului regulat, un divizor al lui 360 între 5 și 24', unit: '°', solve: ([n]) => (inRange(n, 5, 24) && 360 % n === 0 ? 360 / n : null) },
  'pol-interior': { n: 1, ranges: 'p1 = numărul de laturi al poligonului regulat, între 5 și 20, astfel încât 180·(n−2) să se împartă exact la n', unit: '°', solve: ([n]) => (inRange(n, 5, 20) && (180 * (n - 2)) % n === 0 ? (180 * (n - 2)) / n : null) },
  // lungimea cercului, scrisă ca numărul din fața lui π
  'cerc-lungime': { n: 1, ranges: 'p1 = raza în cm, număr întreg între 2 și 30', unit: 'π cm', solve: ([r]) => (inRange(r, 2, 30) ? 2 * r : null) },
  // diametrul dat, aria ca numărul din fața lui π
  'cerc-aria-d': { n: 1, ranges: 'p1 = diametrul în cm, număr întreg PAR între 4 și 40', unit: 'π cm²', solve: ([d]) => (inRange(d, 4, 40) && d % 2 === 0 ? (d / 2) ** 2 : null) },
  // raza și coarda dată, distanța la centru
  'coarda-dist': {
    n: 2,
    ranges: 'p1 = raza în cm, p2 = lungimea coardei în cm; p2 e par, p2/2 < p1 și r² − (p2/2)² e pătrat perfect (de ex. 17 și 30, 20 și 24, 13 și 24)',
    unit: 'cm',
    solve: ([r, c]) => {
      if (!inRange(r, 3, 60) || !inRange(c, 2, 2 * r - 2) || c % 2 !== 0) return null;
      return intSqrt(r * r - (c / 2) ** 2);
    },
  },
  // raza și distanța OP, lungimea tangentei
  'tan-lungime': {
    n: 2,
    ranges: 'p1 = raza în cm, p2 = distanța de la punct la centru în cm; p2 > p1 și p2² − p1² e pătrat perfect (de ex. 18 și 30, 24 și 30, 5 și 13)',
    unit: 'cm',
    solve: ([r, d]) => (inRange(r, 2, 60) && inRange(d, r + 1, 100) ? intSqrt(d * d - r * r) : null),
  },
};
