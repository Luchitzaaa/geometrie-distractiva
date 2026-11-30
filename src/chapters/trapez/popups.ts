// Explicațiile de pe desen, în straturi: „Pe scurt”, „Pe larg” (cu valorile de acum), „De ce” și „Nu am înțeles”.
import type { Explanation } from '../../core/glossary';
import { cmv, num } from '../../core/format';
import type { Measures } from './model';

export const popBazaMare = (m: Measures): Explanation => ({
  title: 'baza mare, AB',
  live: `Acum: B = ${cmv(m.B)}`,
  short: 'Cea mai lungă dintre laturile paralele.',
  long: `Acum AB are ${cmv(m.B)}, iar CD are ${cmv(m.b)}. Cele două sunt paralele și AB e mai lungă, deci AB e baza mare.`,
  alt: 'Pune în gând bazele una lângă alta, ca două bețe. Baza mare e bățul mai lung.',
});

export const popBazaMica = (m: Measures): Explanation => ({
  title: 'baza mică, CD',
  live: `Acum: b = ${cmv(m.b)}`,
  short: 'Cea mai scurtă dintre laturile paralele.',
  long: `CD are ${cmv(m.b)}, iar AB are ${cmv(m.B)}. Diferența dintre baze este ${cmv(m.B - m.b)}.`,
  alt: 'Din cele două laturi care merg în aceeași direcție, e marginea mai scurtă.',
});

export const popLaturaAD = (m: Measures): Explanation => ({
  title: 'latura neparalelă, AD',
  live: `Acum: AD = ${cmv(m.AD)}`,
  short: 'Una dintre cele două laturi care nu sunt baze.',
  long: `AD are ${cmv(m.AD)}. Unește capătul A al bazei mari cu capătul D al bazei mici.`,
  alt: 'Dacă prelungești AD și BC, ele ajung să se întâlnească. Bazele nu s-ar întâlni niciodată.',
});

export const popLaturaBC = (m: Measures): Explanation => ({
  title: 'latura neparalelă, BC',
  live: `Acum: BC = ${cmv(m.BC)}`,
  short: 'Cealaltă latură care nu e bază.',
  long: `BC are ${cmv(m.BC)}. Unește capătul B al bazei mari cu capătul C al bazei mici.`,
  alt: 'E „peretele” din dreapta al figurii: leagă o bază de cealaltă.',
});

export const popInaltime = (m: Measures): Explanation => ({
  title: 'înălțimea, h',
  live: `Acum: h = ${cmv(m.h)}`,
  short: 'Perpendiculara dusă din D pe baza mare. Lungimea ei e distanța dintre baze.',
  long: `De la D drept până la dreapta AB sunt ${cmv(m.h)}. Din C ai măsura tot ${cmv(m.h)}.`,
  why: 'Două perpendiculare pe baze și bucățile de baze dintre ele formează un dreptunghi, iar laturile opuse ale dreptunghiului sunt egale.',
  alt: 'Cât de sus stă baza mică față de cea mare, măsurat drept în sus, nu pe latura înclinată.',
});

export const popDiagonalaAC = (m: Measures): Explanation => ({
  title: 'diagonala AC',
  live: `Acum: AC = ${cmv(m.AC)}, iar BD = ${cmv(m.BD)}`,
  short: 'Segmentul care unește două vârfuri opuse, A și C.',
  long: `AC merge de la A la C și are ${cmv(m.AC)}, iar BD are ${cmv(m.BD)}. Sunt egale doar la trapezul isoscel.`,
  alt: 'E o scurtătură prin mijlocul figurii, de la un colț la colțul din fața lui.',
});

export const popDiagonalaBD = (m: Measures): Explanation => ({
  title: 'diagonala BD',
  live: `Acum: BD = ${cmv(m.BD)}, iar AC = ${cmv(m.AC)}`,
  short: 'Segmentul care unește celelalte două vârfuri opuse, B și D.',
  long: `BD merge de la B la D și are ${cmv(m.BD)}, iar AC are ${cmv(m.AC)}. Sunt egale doar la trapezul isoscel.`,
  alt: 'Dacă tai figura în linie dreaptă din colțul B în colțul D, tăietura este această diagonală.',
});

export const popProiectie = (m: Measures): Explanation => ({
  title: 'proiecția, AE',
  live: `Acum: AE = ${cmv(Math.abs(m.projA))} = (${num(m.B)} − ${num(m.b)}) : 2`,
  short: 'Umbra laturii AD pe baza mare, când lumina vine de sus. La trapezul isoscel e jumătate din diferența bazelor.',
  long: `Bazele diferă cu ${cmv(m.B - m.b)}. Diferența se împarte în două bucăți egale, AE și FB, de câte ${cmv(Math.abs(m.projA))}.`,
  why: 'Triunghiurile de la colțuri sunt congruente, deci AE = FB. Iar baza mare e AE, apoi o bucată cât baza mică, apoi FB.',
  alt: 'Mergi pe baza mare de la A până ajungi exact sub D. Cât ai mers e proiecția.',
});

export const popLaturaDreapta = (m: Measures): Explanation => ({
  title: 'latura AD, cât înălțimea',
  live: `Acum: AD = h = ${cmv(m.h)}`,
  short: 'E perpendiculară pe ambele baze, deci lungimea ei e chiar înălțimea trapezului.',
  long: `AD are ${cmv(m.h)}. La arie pui ${num(m.h)} în locul lui h, fără alt calcul.`,
  why: 'AD face unghi drept cu AB, iar CD e paralelă cu AB, deci AD face unghi drept și cu CD. Distanța dintre baze se măsoară pe o perpendiculară.',
  alt: 'E latura care stă drept, ca un perete, între cele două baze.',
});
