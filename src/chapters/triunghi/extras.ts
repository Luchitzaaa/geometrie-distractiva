// Adăugirile lecțiilor despre triunghi: termeni, „de ce?” la pași, legături, desen apăsabil și scene reale.
import type { LessonLink } from '../../core/types';
import type { Extra } from '../add-extras';
import { hitSegOv, type Ov, type Points } from '../../core/dragfig';
import { mid, pt } from '../../core/geometry';
import { popLatura, popLaturaEgala, popBaza, popIpotenuza, popCateta, popMediana, popBazaArie, popInaltime, popBisectoare } from './popups';
import { hanger, ladder, screen, sail } from './scenes';

const at = (lesson: string, why: string, chapter = 'triunghi'): LessonLink => ({ chapter, lesson, why: `: ${why}` });

const side = (a: string, b: string, c: string): Ov => hitSegOv((p) => [p[a], p[b]], `latura ${a}${b}`, (p) => popLatura(p, a, b, c));
const anySides = (): Ov[] => [side('A', 'B', 'C'), side('B', 'C', 'A'), side('C', 'A', 'B')];
const rightSides = (): Ov[] => [
  hitSegOv((p) => [p.B, p.C], 'ipotenuza BC', popIpotenuza),
  hitSegOv((p) => [p.A, p.B], 'cateta AB', (p) => popCateta(p, 'B')),
  hitSegOv((p) => [p.A, p.C], 'cateta AC', (p) => popCateta(p, 'C')),
];
const foot = (p: Points) => pt(p.A.x, p.B.y);

