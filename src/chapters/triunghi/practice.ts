// Antrenamentul în plus pentru capitolul Triunghiul. Toate numerele sunt calculate de cod.
import type { QuestionGen, ExamGen, LessonDef } from '../../core/types';
import { pt } from '../../core/geometry';
import { isRound, num } from '../../core/format';
import { sketchFig } from '../../core/sketchfig';
import { calc, reasons, scaledTriple } from '../common';
import { unghiBaza, ariaTriunghi } from './formulas';

const feSuma: QuestionGen = {
  id: 'tr-fe-suma',
  make(rng) {
    const a = rng.int(30, 80);
    const b = rng.int(30, 80);
    return {
      type: 'find-error',
      prompt: `<p>Mihai caută al treilea unghi al triunghiului <i>ABC</i>, știind ∢<i>A</i> = ${a}° și ∢<i>B</i> = ${b}°.</p>`,
      steps: [
        `Adun unghiurile cunoscute: ${calc(`${a}° + ${b}° = ${a + b}°`)}`,
        `Scad din suma unghiurilor: ${calc(`∢C = 360° − ${a + b}° = ${360 - a - b}°`)}`,
        `Deci ∢<i>C</i> = ${360 - a - b}°.`,
      ],
      wrongIndex: 1,
      reasons: reasons(
        'Suma unghiurilor unui triunghi e 180°, nu 360°.',
        ['A adunat greșit cele două unghiuri date în problemă.', `${a} + ${b} = ${a + b} e corect.`],
        ['Trebuia să împartă la 3.', 'Unghiurile nu sunt egale. Se scade din suma lor totală.'],
      ),
      explain: `${calc(`∢C = 180° − ${a + b}° = ${180 - a - b}°`)} Se vede și din desen: un unghi de ${360 - a - b}° nici n-ar încăpea într-un triunghi.`,
    };
  },
};

const feIso: QuestionGen = {
  id: 'tr-fe-iso',
  make(rng) {
    const v = 2 * rng.int(15, 60);
    return {
      type: 'find-error',
      prompt: `<p>Ana știe că triunghiul <i>ABC</i> e isoscel cu <i>AB</i> = <i>AC</i> și ∢<i>A</i> = ${v}°. Caută ∢<i>B</i>.</p>`,
      steps: [
        'Unghiurile de la bază sunt egale: ∢<i>B</i> = ∢<i>C</i>.',
        `${calc(`∢B = 180° − ${v}° = ${180 - v}°`)}`,
        `Deci ∢<i>B</i> = ∢<i>C</i> = ${180 - v}°.`,
      ],
      wrongIndex: 1,
      reasons: reasons(
        `Din 180° rămân ${180 - v}° pentru două unghiuri egale. Trebuia împărțit la 2.`,
        ['∢B nu e egal cu ∢C, deci ce rămâne nu se poate împărți în părți egale.', 'Ba da, sunt unghiurile de la baza BC.'],
        ['Trebuia scăzut din 360°.', 'Suma unghiurilor triunghiului e 180°.'],
      ),
      explain: `${calc(`∢B = (180° − ${v}°) : 2 = ${unghiBaza(v)}°`)} Verificare: ${v} + ${unghiBaza(v)} + ${unghiBaza(v)} = 180.`,
    };
  },
};

const fePit: QuestionGen = {
  id: 'tr-fe-pit',
  make(rng) {
    const [a, b, c] = scaledTriple(rng, 20);
    return {
      type: 'find-error',
      prompt: `<p>Radu caută ipotenuza unui triunghi dreptunghic cu catetele de ${a} cm și ${b} cm.</p>`,
      steps: [
        `Scriu teorema lui Pitagora: ${calc('BC² = AB² + AC²')}`,
        `Pun numerele: ${calc(`BC² = ${a * a} + ${b * b} = ${c * c}`)}`,
        `Deci ${calc(`BC = ${c * c} : 2 = ${num((c * c) / 2)} cm`)}`,
      ],
      wrongIndex: 2,
      reasons: reasons(
        'Din BC² se află BC cu radicalul, nu împărțind la 2.',
        ['Pătratele au fost calculate greșit.', `${a}² = ${a * a} și ${b}² = ${b * b}, corect.`],
        ['Teorema e scrisă greșit, cu pătratele puse în ordine inversă.', 'Pentru ipotenuză, BC² = AB² + AC² e corect.'],
      ),
      explain: `${calc(`BC = √${c * c} = ${c} cm`)}`,
    };
  },
};

