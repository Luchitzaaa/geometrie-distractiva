// Explicațiile de pe desenele cu dreptunghiuri și pătrate, în straturi, cu lungimile de acum.
import type { Explanation } from '../../core/glossary';
import type { Points } from '../../core/dragfig';
import { mid } from '../../core/geometry';
import { lenCm, eqCm } from '../common';

/** O latură a dreptunghiului; latura opusă este cd. */
export const popLaturaDr = (p: Points, a: string, b: string, c: string, d: string): Explanation => ({
  title: `latura ${a}${b}`,
  live: `Acum: ${a}${b} ${eqCm(lenCm(p[a], p[b]))}`,
  short: `Latura opusă ei este ${c}${d}, egală și paralelă cu ea. Cu laturile vecine face unghiuri drepte.`,
  long: `${a}${b} ${eqCm(lenCm(p[a], p[b]))} și ${c}${d} ${eqCm(lenCm(p[c], p[d]))}.`,
  why: 'Dreptunghiul este un paralelogram, iar la paralelogram laturile opuse sunt egale.',
  alt: 'La o ușă, marginea din stânga e la fel de înaltă ca marginea din dreapta.',
});

export const popDiagonalaDr = (p: Points, a: 'A' | 'B'): Explanation => {
  const c = a === 'A' ? 'C' : 'D';
  const d = lenCm(p[a], p[c]);
  const O = mid(p.A, p.C);
  return {
    title: `diagonala ${a}${c}`,
    live: `Acum: ${a}${c} ${eqCm(d)}`,
    short: 'La dreptunghi cele două diagonale sunt egale și se taie fiecare în două părți egale.',
    long: `AC ${eqCm(lenCm(p.A, p.C))}, BD ${eqCm(lenCm(p.B, p.D))}, iar ${a}O ${eqCm(lenCm(p[a], O))}.`,
    why: 'Triunghiurile ABC și BAD au catetele egale două câte două, deci și ipotenuzele AC și BD sunt egale.',
    alt: 'Două sfori întinse din colț în colț, peste o foaie, ies la fel de lungi.',
  };
};

export const popLaturaPatrat = (p: Points, a: string, b: string): Explanation => ({
  title: `latura ${a}${b}`,
  live: `Acum: ${a}${b} ${eqCm(lenCm(p[a], p[b]))}`,
  short: 'Toate cele patru laturi ale pătratului au aceeași lungime. De aici vin perimetrul 4 · l și aria l².',
  long: `${a}${b} ${eqCm(lenCm(p[a], p[b]))}, deci perimetrul ${eqCm(4 * lenCm(p[a], p[b]))}.`,
  alt: 'Pe tabla de șah, orice margine a unui pătrățel e cât oricare alta.',
});

export const popDiagonalaPatrat = (p: Points): Explanation => {
  const d = lenCm(p.A, p.C);
  const l = lenCm(p.A, p.B);
  return {
    title: 'diagonala AC',
    live: `Acum: AC ${eqCm(d)}`,
    short: 'La pătrat, diagonalele sunt egale, perpendiculare, se înjumătățesc și fac cu laturile unghiuri de 45°.',
    long: `AB ${eqCm(l)}, iar AC ${eqCm(d)}, adică de aproximativ 1,41 ori latura.`,
    why: 'Din teorema lui Pitagora în triunghiul ABC: AC² = AB² + BC², adică de două ori pătratul laturii.',
    alt: 'Scurtătura dintr-un colț în altul al unui teren pătrat: mai lungă decât o margine, mai scurtă decât două.',
  };
};
