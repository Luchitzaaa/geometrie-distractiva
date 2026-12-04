// Adăugirile lecțiilor despre paralelogram: termeni, „de ce?” la pași, legături, desen apăsabil și scene reale.
import type { LessonLink } from '../../core/types';
import type { Extra } from '../add-extras';
import { hitSegOv, type Ov, type Points } from '../../core/dragfig';
import { mid, pt } from '../../core/geometry';
import { popLatura, popDiagonala, popLiniaMijlocie, popAtreiaLatura, popMedianaBM, popBazaPar, popInaltimePar, popLaturaOblica } from './popups';
import { arm, gate, roof, parking } from './scenes';

const at = (lesson: string, why: string, chapter = 'paralelogram'): LessonLink => ({ chapter, lesson, why: `: ${why}` });

const side = (a: string, b: string, c: string, d: string): Ov => hitSegOv((p) => [p[a], p[b]], `latura ${a}${b}`, (p) => popLatura(p, a, b, c, d));
const sides = (): Ov[] => [side('A', 'B', 'D', 'C'), side('D', 'C', 'A', 'B'), side('A', 'D', 'B', 'C'), side('B', 'C', 'A', 'D')];
const diagonals = (): Ov[] => [
  hitSegOv((p) => [p.A, p.C], 'diagonala AC', (p) => popDiagonala(p, 'A')),
  hitSegOv((p) => [p.B, p.D], 'diagonala BD', (p) => popDiagonala(p, 'B')),
];
const foot = (p: Points) => pt(p.D.x, p.A.y);

