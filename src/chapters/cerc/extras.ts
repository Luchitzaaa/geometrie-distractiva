// Adăugirile lecțiilor despre cerc: termeni, „de ce?” la pași, legături, desen apăsabil și scene.
import type { LessonLink } from '../../core/types';
import type { Extra } from '../add-extras';
import { hitSegOv, type Points } from '../../core/dragfig';
import { add, mid, perp, scale, sub, unit, type Pt } from '../../core/geometry';
import { popRaza, popCoarda, popDistanta, popLaturaInscris, popTangenta } from './popups';
import { clock, goal, wheel } from './scenes';

const at = (lesson: string, why: string, chapter = 'cerc'): LessonLink => ({ chapter, lesson, why: `: ${why}` });

const radius = (x: string) => hitSegOv((p) => [p.O, p[x]], `raza O${x}`, (p) => popRaza(p, x));
const chord = () => hitSegOv((p) => [p.A, p.B], 'coarda AB', popCoarda);
/** Capetele bucății de tangentă desenate în jurul punctului T. */
const tangentEnds = (p: Points): [Pt, Pt] => {
  const d = perp(unit(sub(p.T, p.O)));
  return [add(p.T, scale(d, -140)), add(p.T, scale(d, 140))];
};

export const CERC_EXTRAS: Record<string, Extra> = {
  'elementele-cercului': {
    terms: [
      ['cerc', 'cerc'],
      ['raza', 'raza'],
      ['coardă', 'coarda'],
      ['diametrul', 'diametru'],
      ['arc', 'arc-de-cerc'],
      ['unghi la centru', 'unghi-la-centru'],
    ],
    proofWhy: [
      'Pornim de la ce știm: două coarde de aceeași lungime.',
      'Toate razele unui cerc sunt egale, din definiție.',
      'Trei perechi de laturi egale: cazul LLL.',
      'Rotirea în jurul centrului păstrează cercul și lungimile.',
      'Unghiurile corespunzătoare ale triunghiurilor congruente sunt egale.',
      'Arcul are măsura unghiului la centru care îl cuprinde.',
    ],
    exampleWhy: ['Diametrul trece prin centru și e format din două raze.', 'Arcul mic are măsura unghiului la centru care îl cuprinde.', 'Cele două arce alcătuiesc împreună tot cercul.'],
    next: [at('unghiul-inscris', 'ce se întâmplă când vârful e pe cerc.'), at('coardele', 'distanța de la centru la o coardă.'), at('lungimea-si-aria-cercului', 'cât măsoară cercul și discul.')],
    figure: () => [radius('A'), radius('B'), chord()],
    figureHint: 'Apasă pe o rază sau pe coarda punctată ca să afli ce e și cât are acum.',
    scene: clock,
  },
  'unghiul-inscris': {
    terms: [
      ['unghi înscris', 'unghi-inscris'],
      ['cerc', 'cerc'],
      ['arcului', 'arc-de-cerc'],
    ],
    proofWhy: [
      'Fixăm ce vrem să arătăm: legătura dintre unghiul de pe cerc și arcul lui.',
      'Diametrul prin P desface unghiul în două părți, mai ușor de calculat.',
      'Razele OA și OP sunt egale, deci unghiurile de la baza lui AP sunt egale.',
      'Unghiul exterior este suma celor două unghiuri care nu stau lângă el.',
      'Unghiul la centru are măsura arcului pe care îl cuprinde.',
      'Aceeași idee, pe cealaltă jumătate a unghiului.',
      'Cele două jumătăți se adună și dau unghiul întreg.',
    ],
    exampleWhy: ['Vârful P este pe cerc, deci unghiul e înscris.', 'Diametrul împarte cercul în două jumătăți egale.', 'Aplicăm regula unghiului înscris pentru un arc de 180°.'],
    needs: [at('elementele-cercului', 'arcul și unghiul la centru.'), at('triunghiul-isoscel', 'razele egale dau triunghiuri isoscele.', 'triunghi'), at('suma-unghiurilor', 'de acolo vine unghiul exterior.', 'triunghi')],
    next: [at('tangenta-la-cerc', 'alte unghiuri drepte în cerc.')],
    figure: () => [
      hitSegOv((p) => [p.P, p.A], 'latura PA', (p) => popLaturaInscris(p, 'A')),
      hitSegOv((p) => [p.P, p.B], 'latura PB', (p) => popLaturaInscris(p, 'B')),
      radius('A'),
    ],
    figureHint: 'Apasă pe o latură a unghiului sau pe raza OA ca să afli ce e.',
    scene: goal,
  },
  coardele: {
    terms: [
      ['cercului', 'cerc'],
      ['coardă', 'coarda'],
      ['mijlocul', 'mijloc'],
      ['raza', 'raza'],
      ['ipotenuză', 'ipotenuza'],
    ],
    proofWhy: [
      'Notăm ce știm și ce vrem să arătăm.',
      'Razele sunt egale, deci apare un triunghi isoscel.',
      'Ipotenuze egale și o catetă comună: triunghiurile dreptunghice sunt congruente.',
      'Oglindirea arată că triunghiurile se suprapun.',
      'Laturile corespunzătoare ale triunghiurilor congruente sunt egale.',
      'Unghiul drept din M ne lasă să folosim teorema lui Pitagora.',
      'Formula rămâne valabilă și când coarda trece prin centru.',
    ],
    exampleWhy: ['Perpendiculara din centru înjumătățește coarda.', 'Raza este latura din fața unghiului drept.', 'Știm ipotenuza și o catetă, deci scădem pătratele.'],
    needs: [at('elementele-cercului', 'ce sunt coarda și raza.'), at('teorema-lui-pitagora', 'legătura dintre rază, distanță și coardă.', 'triunghi')],
    next: [at('coarde-egale-paralele', 'ce au în comun două coarde.'), at('tangenta-la-cerc', 'ce se întâmplă când dreapta doar atinge cercul.')],
    figure: () => [chord(), radius('A'), hitSegOv((p) => [p.O, mid(p.A, p.B)], 'distanța OM', popDistanta)],
    figureHint: 'Apasă pe coardă, pe rază sau pe linia punctată ca să afli ce e.',
  },
  'coarde-egale-paralele': {
    terms: [
      ['cerc', 'cerc'],
      ['coarde', 'coarda'],
    ],
    proofWhy: [
      'Distanța de la centru la o coardă se măsoară pe perpendiculară.',
      'Toate razele unui cerc au aceeași lungime.',
      'Cazul ipotenuză-catetă.',
      'Laturile corespunzătoare ale triunghiurilor congruente sunt egale.',
      'Perpendiculara din centru pe o coardă trece prin mijlocul ei.',
    ],
    exampleWhy: ['Cele patru arce alcătuiesc tot cercul.', 'Arcele cuprinse între coarde paralele sunt egale.', 'Unghiul înscris este jumătate din arcul cuprins.'],
  },
  'tangenta-la-cerc': {
    terms: [
      ['secantă', 'secanta-cerc'],
      ['tangentă', 'tangenta-cerc'],
      ['cerc', 'cerc'],
      ['perpendiculară', 'perpendiculara'],
      ['bisectoarea', 'bisectoare'],
    ],
    proofWhy: [
      'Pornim de la un punct din afara cercului și cele două tangente din el.',
      'Raza dusă în punctul de contact este perpendiculară pe tangentă.',
      'Avem ipotenuza comună și câte o catetă egală.',
      'Oglindirea arată că triunghiurile se suprapun.',
      'Elementele corespunzătoare ale triunghiurilor congruente sunt egale.',
    ],
    exampleWhy: ['În punctul de contact unghiul este drept.', 'PA este catetă, deci scădem pătratul razei.', 'Triunghiurile OAP și OBP sunt congruente (ipotenuză și catetă), deci PA = PB.'],
    needs: [at('elementele-cercului', 'ce este raza.'), at('teorema-lui-pitagora', 'cu ea calculăm lungimea tangentei.', 'triunghi')],
    next: [at('poligoane-regulate', 'figuri cu toate vârfurile pe cerc.')],
    figure: () => [radius('T'), hitSegOv(tangentEnds, 'tangenta în T', popTangenta)],
    figureHint: 'Apasă pe rază sau pe dreapta roșie ca să afli ce e.',
  },
  'poligoane-regulate': {
    terms: [
      ['poligon regulat', 'poligon-regulat'],
      ['cerc', 'cerc'],
      ['unghiul la centru', 'unghi-la-centru'],
    ],
    proofWhy: [
      'Razele duse spre vârfuri împart hexagonul în șase triunghiuri.',
      'Șase unghiuri la centru egale fac împreună 360°.',
      'Razele egale dau un triunghi isoscel, iar suma unghiurilor lui este 180°.',
      'Unghiul din vârf are 60°, iar celelalte două au câte (180° − 60°) : 2 = 60°, deci triunghiul e echilateral.',
      'Fiecare latură a hexagonului este baza unui asemenea triunghi, deci este egală cu raza.',
    ],
    exampleWhy: ['La hexagon, cele șase triunghiuri sunt echilaterale.', 'Împărțim cele 360° la numărul de laturi.', 'Folosim formula unghiului poligonului regulat.'],
    needs: [at('elementele-cercului', 'unghiul la centru.'), at('triunghiul-isoscel', 'triunghiurile cu două raze sunt isoscele.', 'triunghi')],
    next: [at('lungimea-si-aria-cercului', 'cu multe laturi, poligonul seamănă tot mai mult cu un cerc.')],
  },
  'lungimea-si-aria-cercului': {
    terms: [
      ['cerc', 'cerc'],
      ['diametru', 'diametru'],
      ['π', 'numarul-pi'],
      ['disc', 'disc'],
    ],
    proofWhy: [
      'Din definiția lui π: lungimea cercului împărțită la diametru.',
      'Feliile egale umplu discul, fără să se piardă nimic.',
      'Alternându-le, marginile rotunjite ajung sus și jos.',
      'Jumătate dintre arce stau jos, cealaltă jumătate sus.',
      'La felii subțiri, arcele sunt aproape drepte, iar figura aproape dreptunghi.',
    ],
    exampleWhy: ['Lungimea cercului este 2 · π · r.', 'La arie, raza se ridică la pătrat.', 'π nu se poate scrie exact cu zecimale, deci rezultatul exact rămâne cu π.'],
    needs: [at('elementele-cercului', 'raza și diametrul.'), at('aria-paralelogramului', 'feliile rearanjate seamănă cu un paralelogram.', 'paralelogram')],
    figure: () => [radius('A')],
    figureHint: 'Apasă pe rază ca să afli ce e și cât are acum.',
    scene: wheel,
  },
};
