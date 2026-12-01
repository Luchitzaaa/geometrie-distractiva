// Explicațiile de pe triunghiul dreptunghic care se trage (ipotenuza are 10 cm), în straturi.
import type { Explanation } from '../../core/glossary';
import type { Points } from '../../core/dragfig';
import { num } from '../../core/format';
import { cm, foot } from './kit';

/** „= 5 cm” când iese exact cu două zecimale, altfel „≈ 5,72 cm”. */
const len = (v: number): string => `${Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? '=' : '≈'} ${num(v)} cm`;

export const popInaltimeD = (p: Points): Explanation => {
  const D = foot(p.A);
  return {
    title: 'înălțimea AD',
    live: `Acum: AD ${len(cm(p.A, D))}`,
    short: 'Pleacă din vârful unghiului drept și cade perpendicular pe ipotenuză. Pătratul ei este produsul proiecțiilor.',
    long: `BD ${len(cm(p.B, D))} și DC ${len(cm(D, p.C))}, iar AD² este ≈ ${num(cm(p.A, D) ** 2)}.`,
    why: 'Ea formează două triunghiuri mici asemenea între ele, de unde iese proporția AD : CD = BD : AD.',
    alt: 'Este stâlpul drept de sub vârful unui acoperiș cu pantele în unghi drept.',
  };
};

/** Proiecția BD sau DC a unei catete pe ipotenuză. */
export const popProiectie = (p: Points, end: 'B' | 'C'): Explanation => {
  const D = foot(p.A);
  const name = end === 'B' ? 'BD' : 'DC';
  const leg = end === 'B' ? 'AB' : 'AC';
  return {
    title: `proiecția ${name}`,
    live: `Acum: ${name} ${len(cm(p[end], D))}`,
    short: `Este proiecția catetei ${leg} pe ipotenuză: bucata de la ${end} până la piciorul înălțimii.`,
    long: `${name} ${len(cm(p[end], D))}, din ipotenuza de 10 cm. Cateta ${leg} are ${len(cm(p.A, p[end])).replace(/^= /, '')}.`,
    alt: `Umbra pe care cateta ${leg} ar lăsa-o pe ipotenuză, cu lumina venind perpendicular pe ipotenuză.`,
  };
};

export const popCatetaM = (p: Points, end: 'B' | 'C'): Explanation => ({
  title: `cateta A${end}`,
  live: `Acum: A${end} ${len(cm(p.A, p[end]))}`,
  short: 'Una dintre cele două laturi ale unghiului drept. Pătratul ei se leagă de proiecția ei și de ipotenuză.',
  long: `A${end} ${len(cm(p.A, p[end]))}, deci A${end}² este ≈ ${num(cm(p.A, p[end]) ** 2)}.`,
  why: 'Triunghiul mic de lângă catetă este asemenea cu tot triunghiul.',
  alt: 'Colțul unei foi de hârtie are două margini: fiecare e o catetă.',
});

export const popIpotenuzaM = (p: Points): Explanation => ({
  title: 'ipotenuza BC',
  live: 'Acum: BC = 10 cm',
  short: 'Latura din fața unghiului drept, cea mai lungă. Pătratul ei este suma pătratelor catetelor.',
  long: `10² = 100, iar AB² + AC² dau tot 100, oricum ai muta A: AB ${len(cm(p.A, p.B))}, AC ${len(cm(p.A, p.C))}.`,
  alt: 'Scurtătura peste colț, care evită mersul pe lângă ambele laturi.',
});

/** Catetele privite de la unghiul B: AC e opusă, AB e alăturată. */
export const popFataDeB = (p: Points, kind: 'opusa' | 'alaturata'): Explanation => {
  const end = kind === 'opusa' ? 'C' : 'B';
  const v = cm(p.A, p[end]) / 10;
  const f = kind === 'opusa' ? 'sin B' : 'cos B';
  return {
    title: `cateta A${end}`,
    live: `Acum: A${end} ${len(cm(p.A, p[end]))}`,
    short: kind === 'opusa' ? 'Față de unghiul B este cateta opusă: nu îl atinge. Intră la sinus și la tangentă.' : 'Față de unghiul B este cateta alăturată: e una dintre laturile lui. Intră la cosinus și la tangentă.',
    long: `${f} este A${end} : BC, adică ≈ ${num(v)}.`,
    alt: kind === 'opusa' ? 'Stai în colțul B și privește în față: latura de peste drum este cea opusă.' : 'Latura pe care „stai” când te afli în colțul B, alta decât ipotenuza.',
  };
};
