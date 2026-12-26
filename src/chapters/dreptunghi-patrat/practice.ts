// Antrenamentul în plus pentru capitolul Dreptunghiul și pătratul. Toate numerele sunt calculate de cod.
import type { QuestionGen, ExamGen, LessonDef } from '../../core/types';
import { pt, mid } from '../../core/geometry';
import { num } from '../../core/format';
import { sketchFig } from '../../core/sketchfig';
import { calc, reasons, scaledTriple } from '../common';

const feDiag: QuestionGen = {
  id: 'dp-fe-diag',
  make(rng) {
    const ac = 2 * rng.int(4, 15);
    return {
      type: 'find-error',
      prompt: `<p>Dreptunghiul <i>ABCD</i> are diagonala <i>AC</i> = ${ac} cm. Diagonalele se taie în <i>O</i>. Ioana caută <i>OB</i>.</p>`,
      steps: [
        'Dreptunghiul e paralelogram, deci diagonalele se înjumătățesc.',
        `Diagonalele dreptunghiului sunt egale: ${calc(`BD = AC = ${ac} cm`)}`,
        `${calc(`OB = BD = ${ac} cm`)}`,
      ],
      wrongIndex: 2,
      reasons: reasons(
        'O e mijlocul lui BD, deci OB e jumătate din BD.',
        ['Diagonalele dreptunghiului nu sunt egale.', 'Ba sunt: asta e chiar proprietatea dreptunghiului.'],
        ['Diagonalele dreptunghiului nu se înjumătățesc una pe alta.', 'Se înjumătățesc la orice paralelogram.'],
      ),
      explain: `${calc(`OB = ${ac} : 2 = ${ac / 2} cm`)}`,
    };
  },
};

const fePat: QuestionGen = {
  id: 'dp-fe-pat',
  make(rng) {
    const d = 2 * rng.int(2, 10);
    return {
      type: 'find-error',
      prompt: `<p>Un pătrat are diagonala de ${d} cm. Matei îi caută aria.</p>`,
      steps: ['Aria pătratului e latura la pătrat.', `Diagonala e ${d} cm, deci ${calc(`aria = ${d}² = ${d * d} cm²`)}`, `Răspuns: ${d * d} cm².`],
      wrongIndex: 1,
      reasons: reasons(
        'A folosit diagonala în locul laturii.',
        ['Aria pătratului nu e latura la pătrat.', 'Este a², dar a e latura, nu diagonala.'],
        ['A calculat greșit pătratul.', `${d}² = ${d * d} e corect.`],
      ),
      explain: `Din diagonală: ${calc(`aria = d² : 2 = ${d * d} : 2 = ${(d * d) / 2} cm²`)}`,
    };
  },
};

const multiDr: QuestionGen = {
  id: 'dp-multi',
  make(rng) {
    const [a, b, c] = scaledTriple(rng, 30);
    const [L, l] = a > b ? [a, b] : [b, a];
    return {
      type: 'multi',
      prompt: `<p>Dreptunghiul <i>ABCD</i> are <i>AB</i> = ${L} cm și <i>BC</i> = ${l} cm. Diagonalele se taie în <i>O</i>.</p>`,
      parts: [
        { label: 'a)', prompt: 'Află aria.', answer: L * l, unit: 'cm²', mistakes: [{ value: 2 * (L + l), msg: 'Acesta e perimetrul.' }], explain: calc(`${L} · ${l} = ${L * l} cm²`) },
        {
          label: 'b)',
          prompt: 'Află diagonala AC.',
          answer: c,
          unit: 'cm',
          mistakes: [{ value: L + l, msg: 'Se adună pătratele laturilor (Pitagora în triunghiul ABC).' }],
          explain: calc(`AC² = ${L * L} + ${l * l} = ${c * c}, AC = ${c} cm`),
        },
        {
          label: 'c)',
          prompt: 'Află perimetrul triunghiului AOB.',
          answer: L + c,
          unit: 'cm',
          mistakes: [{ value: L + 2 * c, msg: 'AO și BO sunt jumătăți de diagonală.' }],
          explain: calc(`AB + AO + BO = ${L} + ${num(c / 2)} + ${num(c / 2)} = ${L + c} cm`),
        },
      ],
    };
  },
};

const DRAW: [number, number, number][] = [
  [4, 3, 5],
  [8, 6, 10],
  [6, 4.5, 7.5],
  [2, 1.5, 2.5],
  [12, 5, 13],
  [12, 9, 15],
  [10, 7.5, 12.5],
];

const drawDr: QuestionGen = {
  id: 'dp-draw',
  make(rng) {
    const [L, l, d] = rng.pick(DRAW);
    return {
      type: 'numeric',
      drawFirst: true,
      prompt: `<p>Desenează dreptunghiul <i>ABCD</i> cu <i>AB</i> = ${num(L)} cm și <i>BC</i> = ${num(l)} cm. Măsoară diagonala <i>AC</i>, apoi verifică prin calcul.</p>`,
      answer: d,
      unit: 'cm',
      mistakes: [{ value: L + l, msg: 'Diagonala e mai scurtă decât AB + BC. Folosește teorema lui Pitagora.' }],
      explain: `${calc(`AC² = ${num(L * L)} + ${num(l * l)} = ${num(d * d)}, AC = ${num(d)} cm`)}`,
    };
  },
};

const enDr: ExamGen = {
  id: 'dp-en',
  make(rng) {
    const [a, b, c] = scaledTriple(rng, 25);
    const [L, l] = a > b ? [a, b] : [b, a];
    const A = pt(0, 0);
    const C = pt(L, l);
    return {
      prompt: `<p>Dreptunghiul <i>ABCD</i> are <i>AB</i> = ${L} cm și <i>AC</i> = ${c} cm. Diagonalele se taie în <i>O</i>.</p>`,
      figure: () =>
        sketchFig({
          pts: { A, B: pt(L, 0), C, D: pt(0, l), O: mid(A, C) },
          shape: ['A', 'B', 'C', 'D'],
          segs: [
            { a: 'A', b: 'C', cls: 'aux' },
            { a: 'B', b: 'D', cls: 'aux' },
          ],
          rights: [['B', 'C', 'A']],
          dots: ['O'],
          sides: [{ a: 'A', b: 'B', t: `${L} cm` }],
        }),
      parts: [
        {
          label: 'a)',
          task: `Arată că <i>BC</i> = ${l} cm.`,
          barem: [
            { text: 'Δ<i>ABC</i> e dreptunghic în <i>B</i>', points: 1 },
            { text: `<i>BC</i>² = <i>AC</i>² − <i>AB</i>² = ${c * c} − ${L * L} = ${l * l}, deci <i>BC</i> = ${l} cm`, points: 1 },
          ],
        },
        {
          label: 'b)',
          task: 'Calculează aria dreptunghiului și perimetrul triunghiului <i>BOC</i>.',
          barem: [
            { text: `Aria = ${L} · ${l} = ${L * l} cm²`, points: 1 },
            { text: `Diagonalele sunt egale și se înjumătățesc: <i>OB</i> = <i>OC</i> = ${num(c / 2)} cm`, points: 1 },
            { text: `P(<i>BOC</i>) = ${l} + ${num(c / 2)} + ${num(c / 2)} = ${l + c} cm`, points: 1 },
          ],
        },
      ],
      check: { L, l, c, aria: L * l, P: l + c },
    };
  },
};

export const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  dreptunghiul: { findError: [feDiag], multi: [multiDr], draw: [drawDr], exam: [enDr] },
  patratul: { findError: [fePat] },
};