export const PARALELOGRAM_EXTRAS: Record<string, Extra> = {
  'ce-este-paralelogramul': {
    terms: [
      ['paralelogram', 'paralelogram'],
      ['laturile opuse', 'laturi-opuse'],
      ['paralele', 'paralele'],
      ['Diagonalele', 'diagonala'],
      ['Înălțimea', 'inaltime-paralelogram'],
      ['Dreptunghiul', 'dreptunghi'],
      ['rombul', 'romb'],
    ],
    proofWhy: [
      'Plecăm de la ce știm despre dreptunghi: unghiurile.',
      'Un unghi drept în A și unul în B înseamnă laturi perpendiculare pe AB.',
      'Dacă s-ar întâlni, prin punctul comun ar trece două perpendiculare pe AB, ceea ce nu se poate.',
      'Repetăm raționamentul pentru cealaltă pereche de laturi.',
      'Am verificat exact ce cere definiția paralelogramului.',
    ],
    exampleWhy: [
      'Dacă unghiurile interne de aceeași parte fac 180°, dreptele sunt paralele.',
      'Verificăm la fel și a doua pereche de laturi.',
      'Definiția cere ambele perechi paralele, iar acum le avem.',
      'Cunoaștem trei unghiuri din patru.',
    ],
    next: [at('laturile-si-unghiurile', 'ce au egal laturile și unghiurile.'), at('ce-este-rombul', 'paralelogramul cu toate laturile egale.', 'romb')],
    figure: sides,
  },
  'laturile-si-unghiurile': {
    terms: [
      ['paralelogram', 'paralelogram'],
      ['laturile opuse', 'laturi-opuse'],
      ['unghiurile opuse', 'unghiuri-opuse'],
      ['suplementare', 'unghiuri-suplementare'],
    ],
    proofWhy: [
      'Diagonala face din patrulater două triunghiuri, pe care știm să le comparăm.',
      'Prima pereche de laturi paralele dă o pereche de unghiuri egale.',
      'A doua pereche de laturi paralele dă a doua pereche de unghiuri egale.',
      'Avem o latură și cele două unghiuri de lângă ea: exact cazul ULU.',
      'Triunghiuri congruente au elementele corespunzătoare egale.',
    ],
    exampleWhy: ['∢C stă în colțul de peste drum față de ∢A.', '∢A și ∢B sunt la capetele aceleiași laturi.', 'Fiecare lungime apare de două ori în contur.'],
    needs: [at('ce-este-paralelogramul', 'definiția cu laturi paralele.')],
    next: [at('diagonalele-paralelogramului', 'laturile egale dau diagonale înjumătățite.'), at('dreptunghiul', 'paralelogramul cu unghiuri drepte.', 'dreptunghi-patrat')],
    figure: sides,
    scene: arm,
  },
  'diagonalele-paralelogramului': {
    terms: [
      ['Diagonalele', 'diagonala'],
      ['paralelogram', 'paralelogram'],
      ['mijlocul', 'mijloc'],
    ],
    proofWhy: [
      'Dăm un nume punctului de intersecție și spunem ce vrem să arătăm despre el.',
      'Laturile opuse egale le-am demonstrat în lecția trecută.',
      'Laturile paralele, tăiate de diagonale, dau unghiuri alterne interne egale.',
      'Triunghiurile AOB și COD au laturile AB și CD egale și unghiurile de la capetele lor egale: cazul ULU.',
      'Citim din congruență perechile de laturi egale.',
    ],
    exampleWhy: ['O este mijlocul lui AC.', 'O este și mijlocul lui BD.', 'Adunăm cele trei laturi ale triunghiului AOB.'],
    needs: [at('laturile-si-unghiurile', 'laturile opuse egale intră în demonstrație.')],
    next: [at('diagonalele-rombului', 'la romb diagonalele sunt și perpendiculare.', 'romb')],
    figure: diagonals,
    figureHint: 'Apasă pe o diagonală ca să afli ce e și cât are acum.',
    scene: gate,
  },
  'linia-mijlocie-in-triunghi': {
    terms: [
      ['mijloacele', 'mijloc'],
      ['linie mijlocie', 'linia-mijlocie-triunghi'],
      ['paralelă', 'paralele'],
    ],
    proofWhy: [
      'Notăm ce știm și ce vrem să obținem.',
      'Punctul P ne va da al patrulea vârf al unui paralelogram.',
      'Două laturi și unghiul dintre ele sunt egale: cazul LUL.',
      'Unghiuri alterne interne egale înseamnă drepte paralele.',
      'Un patrulater cu două laturi opuse paralele și egale este paralelogram.',
    ],
    exampleWhy: ['MN unește mijloacele, deci e jumătate din BC.', 'Mijloacele înjumătățesc laturile pe care stau.', 'Adunăm laturile triunghiului mic.'],
    needs: [at('ce-este-paralelogramul', 'demonstrația construiește un paralelogram.')],
    next: [at('centrul-de-greutate', 'două linii mijlocii ajută la demonstrarea raportului 2 : 1 pe mediane.'), at('linia-mijlocie', 'linia mijlocie a trapezului pornește de aici.', 'trapez')],
    figure: () => [
      hitSegOv((p) => [mid(p.A, p.B), mid(p.A, p.C)], 'linia mijlocie MN', popLiniaMijlocie),
      hitSegOv((p) => [p.B, p.C], 'latura BC', popAtreiaLatura),
    ],
    figureHint: 'Apasă pe MN sau pe BC ca să afli ce e și cât are acum.',
    scene: roof,
  },
  'centrul-de-greutate': {
    // legăturile, scena și „de ce?” sunt deja în lecție
    terms: [
      ['mediane', 'mediana'],
      ['centrul de greutate', 'centru-de-greutate'],
    ],
    figure: () => [hitSegOv((p) => [p.B, mid(p.A, p.C)], 'mediana BM', popMedianaBM)],
    figureHint: 'Apasă pe mediana BM ca să afli ce e și cât are acum.',
  },
  'aria-paralelogramului': {
    terms: [
      ['Aria', 'arie'],
      ['paralelogram', 'paralelogram'],
      ['înălțimea', 'inaltime-paralelogram'],
    ],
    proofWhy: [
      'Avem nevoie de o distanță măsurată drept între laturile paralele.',
      'Triunghiul tăiat are un unghi drept, care va deveni colț al dreptunghiului.',
      'Mutarea nu schimbă aria și umple exact partea care lipsea.',
      'Pentru dreptunghi știm formula: lungime ori lățime.',
      'Dreptunghiul și paralelogramul au aceeași arie.',
    ],
    exampleWhy: ['Folosim baza pentru care știm înălțimea.', 'Aceeași suprafață se poate calcula și cu cealaltă bază.', 'Din produs aflăm factorul necunoscut împărțind.'],
    needs: [at('dreptunghiul', 'de acolo vine aria dreptunghiului.', 'dreptunghi-patrat'), at('ce-este-paralelogramul', 'ce este înălțimea.')],
    next: [at('aria-rombului', 'și rombul este un paralelogram.', 'romb')],
    related: [at('aria-triunghiului', 'triunghiul este jumătate dintr-un paralelogram.', 'triunghi')],
    figure: () => [
      hitSegOv((p) => [p.A, p.B], 'baza AB', popBazaPar),
      hitSegOv((p) => [p.A, p.D], 'latura AD', popLaturaOblica),
      hitSegOv((p) => [p.D, foot(p)], 'înălțimea DH', popInaltimePar),
    ],
    figureHint: 'Apasă pe AB, pe AD sau pe înălțime ca să afli ce e fiecare.',
    scene: parking,
  },
};
