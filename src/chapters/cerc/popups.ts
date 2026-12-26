// Explicațiile de pe desenele cu cercuri, în straturi, cu lungimile de acum.
import type { Explanation } from '../../core/glossary';
import type { Points } from '../../core/dragfig';
import { mid } from '../../core/geometry';
import { num } from '../../core/format';
import { lenCm, cmText, eqCm } from '../common';

/** Raza OX. */
export const popRaza = (p: Points, x: string): Explanation => {
  const r = lenCm(p.O, p[x]);
  return {
    title: `raza O${x}`,
    live: `Acum: O${x} ${eqCm(r)}`,
    short: 'Unește centrul cu un punct de pe cerc. Toate razele aceluiași cerc sunt egale.',
    long: `O${x} ${eqCm(r)}, deci diametrul ${eqCm(2 * r)}.`,
    why: 'Cercul este format chiar din punctele aflate la distanța r de centru.',
    alt: 'Spițele unei roți: orice spiță ai măsura, iese la fel de lungă.',
  };
};

export const popCoarda = (p: Points): Explanation => {
  const l = lenCm(p.A, p.B);
  return {
    title: 'coarda AB',
    live: `Acum: AB ${eqCm(l)}`,
    short: 'Unește două puncte de pe cerc. Cea mai lungă coardă este diametrul.',
    long:
      l > 2 * lenCm(p.O, p.A) - 1e-6
        ? `AB ${eqCm(l)}: trece prin centru, deci este chiar diametrul.`
        : `AB ${eqCm(l)}, mai scurtă decât diametrul de ${cmText(2 * lenCm(p.O, p.A))}.`,
    alt: 'O sfoară întinsă drept între două puncte de pe marginea unei farfurii rotunde.',
  };
};

export const popDistanta = (p: Points): Explanation => {
  const M = mid(p.A, p.B);
  const d = lenCm(p.O, M);
  return {
    title: 'distanța OM',
    live: `Acum: OM ${eqCm(d)}`,
    short: 'Perpendiculara din centru pe coardă. Ea cade chiar în mijlocul coardei.',
    long: `OM ${eqCm(d)}, AM ${eqCm(lenCm(p.A, M))}, iar raza ${eqCm(lenCm(p.O, p.A))}.`,
    why: 'Triunghiurile dreptunghice OMA și OMB au ipotenuze egale și cateta OM comună, deci AM = MB.',
    alt: 'Cel mai scurt drum din centru până la tăietura dreaptă.',
  };
};

/** O latură a unghiului înscris, de la P la x. */
export const popLaturaInscris = (p: Points, x: 'A' | 'B'): Explanation => ({
  title: `latura P${x}`,
  live: `Acum: P${x} ${eqCm(lenCm(p.P, p[x]))}`,
  short: 'O latură a unghiului înscris: pleacă din vârful P, aflat pe cerc, și ajunge tot pe cerc.',
  long: `P${x} ${eqCm(lenCm(p.P, p[x]))}. Lungimea ei se schimbă când muți P, dar unghiul nu, cât timp P rămâne pe același arc.`,
  alt: 'Una dintre cele două direcții din care privești spre capetele arcului.',
});

export const popTangenta = (p: Points): Explanation => ({
  title: 'tangenta în T',
  live: `Acum: distanța de la O la dreaptă ${eqCm(lenCm(p.O, p.T))}`,
  short: 'Dreapta atinge cercul doar în T și face unghi drept cu raza OT.',
  long: `Raza OT ${eqCm(lenCm(p.O, p.T))}. Orice alt punct al dreptei e la o distanță mai mare de O.`,
  why: 'Dintre toate punctele dreptei, T este cel mai apropiat de O. Cel mai scurt drum de la un punct la o dreaptă este perpendiculara.',
  alt: 'Podeaua sub o minge: o atinge într-un singur punct, chiar sub centru.',
});

/** Latura poligonului regulat înscris, cu lungimile date în cm. */
export const popLaturaPoligon = (n: number, l: number, r: number): Explanation => ({
  title: 'latura poligonului',
  live: `Acum: ${n} laturi, latura ≈ ${num(l)} cm`,
  short: 'Toate laturile poligonului regulat sunt egale. Fiecare este o coardă a cercului.',
  long: `Cu ${n} laturi, perimetrul este ${n} ori latura: ≈ ${num(n * l)} cm. Raza cercului: ${num(r)} cm.`,
  alt: 'Împarte marginea unei farfurii în părți egale și unește semnele cu linii drepte.',
});
