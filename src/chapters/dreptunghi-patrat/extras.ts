// Adăugirile lecțiilor despre dreptunghi și pătrat: termeni, „de ce?” la pași, legături, desen apăsabil și scene.
import type { LessonLink } from '../../core/types';
import type { Extra } from '../add-extras';
import { hitSegOv, type Ov } from '../../core/dragfig';
import { popLaturaDr, popDiagonalaDr, popLaturaPatrat, popDiagonalaPatrat } from './popups';
import { frame, park } from './scenes';

const at = (lesson: string, why: string, chapter = 'dreptunghi-patrat'): LessonLink => ({ chapter, lesson, why: `: ${why}` });

const side = (a: string, b: string, c: string, d: string): Ov => hitSegOv((p) => [p[a], p[b]], `latura ${a}${b}`, (p) => popLaturaDr(p, a, b, c, d));

export const DREPTUNGHI_EXTRAS: Record<string, Extra> = {
  'ce-sunt-dreptunghiul-si-patratul': {
    terms: [
      ['dreptunghi', 'dreptunghi'],
      ['paralelogram', 'paralelogram'],
      ['pătrat', 'patrat'],
      ['romb', 'romb'],
      ['lungimea', 'lungime-latime'],
    ],
    proofWhy: [
      'Plecăm de la definiția din enunț.',
      'Unghiurile alăturate unei laturi a paralelogramului fac împreună 180°.',
      'Unghiurile opuse ale paralelogramului sunt egale.',
      'Același motiv, pentru cealaltă pereche de unghiuri opuse.',
      'Am arătat ce spune enunțul: toate cele patru unghiuri sunt drepte.',
    ],
    exampleWhy: [
      'Într-un paralelogram, dacă un unghi e drept, sunt drepte și celelalte trei.',
      'Laturile opuse ale paralelogramului sunt egale.',
      'Un dreptunghi cu toate laturile egale se numește pătrat.',
      'Pătratul are patru laturi egale.',
    ],
    needs: [at('ce-este-paralelogramul', 'definiția de la care pornim.', 'paralelogram'), at('laturile-si-unghiurile', 'unghiurile opuse și cele alăturate.', 'paralelogram')],
    next: [at('dreptunghiul', 'diagonalele, aria și perimetrul.'), at('patratul', 'ce are în plus pătratul.')],
    figure: () => [side('A', 'B', 'C', 'D'), side('B', 'C', 'D', 'A'), side('C', 'D', 'A', 'B'), side('D', 'A', 'B', 'C')],
  },
  dreptunghiul: {
    terms: [
      ['dreptunghi', 'dreptunghi'],
      ['paralelogram', 'paralelogram'],
      ['Diagonalele', 'diagonala'],
      ['Aria', 'arie'],
      ['lungimea', 'lungime-latime'],
      ['perimetrul', 'perimetru'],
    ],
    proofWhy: [
      'Folosim proprietățile paralelogramului, pe care le avem deja.',
      'Fiecare dintre cele două triunghiuri are ca latură câte o diagonală.',
      'Catetele sunt egale două câte două, deci triunghiurile dreptunghice sunt congruente.',
      'Diagonalele sunt laturi corespunzătoare în triunghiurile congruente.',
      'Jumătățile a două segmente egale sunt și ele egale.',
    ],
    exampleWhy: [
      'La arie înmulțim laturile, iar la perimetru adunăm fiecare latură de două ori.',
      'Diagonala este ipotenuza triunghiului ABC.',
      'Diagonalele egale au și jumătăți egale.',
    ],
    needs: [at('diagonalele-paralelogramului', 'diagonalele se înjumătățesc.', 'paralelogram'), at('teorema-lui-pitagora', 'cu ea aflăm lungimea diagonalei.', 'triunghi')],
    next: [at('patratul', 'dreptunghiul cu laturile egale.')],
    related: [at('aria-triunghiului', 'triunghiul dreptunghic este jumătate de dreptunghi.', 'triunghi')],
    figure: () => [
      hitSegOv((p) => [p.A, p.C], 'diagonala AC', (p) => popDiagonalaDr(p, 'A')),
      hitSegOv((p) => [p.B, p.D], 'diagonala BD', (p) => popDiagonalaDr(p, 'B')),
    ],
    figureHint: 'Apasă pe o diagonală ca să afli ce e și cât are acum.',
    scene: frame,
  },
  patratul: {
    terms: [
      ['pătrat', 'patrat'],
      ['dreptunghi', 'dreptunghi'],
      ['Diagonalele', 'diagonala'],
      ['perpendiculare', 'perpendiculara'],
      ['bisectoare', 'bisectoare'],
      ['Aria', 'arie'],
    ],
    proofWhy: [
      'Pornim de la definiție și de la ce moștenește pătratul.',
      'Tot ce are dreptunghiul are și pătratul.',
      'Trei perechi de laturi egale: cazul L.L.L.',
      'Două unghiuri egale care fac împreună 180° au fiecare 90°.',
      'Unghiul de 90° se împarte în două părți egale.',
      'Aria pătratului se adună din patru triunghiuri congruente.',
    ],
    exampleWhy: [
      'La pătrat toate laturile au aceeași lungime.',
      'Diagonala este ipotenuza unui triunghi dreptunghic cu catete egale.',
      'Extragem radicalul și verificăm cu a doua formulă a ariei.',
    ],
    needs: [at('dreptunghiul', 'diagonalele egale vin de acolo.'), at('teorema-lui-pitagora', 'din ea iese lungimea diagonalei.', 'triunghi')],
    next: [at('ce-este-rombul', 'pătratul este și romb.', 'romb')],
    figure: () => [
      hitSegOv((p) => [p.A, p.B], 'latura AB', (p) => popLaturaPatrat(p, 'A', 'B')),
      hitSegOv((p) => [p.B, p.C], 'latura BC', (p) => popLaturaPatrat(p, 'B', 'C')),
      hitSegOv((p) => [p.A, p.C], 'diagonala AC', popDiagonalaPatrat),
    ],
    figureHint: 'Apasă pe o latură sau pe diagonala roșie ca să afli ce e și cât are acum.',
    scene: park,
  },
};
