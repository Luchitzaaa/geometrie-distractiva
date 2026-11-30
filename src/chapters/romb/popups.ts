// Explicațiile de pe desenele cu romburi, în straturi, cu lungimile de acum.
import type { Explanation } from '../../core/glossary';
import type { Points } from '../../core/dragfig';
import { num } from '../../core/format';
import { lenCm, cmText, eqCm } from '../common';

export const popLaturaRomb = (p: Points, a: string, b: string): Explanation => {
  const l = lenCm(p[a], p[b]);
  return {
    title: `latura ${a}${b}`,
    live: `Acum: ${a}${b} ${eqCm(l)}`,
    short: 'Toate cele patru laturi ale rombului au aceeași lungime, iar cele opuse sunt paralele.',
    long: `${a}${b} ${eqCm(l)}, deci perimetrul ${eqCm(4 * l)}.`,
    why: 'Rombul este un paralelogram cu două laturi alăturate egale, iar laturile opuse sunt egale.',
    alt: 'Patru bețe la fel de lungi prinse la capete: oricum le-ai strâmba, formează un romb.',
  };
};

export const popDiagonalaRomb = (p: Points, a: 'A' | 'B'): Explanation => {
  const c = a === 'A' ? 'C' : 'D';
  const d = lenCm(p[a], p[c]);
  return {
    title: `diagonala ${a}${c}`,
    live: `Acum: ${a}${c} ${eqCm(d)}`,
    short: 'La romb diagonalele sunt perpendiculare, se înjumătățesc și împart unghiurile din care pleacă în două părți egale.',
    long: `${a}${c} ${eqCm(d)}, deci jumătatea ei ${eqCm(d / 2)}. Cu jumătățile diagonalelor calculezi latura.`,
    why: 'Triunghiurile AOB și AOD sunt congruente (LLL), deci ∢AOB = ∢AOD. Ele sunt alăturate pe BD și fac împreună 180°, deci au câte 90°.',
    alt: 'Cele două bețe ale unui zmeu stau în cruce, în unghi drept.',
  };
};

/** Diagonala, în lecția de arie: ce rol are în formulă. */
export const popDiagonalaArie = (p: Points, a: 'A' | 'B'): Explanation => {
  const c = a === 'A' ? 'C' : 'D';
  const d1 = lenCm(p.A, p.C);
  const d2 = lenCm(p.B, p.D);
  const area = (d1 * d2) / 2;
  const exact = [d1, d2, area].every((v) => !cmText(v).startsWith('≈'));
  return {
    title: `diagonala ${a}${c}`,
    live: `Acum: ${a}${c} ${eqCm(lenCm(p[a], p[c]))}`,
    short: 'Cele două diagonale au lungimile laturilor dreptunghiului punctat. Rombul ocupă jumătate din el.',
    long: exact ? `Aria este ${num(d1)} · ${num(d2)} : 2 = ${num(area)} cm².` : `Aria este produsul diagonalelor împărțit la 2: ≈ ${num(area)} cm².`,
    why: 'Cele patru triunghiuri din colțurile dreptunghiului acoperă exact cât rombul.',
    alt: 'Taie colțurile dreptunghiului și așază-le peste romb: îl acoperă o dată, fără rest.',
  };
};