const multiDr: QuestionGen = {
  id: 'tr-multi-dr',
  make(rng) {
    for (;;) {
      const [a, b, c] = scaledTriple(rng, 25);
      const hA = (a * b) / c;
      if (!isRound(hA, 2)) continue;
      return {
        type: 'multi',
        prompt: `<p>Triunghiul <i>ABC</i> are ∢<i>A</i> = 90°, <i>AB</i> = ${a} cm și <i>AC</i> = ${b} cm. <i>AD</i> e înălțimea dusă pe ipotenuză.</p>`,
        figure: () => {
          const D = pt((b * b * a) / (c * c), (a * a * b) / (c * c));
          return sketchFig({
            pts: { A: pt(0, 0), B: pt(a, 0), C: pt(0, b), D },
            shape: ['A', 'B', 'C'],
            segs: [{ a: 'A', b: 'D', cls: 'aux dashed' }],
            rights: [
              ['A', 'B', 'C'],
              ['D', 'A', 'B'],
            ],
            sides: [
              { a: 'A', b: 'B', t: `${a} cm` },
              { a: 'A', b: 'C', t: `${b} cm` },
            ],
          });
        },
        parts: [
          {
            label: 'a)',
            prompt: 'Află ipotenuza BC.',
            answer: c,
            unit: 'cm',
            mistakes: [{ value: a + b, msg: 'Se adună pătratele catetelor.' }],
            explain: `${calc(`BC² = ${a * a} + ${b * b} = ${c * c}, BC = ${c} cm`)}`,
          },
          {
            label: 'b)',
            prompt: 'Află aria triunghiului.',
            answer: ariaTriunghi(a, b),
            unit: 'cm²',
            mistakes: [{ value: a * b, msg: 'Nu uita împărțirea la 2.' }],
            explain: `${calc(`${a} · ${b} : 2 = ${ariaTriunghi(a, b)} cm²`)}`,
          },
          {
            label: 'c)',
            prompt: 'Află înălțimea AD.',
            answer: hA,
            unit: 'cm',
            mistakes: [
              { value: (a * b) / 2 / c, msg: 'Aria = BC · AD : 2, deci AD = 2 · aria : BC. Ai uitat să dublezi aria.' },
              { value: c / 2, msg: 'Aceasta e mediana din A, nu înălțimea.' },
            ],
            explain: `Aria se scrie și cu ipotenuza ca bază: ${calc(`${c} · AD : 2 = ${ariaTriunghi(a, b)}`)} ${calc(`AD = ${a * b} : ${c} = ${num(hA)} cm`)}`,
          },
        ],
      };
    }
  },
};

const SMALL: [number, number, number][] = [
  [3, 4, 5],
  [4, 3, 5],
  [1.5, 2, 2.5],
  [2, 1.5, 2.5],
  [6, 8, 10],
  [4.5, 6, 7.5],
];

const drawPit: QuestionGen = {
  id: 'tr-draw-pit',
  make(rng) {
    const [a, b, c] = rng.pick(SMALL);
    return {
      type: 'numeric',
      drawFirst: true,
      prompt: `<p>Desenează triunghiul <i>ABC</i> cu ∢<i>A</i> = 90°, <i>AB</i> = ${num(a)} cm și <i>AC</i> = ${num(b)} cm. Măsoară <i>BC</i>, apoi verifică prin calcul.</p>`,
      answer: c,
      unit: 'cm',
      mistakes: [{ value: a + b, msg: 'BC e mai scurtă decât AB + AC. Folosește teorema lui Pitagora.' }],
      explain: `${calc(`BC² = ${num(a * a)} + ${num(b * b)} = ${num(c * c)}`)}${calc(`BC = ${num(c)} cm`)}`,
    };
  },
};

const enIso: ExamGen = {
  id: 'tr-en-iso',
  make(rng) {
    const [x, y, l] = scaledTriple(rng, 25);
    const [p, h] = rng.next() < 0.5 ? [x, y] : [y, x];
    const A = p * h;
    const P = 2 * l + 2 * p;
    return {
      prompt: `<p>Triunghiul isoscel <i>ABC</i> are <i>AB</i> = <i>AC</i> = ${l} cm și <i>BC</i> = ${2 * p} cm. <i>D</i> e mijlocul lui <i>BC</i>.</p>`,
      figure: () =>
        sketchFig({
          pts: { A: pt(p, h), B: pt(0, 0), C: pt(2 * p, 0), D: pt(p, 0) },
          shape: ['A', 'B', 'C'],
          segs: [{ a: 'A', b: 'D', cls: 'aux dashed' }],
          ticks: [
            ['A', 'B', 1],
            ['A', 'C', 1],
          ],
          sides: [
            { a: 'A', b: 'B', t: `${l} cm` },
            { a: 'B', b: 'C', t: `${2 * p} cm`, at: 0.25 },
          ],
        }),
      parts: [
        {
          label: 'a)',
          task: `Arată că <i>AD</i> = ${h} cm.`,
          barem: [
            { text: `Δ<i>ABC</i> isoscel, deci mediana <i>AD</i> e și înălțime: <i>AD</i> ⊥ <i>BC</i>, iar <i>BD</i> = ${p} cm`, points: 1 },
            { text: `În Δ<i>ABD</i>, dreptunghic în <i>D</i>: <i>AD</i>² = ${l}² − ${p}² = ${h * h}, deci <i>AD</i> = ${h} cm`, points: 1 },
          ],
        },
        {
          label: 'b)',
          task: 'Calculează aria și perimetrul triunghiului <i>ABC</i>.',
          barem: [
            { text: `Aria = <i>BC</i> · <i>AD</i> : 2 = ${2 * p} · ${h} : 2`, points: 1 },
            { text: `= ${A} cm²`, points: 1 },
            { text: `Perimetrul = ${l} + ${l} + ${2 * p} = ${P} cm`, points: 1 },
          ],
        },
      ],
      check: { l, p, h, aria: A, P },
    };
  },
};

export const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  'suma-unghiurilor': { findError: [feSuma] },
  'triunghiul-isoscel': { findError: [feIso], exam: [enIso] },
  'teorema-lui-pitagora': { findError: [fePit], multi: [multiDr], draw: [drawPit] },
};
