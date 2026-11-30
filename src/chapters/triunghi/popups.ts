// Explicațiile de pe desenele cu triunghiuri, în straturi, cu lungimile de acum.
import type { Explanation } from '../../core/glossary';
import type { Points } from '../../core/dragfig';
import { mid } from '../../core/geometry';
import { lenCm, cmText } from '../common';
import { num } from '../../core/format';

/** O latură oarecare: ce este, cât are și între ce unghiuri stă. */
export const popLatura = (p: Points, a: string, b: string, c: string): Explanation => ({
  title: `latura ${a}${b}`,
  live: `Acum: ${a}${b} ${eq(lenCm(p[a], p[b]))}`,
  short: `Unește vârfurile ${a} și ${b}. În fața ei stă unghiul din ${c}.`,
  long: `${a}${b} ${eq(lenCm(p[a], p[b]))}. Celelalte două laturi au la un loc ${cmText(lenCm(p[b], p[c]) + lenCm(p[c], p[a]))}, adică mai mult.`,
  alt: `E drumul drept de la ${a} la ${b}. Ocolul prin ${c} este mereu mai lung.`,
});

export const popLaturaEgala = (p: Points, a: string, b: string): Explanation => ({
  title: `latura ${a}${b}`,
  live: `Acum: AB = AC ${eq(lenCm(p.A, p.B))}`,
  short: 'Una dintre cele două laturi egale ale triunghiului isoscel.',
  long: `AB ${eq(lenCm(p.A, p.B))} și AC ${eq(lenCm(p.A, p.C))}. Liniuțele de pe desen arată că sunt egale.`,
  alt: 'Sunt ca brațele unui umeraș: la fel de lungi, unul în stânga și unul în dreapta.',
});

export const popBaza = (p: Points): Explanation => ({
  title: 'baza BC',
  live: `Acum: BC ${eq(lenCm(p.B, p.C))}`,
  short: 'Latura diferită de celelalte două. Unghiurile din B și din C sunt egale.',
  long: `BC ${eq(lenCm(p.B, p.C))}. Mijlocul ei, M, o împarte în două bucăți de câte ${cmText(lenCm(p.B, p.C) / 2)}.`,
  alt: 'La un umeraș, e bara de jos, cea care leagă cele două brațe.',
});

export const popIpotenuza = (p: Points): Explanation => ({
  title: 'ipotenuza BC',
  live: `Acum: BC ${eq(lenCm(p.B, p.C))}`,
  short: 'Latura din fața unghiului drept. E cea mai lungă latură a triunghiului.',
  long: `BC ${eq(lenCm(p.B, p.C))}, mai mult decât AB (${cmText(lenCm(p.A, p.B))}) și decât AC (${cmText(lenCm(p.A, p.C))}).`,
  alt: 'Într-o cameră, e scurtătura în linie dreaptă care evită mersul pe lângă cei doi pereți din colț.',
});

export const popCateta = (p: Points, b: 'B' | 'C'): Explanation => {
  const other = b === 'B' ? 'C' : 'B';
  return {
    title: `cateta A${b}`,
    live: `Acum: A${b} ${eq(lenCm(p.A, p[b]))}`,
    short: 'Una dintre cele două laturi care formează unghiul drept.',
    long: `A${b} ${eq(lenCm(p.A, p[b]))} și face unghi drept cu A${other}. E mai scurtă decât ipotenuza BC (${cmText(lenCm(p.B, p.C))}).`,
    alt: 'E unul dintre cei doi „pereți” care se întâlnesc în colțul drept.',
  };
};

export const popMediana = (p: Points): Explanation => {
  const M = mid(p.B, p.C);
  return {
    title: 'mediana AM',
    live: `Acum: AM ${eq(lenCm(p.A, M))}`,
    short: 'Unește vârful unghiului drept cu mijlocul ipotenuzei. E jumătate din ipotenuză.',
    long: `BC ${eq(lenCm(p.B, p.C))}, iar jumătatea ei este ${cmText(lenCm(p.B, p.C) / 2)}. Atât are și AM.`,
    why: 'Pașii sunt la „De ce e adevărat”: se prelungește mediana cu o bucată egală cu ea și apar triunghiuri congruente.',
    alt: 'Mijlocul ipotenuzei e la aceeași distanță de toate cele trei vârfuri.',
  };
};

export const popBazaArie = (p: Points): Explanation => ({
  title: 'baza BC',
  live: `Acum: BC ${eq(lenCm(p.B, p.C))}`,
  short: 'Latura pe care ai ales-o ca bază. Înălțimea trebuie să fie cea dusă pe ea.',
  long: `Aici BC ${eq(lenCm(p.B, p.C))}. În formulă o înmulțești cu înălțimea din A și împarți la 2.`,
  alt: 'Gândește-te că „așezi” triunghiul pe latura asta și apoi măsori cât de înalt e.',
});

export const popInaltime = (p: Points): Explanation => {
  const h = lenCm(p.A, { x: p.A.x, y: p.B.y });
  const base = lenCm(p.B, p.C);
  const area = (base * h) / 2;
  // calculul se scrie întreg doar când toate numerele ies exact cu două zecimale
  const exact = [base, h, area].every((v) => !cmText(v).startsWith('≈'));
  const areaText = exact ? `Aria este ${num(base)} · ${num(h)} : 2 = ${num(area)} cm².` : `Aria este baza ori înălțimea, împărțit la 2: ≈ ${num(area)} cm².`;
  return {
    title: 'înălțimea AH',
    live: `Acum: AH ${eq(h)}`,
    short: 'Perpendiculara dusă din A pe dreapta BC. Poate cădea și în afara triunghiului.',
    long: `AH ${eq(h)}, iar BC ${eq(base)}. ${areaText}`,
    alt: 'Cât de sus stă vârful A față de dreapta pe care e baza, măsurat drept în jos.',
  };
};

/** „= 5 cm” sau „≈ 6,32 cm”, ca să nu scriem „= ≈”. */
function eq(v: number): string {
  const t = cmText(v);
  return t.startsWith('≈') ? t : `= ${t}`;
}
