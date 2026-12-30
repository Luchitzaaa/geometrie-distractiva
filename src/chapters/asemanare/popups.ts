// Explicațiile de pe desenele din capitolul Asemănare, în straturi, cu lungimile de acum.
import type { Explanation } from '../../core/glossary';
import type { Points } from '../../core/dragfig';
import { num } from '../../core/format';
import { lenCm, eqCm } from '../common';
import { paramOf } from './kit';

/** „0,4” sau „≈ 0,67”. */
const ratio = (v: number): string => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? num(v) : '≈ ' + num(v));

/** Un segment din prima lecție, măsurat în unități de câte 20 de puncte de desen. */
export const popSegmentUnitati = (p: Points, a: 'A' | 'C'): Explanation => {
  const b = a === 'A' ? 'B' : 'D';
  const n = Math.round((p[b].x - p[a].x) / 20);
  const m = Math.round((p.B.x - p.A.x) / 20);
  const k = Math.round((p.D.x - p.C.x) / 20);
  return {
    title: `segmentul ${a}${b}`,
    live: `Acum: ${a}${b} = ${n} u`,
    short: 'Un segment măsurat în unități egale. Raportul a două segmente compară numerele de unități.',
    long: `AB are ${m} u, iar CD are ${k} u, deci raportul AB : CD este ${m} : ${k}.`,
    alt: 'Numără câte pătrățele intră în fiecare segment, apoi compară cele două numere.',
  };
};

/** O bucată dintr-o latură tăiată de MN: AM, MB, AN sau NC. */
export const popBucata = (p: Points, a: string, b: string): Explanation => {
  const side = a === 'M' || b === 'M' ? 'AB' : 'AC';
  // bucata de pe cealaltă latură care stă în același loc în proporție
  const pair: Record<string, string> = { AM: 'AN', MB: 'NC', AN: 'AM', NC: 'MB' };
  const near = a === 'A' ? 'A' : b;
  return {
    title: `segmentul ${a}${b}`,
    live: `Acum: ${a}${b} ${eqCm(lenCm(p[a], p[b]))}`,
    short: `O bucată din latura ${side}, cea de lângă ${near}. În proporția lui Thales îi corespunde bucata ${pair[a + b]} de pe cealaltă latură.`,
    long: `${a}${b} ${eqCm(lenCm(p[a], p[b]))}, din latura ${side} care are ${eqCm(lenCm(p[side[0]], p[side[1]])).replace(/^= /, '')}.`,
    alt: 'Taie o latură dintr-o singură mișcare: rămân o bucată de sus și una de jos.',
  };
};

export const popSegmentMN = (p: Points): Explanation => {
  const t = paramOf(p.A, p.B, p.M);
  const u = paramOf(p.A, p.C, p.N);
  const parallel = Math.abs(t - u) < 0.01;
  return {
    title: 'segmentul MN',
    live: `Acum: MN ${eqCm(lenCm(p.M, p.N))}`,
    short: parallel ? 'Taie două laturi în același raport, deci este paralel cu BC.' : 'Taie cele două laturi în rapoarte diferite, deci nu este paralel cu BC.',
    long: `AM : AB este ${ratio(t)}, iar AN : AC este ${ratio(u)}.`,
    why: parallel
      ? 'Teorema lui Thales și reciproca ei leagă paralelismul de egalitatea rapoartelor.'
      : 'Dacă MN ar fi paralelă cu BC, teorema lui Thales ar da rapoarte egale. Aici sunt diferite, deci nu e paralelă.',
    alt: parallel
      ? 'Închipuie-ți o poliță: stă paralelă cu podeaua doar dacă o prinzi pe ambele margini la aceeași parte din lungimea lor, de exemplu la jumătate.'
      : 'Închipuie-ți o poliță: dacă pe o margine o prinzi proporțional mai sus decât pe cealaltă, ea stă înclinată.',
  };
};

export const popLaturaBC = (p: Points): Explanation => ({
  title: 'latura BC',
  live: `Acum: BC ${eqCm(lenCm(p.B, p.C))}`,
  short: 'Latura cu care MN este paralelă. În raportul de asemănare, ea îi corespunde lui MN.',
  long: `MN ${eqCm(lenCm(p.M, p.N))}, BC ${eqCm(lenCm(p.B, p.C))}, deci MN : BC este ${ratio(lenCm(p.M, p.N) / lenCm(p.B, p.C))}.`,
  alt: 'Este „originalul”, iar MN este aceeași latură în triunghiul micșorat.',
});
