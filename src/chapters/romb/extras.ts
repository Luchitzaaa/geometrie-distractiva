// Adăugirile lecțiilor despre romb: termeni, „de ce?” la pași, legături, desen apăsabil și scene.
import type { LessonLink } from '../../core/types';
import type { Extra } from '../add-extras';
import { hitSegOv, type Ov } from '../../core/dragfig';
import { popLaturaRomb, popDiagonalaRomb, popDiagonalaArie } from './popups';
import { kiteSides, kiteArea } from './scenes';

const at = (lesson: string, why: string, chapter = 'romb'): LessonLink => ({ chapter, lesson, why: `: ${why}` });

const side = (a: string, b: string): Ov => hitSegOv((p) => [p[a], p[b]], `latura ${a}${b}`, (p) => popLaturaRomb(p, a, b));
const diagonals = (pop: typeof popDiagonalaRomb): Ov[] => [
  hitSegOv((p) => [p.A, p.C], 'diagonala AC', (p) => pop(p, 'A')),
  hitSegOv((p) => [p.B, p.D], 'diagonala BD', (p) => pop(p, 'B')),
];

export const ROMB_EXTRAS: Record<string, Extra> = {
  'ce-este-rombul': {
    terms: [
      ['romb', 'romb'],
      ['paralelogram', 'paralelogram'],
      ['laturile opuse', 'laturi-opuse'],
      ['unghiurile opuse', 'unghiuri-opuse'],
      ['diagonalele', 'diagonala'],
      ['pătrat', 'patrat'],
    ],
    proofWhy: [
      'Plecăm de la definiția din enunț.',
      'La paralelogram, laturile opuse sunt egale.',
      'Același lucru pentru cealaltă pereche de laturi opuse.',
      'Segmentele egale cu același segment sunt egale între ele.',
      'Am arătat ce spune enunțul: toate cele patru laturi sunt egale.',
    ],
    exampleWhy: [
      'Perimetrul este de patru ori latura.',
      '∢P este opus lui ∢M, deci au aceeași măsură.',
      '∢N e la celălalt capăt al laturii MN, iar ∢Q la celălalt capăt al laturii MQ. Fiecare face cu ∢M o pereche de unghiuri suplementare.',
      'Suma unghiurilor unui patrulater este 360°.',
    ],
    needs: [at('ce-este-paralelogramul', 'definiția de la care pornim.', 'paralelogram'), at('laturile-si-unghiurile', 'laturile opuse egale.', 'paralelogram')],
    next: [at('diagonalele-rombului', 'ele sunt și perpendiculare, și împart unghiurile în două părți egale.'), at('aria-rombului', 'aria din diagonale.')],
    figure: () => [side('A', 'B'), side('B', 'C'), side('C', 'D'), side('D', 'A')],
  },
  'diagonalele-rombului': {
    terms: [
      ['Diagonalele', 'diagonala'],
      ['paralelogram', 'paralelogram'],
      ['perpendiculare', 'perpendiculara'],
      ['bisectoare', 'bisectoare'],
      ['catetele', 'cateta'],
      ['Ipotenuza', 'ipotenuza'],
    ],
    proofWhy: [
      'Rombul este paralelogram, deci diagonalele lui se înjumătățesc în O.',
      'Trei perechi de laturi egale: cazul LLL.',
      'Oglindirea arată că cele două triunghiuri se suprapun.',
      'Din congruență, ∢AOB = ∢AOD. Ele sunt alăturate pe dreapta BD, deci fac împreună 180° și au câte 90°.',
      'Unghiurile corespunzătoare din triunghiurile congruente sunt egale.',
    ],
    exampleWhy: ['Laturile triunghiului AOB din jurul lui O sunt jumătăți de diagonale.', 'AB este ipotenuza triunghiului AOB.', 'Rombul are patru laturi egale.'],
    needs: [at('diagonalele-paralelogramului', 'diagonalele se înjumătățesc.', 'paralelogram'), at('teorema-lui-pitagora', 'așa aflăm latura.', 'triunghi')],
    next: [at('aria-rombului', 'diagonalele perpendiculare dau formula ariei.')],
    related: [at('patratul', 'pătratul are toate aceste proprietăți.', 'dreptunghi-patrat')],
    figure: () => diagonals(popDiagonalaRomb),
    figureHint: 'Apasă pe o diagonală ca să afli ce e și cât are acum.',
    scene: kiteSides,
  },
  'aria-rombului': {
    terms: [
      ['Aria', 'arie'],
      ['diagonalelor', 'diagonala'],
      ['paralelogram', 'paralelogram'],
      ['înălțimea', 'inaltime-paralelogram'],
    ],
    proofWhy: [
      'Unghiul drept dintre diagonale este cheia demonstrației.',
      'La dreptunghi știm să calculăm aria.',
      'Comparăm rombul cu ce rămâne în afara lui.',
      'O rotire nu schimbă aria unui triunghi.',
      'Două părți egale fac dreptunghiul, deci rombul este una dintre ele.',
    ],
    exampleWhy: ['Formula cu diagonale cere ca ele să fie perpendiculare.', 'Înlocuim lungimile în formulă.', 'Rombul trebuie să iasă jumătate din dreptunghi.'],
    needs: [at('diagonalele-rombului', 'diagonalele sunt perpendiculare.'), at('aria-paralelogramului', 'formula cu latura și înălțimea.', 'paralelogram')],
    next: [at('aria-si-perimetrul', 'și trapezul are formula lui de arie.', 'trapez')],
    related: [at('patratul', 'la pătrat formula devine d² : 2.', 'dreptunghi-patrat')],
    figure: () => diagonals(popDiagonalaArie),
    figureHint: 'Apasă pe o diagonală ca să afli ce rol are în arie.',
    scene: kiteArea,
  },
};