export const TRIUNGHI_EXTRAS: Record<string, Extra> = {
  'ce-este-triunghiul': {
    terms: [
      ['triunghi', 'triunghi'],
      ['isoscel', 'triunghi-isoscel'],
      ['echilateral', 'triunghi-echilateral'],
      ['ascuțitunghic', 'ascutitunghic'],
      ['dreptunghic', 'triunghi-dreptunghic'],
      ['obtuzunghic', 'obtuzunghic'],
      ['înălțimea', 'inaltime-triunghi'],
      ['mediana', 'mediana'],
      ['bisectoarea', 'bisectoare'],
    ],
    proofWhy: [
      'Spunem întâi ce vrem să arătăm, ca fiecare pas să ducă spre asta.',
      'Latura BC este chiar segmentul dintre B și C, adică drumul drept.',
      'Celelalte două laturi, puse cap la cap, fac un al doilea drum între aceleași puncte.',
      'Punem cele două drumuri întinse unul sub altul, ca lungimile să se poată compara cu ochiul.',
      'Ne sprijinim pe un fapt de bază: dintre toate drumurile care leagă două puncte, segmentul este cel mai scurt.',
    ],
    exampleWhy: [
      'Când clasificăm după laturi, ne uităm câte laturi sunt egale.',
      'După unghiuri, contează cel mai mare unghi.',
      'Verificăm că latura cea mai mare e mai mică decât suma celorlalte două. Pentru celelalte laturi nu mai e nevoie, pentru că ele sunt mai scurte decât cea mare.',
      'Perimetrul adună toate cele trei laturi.',
    ],
    next: [at('suma-unghiurilor', 'cât fac împreună cele trei unghiuri.'), at('triunghiul-isoscel', 'ce se întâmplă când două laturi sunt egale.')],
    figure: anySides,
  },
  'suma-unghiurilor': {
    terms: [
      ['triunghi', 'triunghi'],
      ['unghi exterior', 'unghi-exterior'],
      ['suplementul', 'unghiuri-suplementare'],
    ],
    proofWhy: [
      'Scriem ce vrem să obținem: suma celor trei unghiuri.',
      'Paralela ne dă unghiuri egale cu cele din A și din B, mutate lângă C.',
      'La paralele tăiate de o secantă, unghiurile alterne interne sunt egale. De aceea unghiul din A „ajunge” lângă C.',
      'Același motiv pentru unghiul din B, cu cealaltă secantă, BC.',
      'Trei unghiuri alăturate care umplu o dreaptă au împreună 180°.',
    ],
    exampleWhy: [
      'Știm două unghiuri, iar suma tuturor este 180°.',
      'Unghiul exterior stă pe aceeași dreaptă cu ∢C.',
      'Verificăm cu regula unghiului exterior; dacă iese la fel, calculele sunt bune.',
    ],
    needs: [at('ce-este-triunghiul', 'ce sunt laturile și unghiurile unui triunghi.')],
    next: [at('triunghiul-isoscel', 'cu un unghi știut le afli pe celelalte două.'), at('triunghiul-dreptunghic', 'unghiurile ascuțite au împreună 90°.')],
    figure: anySides,
  },
  'triunghiul-isoscel': {
    terms: [
      ['isoscel', 'triunghi-isoscel'],
      ['bază', 'baza-isoscel'],
      ['Mediana', 'mediana'],
      ['înălțime', 'inaltime-triunghi'],
      ['bisectoare', 'bisectoare'],
      ['echilateral', 'triunghi-echilateral'],
    ],
    proofWhy: [
      'Mediana împarte triunghiul în două bucăți pe care le putem compara.',
      'Avem trei perechi de laturi egale, exact ce cere cazul LLL.',
      'Plierea arată că cele două triunghiuri se suprapun.',
      'În triunghiuri congruente, unghiurile care se suprapun sunt egale.',
      'Două unghiuri egale care fac împreună 180° au fiecare 90°.',
    ],
    exampleWhy: [
      'Întâi aflăm care sunt unghiurile egale: cele opuse laturilor egale.',
      'Din suma de 180° scădem unghiul cunoscut.',
      'Restul se împarte în două părți egale.',
    ],
    needs: [at('suma-unghiurilor', 'suma de 180° dă unghiurile de la bază.')],
    next: [at('triunghiul-dreptunghic', 'un triunghi isoscel cu un unghi de 60° e echilateral. Tăiat în două, arată de ce cateta opusă lui 30° e jumătate din ipotenuză.'), at('isoscel-unghiurile', 'și la trapezul isoscel unghiurile de la baze sunt egale.', 'trapez')],
    figure: () => [
      hitSegOv((p) => [p.A, p.B], 'latura AB', (p) => popLaturaEgala(p, 'A', 'B')),
      hitSegOv((p) => [p.A, p.C], 'latura AC', (p) => popLaturaEgala(p, 'A', 'C')),
      hitSegOv((p) => [p.B, p.C], 'baza BC', popBaza),
      hitSegOv((p) => [p.A, mid(p.B, p.C)], 'bisectoarea AM', popBisectoare),
    ],
    scene: hanger,
  },
  'triunghiul-dreptunghic': {
    terms: [
      ['dreptunghic', 'triunghi-dreptunghic'],
      ['catetele', 'cateta'],
      ['ipotenuza', 'ipotenuza'],
      ['Mediana', 'mediana'],
    ],
    proofWhy: [
      'M este mijlocul ipotenuzei, deci știm deja că BM = MC.',
      'Prelungirea creează un al doilea triunghi, congruent cu primul.',
      'Avem două laturi și unghiul dintre ele: exact cazul LUL.',
      'Unghiurile alterne interne egale arată că dreptele sunt paralele.',
      'Triunghiurile dreptunghice au catetele egale două câte două, deci au și ipotenuzele egale.',
    ],
    exampleWhy: [
      'Mediana pleacă din unghiul drept, deci putem folosi proprietatea ei.',
      'Latura AB stă în fața unghiului de 30°.',
      'Unghiul drept ia 90° din cele 180°.',
    ],
    needs: [at('suma-unghiurilor', 'de acolo vine suma de 90° a unghiurilor ascuțite.'), at('triunghiul-isoscel', 'triunghiul cu MA = MB este isoscel.')],
    next: [at('teorema-lui-pitagora', 'legătura dintre cele trei laturi.'), at('functii-trigonometrice', 'rapoartele laturilor într-un triunghi dreptunghic.', 'relatii-metrice')],
    figure: () => [...rightSides(), hitSegOv((p) => [p.A, mid(p.B, p.C)], 'mediana AM', popMediana)],
    scene: ladder,
  },
  'teorema-lui-pitagora': {
    terms: [
      ['dreptunghic', 'triunghi-dreptunghic'],
      ['ipotenuzei', 'ipotenuza'],
      ['catetelor', 'cateta'],
      ['Reciproca', 'reciproca-pitagora'],
    ],
    proofWhy: [
      'Pătratul mare are aria fixă, oricum am așeza piesele în el.',
      'Notăm aria rămasă liberă în prima așezare, ca s-o comparăm cu alta.',
      'Mutarea nu schimbă ariile triunghiurilor.',
      'În a doua așezare, locul liber se vede ca două pătrate.',
      'Din aceeași arie scădem aceleași patru triunghiuri, deci resturile sunt egale.',
    ],
    exampleWhy: [
      'Se cere ipotenuza, deci adunăm pătratele catetelor.',
      'Se cere o catetă, deci scădem din pătratul ipotenuzei.',
      'O verificare rapidă prinde adunarea făcută în loc de scădere.',
    ],
    needs: [at('triunghiul-dreptunghic', 'ce sunt catetele și ipotenuza.')],
    next: [at('isoscel-proiectia', 'așa afli înălțimea într-un trapez isoscel.', 'trapez'), at('teorema-catetei', 'aici e demonstrația din teorema catetei.', 'relatii-metrice')],
    figure: rightSides,
    scene: screen,
  },
  'aria-triunghiului': {
    terms: [
      ['Aria', 'arie'],
      ['înălțimea', 'inaltime-triunghi'],
      ['catetele', 'cateta'],
    ],
    proofWhy: [
      'Înălțimea împarte problema în două bucăți mai simple.',
      'Pentru dreptunghi știm deja aria.',
      'Rotația nu schimbă aria, iar copia umple exact colțul liber.',
      'Aceeași mișcare în dreapta.',
      'Două suprafețe egale formează dreptunghiul, deci fiecare e jumătate din el.',
    ],
    exampleWhy: [
      'Avem o latură și înălțimea care cade pe ea.',
      'Catetele sunt perpendiculare, deci una poate fi înălțime pentru cealaltă.',
      'Aplicăm aceeași formulă.',
    ],
    needs: [at('ce-este-triunghiul', 'ce este înălțimea.'), at('dreptunghiul', 'aria triunghiului vine din aria dreptunghiului.', 'dreptunghi-patrat')],
    next: [at('aria-si-perimetrul', 'aria trapezului se sprijină pe aceeași idee.', 'trapez'), at('aria-paralelogramului', 'două triunghiuri congruente formează un paralelogram.', 'paralelogram')],
    figure: () => [
      hitSegOv((p) => [p.B, p.C], 'baza BC', popBazaArie),
      side('A', 'B', 'C'),
      side('C', 'A', 'B'),
      hitSegOv((p) => [p.A, foot(p)], 'înălțimea AH', popInaltime),
    ],
    scene: sail,
  },
};
