// Explicațiile de pe desenele cu paralelograme și triunghiuri din capitol, în straturi, cu lungimile de acum.
import type { Explanation } from '../../core/glossary';
import type { Points } from '../../core/dragfig';
import { mid, pt } from '../../core/geometry';
import { num } from '../../core/format';
import { lenCm, cmText, eqCm } from '../common';

/** O latură a paralelogramului ab; latura opusă este cd. */
export const popLatura = (p: Points, a: string, b: string, c: string, d: string): Explanation => ({
  title: `latura ${a}${b}`,
  live: `Acum: ${a}${b} ${eqCm(lenCm(p[a], p[b]))}`,
  short: `Latura opusă ei este ${c}${d}. Cele două sunt paralele și au aceeași lungime.`,
  long: `${a}${b} ${eqCm(lenCm(p[a], p[b]))} și ${c}${d} ${eqCm(lenCm(p[c], p[d]))}. Le vezi egale oricum ai trage de vârfuri.`,
  why: 'Diagonala taie paralelogramul în două triunghiuri congruente. Pașii sunt în lecția despre laturi și unghiuri.',
  alt: `Dacă muți latura ${a}${b} fără s-o rotești, o poți suprapune peste ${c}${d}.`,
});

/** O diagonală a paralelogramului; O este mijlocul comun. */
export const popDiagonala = (p: Points, a: 'A' | 'B'): Explanation => {
  const c = a === 'A' ? 'C' : 'D';
  const d = lenCm(p[a], p[c]);
  const O = mid(p.A, p.C);
  return {
    title: `diagonala ${a}${c}`,
    live: `Acum: ${a}${c} ${eqCm(d)}`,
    short: `Unește două vârfuri opuse. Punctul O, unde taie cealaltă diagonală, este mijlocul ei.`,
    long: `${a}${c} ${eqCm(d)}, iar ${a}O ${eqCm(lenCm(p[a], O))} și O${c} ${eqCm(lenCm(O, p[c]))}.`,
    why: 'Triunghiurile AOB și COD sunt congruente, deci O e la mijlocul ambelor diagonale.',
    alt: 'Mergi din colț în colțul de peste drum: la jumătatea drumului dai peste cealaltă diagonală.',
  };
};

export const popLiniaMijlocie = (p: Points): Explanation => {
  const mn = lenCm(mid(p.A, p.B), mid(p.A, p.C));
  return {
    title: 'linia mijlocie MN',
    live: `Acum: MN ${eqCm(mn)}`,
    short: 'Unește mijloacele laturilor AB și AC. E paralelă cu BC și are jumătate din lungimea ei.',
    long: `MN ${eqCm(mn)}, iar BC ${eqCm(lenCm(p.B, p.C))}. Prima este jumătate din a doua.`,
    why: 'Prelungind MN cu o bucată egală cu ea apare un paralelogram cu o latură cât BC.',
    alt: 'Taie vârful triunghiului la jumătatea laturilor: tăietura iese cât jumătate din bază.',
  };
};

export const popAtreiaLatura = (p: Points): Explanation => ({
  title: 'latura BC',
  live: `Acum: BC ${eqCm(lenCm(p.B, p.C))}`,
  short: 'A treia latură, cea pe care nu stau M și N. Linia mijlocie MN e paralelă cu ea.',
  long: `BC ${eqCm(lenCm(p.B, p.C))}, deci BC : 2 ${eqCm(lenCm(p.B, p.C) / 2)}, exact cât MN.`,
  alt: 'E „baza” triunghiului. Linia mijlocie e paralelă cu ea, deci distanța dintre ele e aceeași peste tot.',
});

export const popMedianaBM = (p: Points): Explanation => {
  const M = mid(p.A, p.C);
  const bm = lenCm(p.B, M);
  return {
    title: 'mediana BM',
    live: `Acum: BM ${eqCm(bm)}`,
    short: 'Unește vârful B cu mijlocul laturii AC. Punctul G o împarte în raportul 2 la 1.',
    long: `BM ${eqCm(bm)}, deci BG ${eqCm((2 * bm) / 3)} și GM ${eqCm(bm / 3)}.`,
    why: 'Două linii mijlocii dau un paralelogram cu diagonalele care se taie în G. Pașii sunt la „Demonstrație”.',
    alt: 'Taie mediana în trei bucăți egale: de la vârf la G sunt două, de la G la mijlocul laturii una.',
  };
};

/** Baza AB, pentru lecția de arie. */
export const popBazaPar = (p: Points): Explanation => ({
  title: 'baza AB',
  live: `Acum: AB ${eqCm(lenCm(p.A, p.B))}`,
  short: 'Latura aleasă ca bază. În formula ariei se înmulțește cu înălțimea dusă pe ea.',
  long: `Aici AB ${eqCm(lenCm(p.A, p.B))}. Orice altă latură poate fi bază, dacă iei înălțimea ei.`,
  alt: 'Latura pe care „așezi” figura ca să măsori cât de înaltă e.',
});

export const popInaltimePar = (p: Points): Explanation => {
  const H = pt(p.D.x, p.A.y);
  const h = lenCm(p.D, H);
  const base = lenCm(p.A, p.B);
  const area = base * h;
  // calculul se scrie întreg doar când toate numerele ies exact cu două zecimale
  const exact = [base, h, area].every((v) => !cmText(v).startsWith('≈'));
  return {
    title: 'înălțimea DH',
    live: `Acum: DH ${eqCm(h)}`,
    short: 'Perpendiculara din D pe dreapta AB. Ea arată distanța dintre laturile paralele AB și CD.',
    long: exact ? `Aria este ${num(base)} · ${num(h)} = ${num(area)} cm².` : `AB ${eqCm(base)} și DH ${eqCm(h)}, deci aria este ≈ ${num(area)} cm².`,
    alt: 'Cât de sus stă latura CD față de AB, măsurat perpendicular pe AB, nu pe latura oblică.',
  };
};

export const popLaturaOblica = (p: Points): Explanation => ({
  title: 'latura AD',
  live: `Acum: AD ${eqCm(lenCm(p.A, p.D))}`,
  short: 'Latura alăturată bazei. Dacă nu e perpendiculară pe AB, nu este înălțime.',
  long: `AD ${eqCm(lenCm(p.A, p.D))}, iar înălțimea DH ${eqCm(lenCm(p.D, pt(p.D.x, p.A.y)))}. În aria cu baza AB intră DH.`,
  alt: 'Un tobogan e mai lung decât înălțimea de la care pornește.',
});
