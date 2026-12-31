import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { distinct } from '../../mistakes';
import { dragFig, segOv, dotOv, pathOv, rightOv } from '../../../core/dragfig';
import { PolyScene, pivotAt } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { mid, pt } from '../../../core/geometry';
import { ticksPath } from '../../../core/svg';
import { approx, num, cuNumar } from '../../../core/format';
import { calc, lenCm, cmText } from '../../common';
import { rectPoints, dragRect, RECT_START } from '../kit';
import { ariaDreptunghi, perimetruDreptunghi } from '../formulas';

const proof: ProofDef = {
  intro: 'Comparăm două triunghiuri dreptunghice care au o latură comună.',
  hypothesis: 'dreptunghiul <i>ABCD</i>; <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
  conclusion: '<i>AC</i> = <i>BD</i> și <i>OA</i> = <i>OB</i> = <i>OC</i> = <i>OD</i>.',
  academic: [
    {
      title: 'Diagonalele dreptunghiului',
      teorema: 'Diagonalele unui dreptunghi sunt congruente și, împreună cu mijlocul lor comun, determină patru segmente congruente.',
      ipoteza: '<i>ABCD</i> dreptunghi; <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
      concluzie: '<i>AC</i> = <i>BD</i>; <i>OA</i> = <i>OB</i> = <i>OC</i> = <i>OD</i>.',
      pasi: [
        '<i>ABCD</i> este paralelogram, deci <i>AD</i> = <i>BC</i> (capitolul Paralelogramul, lecția 1) și diagonalele se înjumătățesc: <i>O</i> este mijlocul lui [<i>AC</i>] și al lui [<i>BD</i>] (lecția 2).',
        'În Δ<i>ABC</i> și Δ<i>BAD</i>: [<i>AB</i>] comună, <i>BC</i> = <i>AD</i>, ∢<i>ABC</i> ≡ ∢<i>BAD</i> (ambele drepte). Rezultă Δ<i>ABC</i> ≡ Δ<i>BAD</i> (C.C.).',
        'Din congruență: <i>AC</i> = <i>BD</i>.',
        '<i>OA</i> = <i>OC</i> = <i>AC</i> : 2 și <i>OB</i> = <i>OD</i> = <i>BD</i> : 2. Cum <i>AC</i> = <i>BD</i>, avem <i>OA</i> = <i>OB</i> = <i>OC</i> = <i>OD</i>. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt dreptunghi',
  build(variant) {
    const { A, B, C, D } = rectPoints(variant);
    const O = mid(A, C);
    const P = new PolyScene({ A, B, C, D }, { shape: ['A', 'B', 'C', 'D'], label: 'diagonalele dreptunghiului' });
    P.right('rA', A, B, D).right('rB', B, C, A).right('rC', C, D, B).right('rD', D, A, C);
    P.fill('t1', [A, B, C], 'fill-piece blue');
    P.fill('t2', [B, A, D], 'fill-piece');
    P.seg('AC', A, C, 'ink-line').seg('BD', B, D, 'ink-line');
    P.ticks('tAD', A, D, 1).ticks('tBC', B, C, 1);
    P.fill('mv', [A, B, C], 'fill-piece blue');
    P.seg('AC2', A, C, 'em-line').seg('BD2', B, D, 'em-line');
    P.point('O', O, 'O', pt(O.x, O.y + 50), 16);
    P.ticks('t1o', A, O, 2, 'mark em').ticks('t2o', O, C, 2, 'mark em').ticks('t3o', B, O, 2, 'mark em').ticks('t4o', O, D, 2, 'mark em');
    pivotAt(P.sc.get('mv'), mid(A, B));
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Dreptunghiul e un paralelogram cu un unghi drept. Unghiurile opuse sunt egale și cele alăturate suplementare, deci <b>toate patru sunt drepte</b>.',
          because: 'un paralelogram cu un unghi drept are toate unghiurile drepte (lecția „Ce sunt dreptunghiul și pătratul”)',
          focus: ['rA', 'rB', 'rC', 'rD'],
          apply: (s, a) => s.show(['rA', 'rB', 'rC', 'rD'], a),
        },
        {
          text: 'Ducem diagonalele și comparăm triunghiurile <i>ABC</i> și <i>BAD</i>: <i>AB</i> e comună, <i>BC</i> = <i>AD</i> (laturi opuse), iar ∢<i>B</i> = ∢<i>A</i> = 90°.',
          because: '<i>AB</i> e comună, <i>BC</i> = <i>AD</i> (laturi opuse în paralelogram, capitolul Paralelogramul, lecția 1), iar unghiurile <i>B</i> și <i>A</i> sunt drepte',
          focus: ['t1', 't2', 'tAD', 'tBC'],
          apply: (s, a) => s.show(['AC', 'BD', 't1', 't2', 'tAD', 'tBC'], a),
        },
        {
          text: 'Deci Δ<i>ABC</i> ≡ Δ<i>BAD</i> (cazul catetă-catetă). Oglindit față de mediatoarea lui <i>AB</i> (dreapta perpendiculară pe <i>AB</i> care trece prin mijlocul lui), primul triunghi cade peste al doilea.',
          because: 'două catete egale, două câte două, dau triunghiuri dreptunghice congruente; oglindirea din animație e doar ilustrare',
          focus: ['t1', 't2'],
          apply: async (s, a) => {
            await s.show(['mv'], a);
            await s.move('mv', [{ transform: 'scale(1, 1)' }, { transform: 'scale(-1, 1)' }], a, 1200);
            s.hide(['mv']);
          },
        },
        {
          text: 'Din congruență: <b><i>AC</i> = <i>BD</i></b>. Diagonalele dreptunghiului sunt egale.',
          because: '<i>AC</i> și <i>BD</i> sunt ipotenuzele triunghiurilor congruente',
          focus: ['AC2', 'BD2'],
          apply: (s, a) => {
            s.hide(['t1', 't2']);
            return s.show(['AC2', 'BD2'], a);
          },
        },
        {
          text: 'Diagonalele se și înjumătățesc (dreptunghiul e paralelogram). Atunci <i>OA</i> = <i>OB</i> = <i>OC</i> = <i>OD</i>: <i>O</i> e la aceeași distanță de toate colțurile.',
          because: 'diagonalele oricărui paralelogram se înjumătățesc (capitolul Paralelogramul, lecția 2): <i>OA</i> = <i>OC</i> = <i>AC</i> : 2 și <i>OB</i> = <i>OD</i> = <i>BD</i> : 2, iar <i>AC</i> = <i>BD</i>',
          focus: ['O-dot', 't1o', 't2o', 't3o', 't4o'],
          apply: (s, a) => s.show(['O-dot', 'O-lbl', 't1o', 't2o', 't3o', 't4o'], a),
        },
      ],
    };
  },
};

const rectSketch = (L: number, l: number, sides: { a: string; b: string; t: string; em?: boolean }[], diag = false) =>
  sketchFig({
    pts: { A: pt(0, 0), B: pt(L, 0), C: pt(L, l), D: pt(0, l) },
    shape: ['A', 'B', 'C', 'D'],
    segs: diag ? [{ a: 'A', b: 'C', cls: 'aux' }, { a: 'B', b: 'D', cls: 'aux' }] : [],
    rights: [['A', 'B', 'D']],
    sides,
  });

const ex = {
  problem: '<p>Dreptunghiul <i>ABCD</i> are <i>AB</i> = 8 cm și <i>BC</i> = 6 cm. Află aria, perimetrul, diagonala <i>AC</i> și <i>OB</i>, unde <i>O</i> e punctul de intersecție al diagonalelor.</p>',
  figure: () => rectSketch(8, 6, [{ a: 'A', b: 'B', t: '8 cm' }, { a: 'B', b: 'C', t: '6 cm' }], true),
  steps: [
    `${calc(`aria = 8 · 6 = ${ariaDreptunghi(8, 6)} cm²`)} ${calc(`P = 2 · (8 + 6) = ${perimetruDreptunghi(8, 6)} cm`)}`,
    `În Δ<i>ABC</i>, dreptunghic în <i>B</i>: ${calc('AC² = 8² + 6² = 100, AC = 10 cm')}`,
    `Diagonalele sunt egale și se înjumătățesc: ${calc('OB = BD : 2 = AC : 2 = 5 cm')}`,
  ],
  answer: 'Răspuns: <span class="mono">48 cm², 28 cm, AC = 10 cm, OB = 5 cm</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'dr-aria',
    make(rng) {
      const L = rng.int(4, 20);
      const l = rng.int(2, L - 1);
      return {
        type: 'numeric',
        prompt: `<p>Un dreptunghi are lungimea de ${L} cm și lățimea de ${l} cm. Cât e aria lui?</p>`,
        answer: ariaDreptunghi(L, l),
        unit: 'cm²',
        mistakes: distinct(ariaDreptunghi(L, l), [
          { value: perimetruDreptunghi(L, l), msg: 'Acesta e perimetrul. Aria e lungimea ori lățimea.' },
          { value: L + l, msg: 'Aria e un produs, nu o sumă.' },
          { value: (L * l) / 2, msg: 'Aria dreptunghiului nu se împarte la 2. Împărțirea la 2 e pentru triunghi.' },
        ]),
        hints: ['Aria dreptunghiului = lungimea · lățimea.', `${L} · ${l}.`],
        help: { words: `Aria dreptunghiului = lungimea · lățimea. Aria măsoară suprafața.`, life: `Numeri plăcile de 1 cm pe 1 cm care acoperă podeaua: ${L} pe fiecare rând, în ${cuNumar(l, 'rânduri')}.`, steps: [`Lungimea e ${L} cm, lățimea ${l} cm.`, `Aria = L · l.`, `${L} · ${l} = ${L * l}.`, `Aria este ${L * l} cm².`] },
        explain: `<p>${calc(`${L} · ${l} = ${L * l} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'dr-latime',
    make(rng) {
      const L = rng.int(4, 20);
      const l = rng.int(2, L - 1);
      const S = L * l;
      return {
        type: 'numeric',
        prompt: `<p>Un dreptunghi are aria de ${S} cm² și lungimea de ${L} cm. Cât e lățimea?</p>`,
        answer: l,
        unit: 'cm',
        mistakes: distinct(l, [
          { value: S - L, msg: 'Aria e lungimea ori lățimea, deci lățimea = aria : lungime.' },
          { value: (2 * S) / L, msg: 'Ai dublat aria. Lățimea = aria : lungimea, fără înmulțire cu 2.' },
        ]),
        hints: ['Aria = L · l.', `${S} = ${L} · l.`, `l = ${S} : ${L}.`],
        help: { words: `Aria = L · l. Cunoști aria și lungimea, cauți lățimea.`, life: `Podeaua are plăci pătrate, ${S} în total. Pe un rând sunt ${L}. Afli câte rânduri sunt.`, steps: [`Aria = L · l, deci ${S} = ${L} · l.`, `l = aria : L.`, `l = ${S} : ${L}.`, `Lățimea are ${l} cm.`] },
        explain: `<p>${calc(`l = ${S} : ${L} = ${l} cm`)}</p>`,
      };
    },
  },
  {
    id: 'dr-latime-p',
    make(rng) {
      const L = rng.int(5, 25);
      const l = rng.int(2, L - 1);
      const P = 2 * (L + l);
      return {
        type: 'numeric',
        prompt: `<p>Un dreptunghi are perimetrul de ${P} cm și lungimea de ${L} cm. Cât e lățimea?</p>`,
        answer: l,
        unit: 'cm',
        mistakes: distinct(l, [
          { value: P - L, msg: 'Lungimea apare de două ori în perimetru.' },
          { value: P - 2 * L, msg: 'Ai scăzut corect lungimile, dar rămân două lățimi. Mai împarți la 2.' },
          { value: P / 2, msg: 'Acesta e semiperimetrul, adică L + l. Scade din el lungimea.' },
        ]),
        hints: ['P = 2 · (L + l).', `L + l = ${P} : 2 = ${P / 2}.`, `l = ${P / 2} − ${L}.`],
        help: { words: `Perimetrul = 2 · (L + l). Jumătate din perimetru e L + l.`, life: `Pui gard în jurul unui teren dreptunghiular. Jumătate din gard acoperă o lungime și o lățime.`, steps: [`Semiperimetrul: ${P} : 2 = ${P / 2} cm.`, `Semiperimetrul = L + l.`, `l = ${P / 2} − ${L}.`, `Lățimea are ${l} cm.`] },
        explain: `<p>${calc(`${P} : 2 = ${P / 2}`)}${calc(`l = ${P / 2} − ${L} = ${l} cm`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'dr-q-aria',
    make(rng) {
      const L = rng.int(3, 15);
      const l = rng.int(2, 12);
      return {
        type: 'numeric',
        prompt: `<p>Dreptunghiul <i>ABCD</i> are <i>AB</i> = ${L} cm și <i>AD</i> = ${l} cm. Cât e aria?</p>`,
        figure: () => rectSketch(L, l, [{ a: 'A', b: 'B', t: `${L} cm` }, { a: 'A', b: 'D', t: `${l} cm` }]),
        answer: L * l,
        unit: 'cm²',
        mistakes: distinct(L * l, [{ value: 2 * (L + l), msg: 'Acesta e perimetrul.' }]),
        explain: `<p>${calc(`${L} · ${l} = ${L * l} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'dr-q-p',
    make(rng) {
      const L = rng.int(3, 15);
      const l = rng.int(2, 12);
      return {
        type: 'numeric',
        prompt: `<p>Un dreptunghi are laturile de ${L} cm și ${l} cm. Cât e perimetrul?</p>`,
        answer: 2 * (L + l),
        unit: 'cm',
        mistakes: distinct(2 * (L + l), [
          { value: L + l, msg: 'Fiecare latură apare de două ori.' },
          { value: L * l, msg: 'Aceasta e aria.' },
        ]),
        explain: `<p>${calc(`2 · (${L} + ${l}) = ${2 * (L + l)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'dr-q-oa',
    make(rng) {
      const bd = 2 * rng.int(3, 15);
      return {
        type: 'numeric',
        prompt: `<p>În dreptunghiul <i>ABCD</i>, diagonala <i>BD</i> are ${bd} cm, iar diagonalele se taie în <i>O</i>. Cât are <i>OA</i>?</p>`,
        answer: bd / 2,
        unit: 'cm',
        mistakes: [{ value: bd, msg: 'OA e jumătate din AC, iar AC = BD.' }],
        explain: `<p>Diagonalele sunt egale și se înjumătățesc: ${calc(`OA = AC : 2 = BD : 2 = ${bd / 2} cm`)}</p>`,
      };
    },
  },
  {
    id: 'dr-q-diag',
    make: () => ({
      type: 'choice',
      prompt: '<p>Ce au diagonalele <b>oricărui</b> dreptunghi?</p>',
      options: [
        { text: 'sunt egale și se înjumătățesc', correct: true },
        { text: 'sunt perpendiculare', why: 'La dreptunghi, diagonalele sunt perpendiculare doar dacă el e pătrat.' },
        { text: 'sunt bisectoare ale unghiurilor', why: 'Doar la pătrat diagonala împarte unghiul drept în două unghiuri de 45°.' },
        { text: 'sunt egale cu laturile', why: 'Diagonala e ipotenuză în triunghiul format cu două laturi, deci e mai lungă decât ele.' },
      ],
      explain: 'Ca la orice paralelogram, diagonalele se înjumătățesc; la dreptunghi sunt și egale.',
    }),
  },
];

export const dreptunghiLesson: LessonDef = {
  id: 'dreptunghiul',
  title: 'Dreptunghiul',
  short: 'diagonale egale, aria L · l',
  kind: 'full',
  scope: 'doar la dreptunghi (și la pătrat)',
  statement: `
    <p>Un <b>dreptunghi</b> e un paralelogram cu un unghi drept. Atunci toate unghiurile lui sunt drepte.</p>
    <p>Diagonalele dreptunghiului sunt <b>egale</b> și se înjumătățesc.</p>
    <p>Aria e <b>lungimea ori lățimea</b>, iar perimetrul e <b>2 · (L + l)</b>.</p>`,
  formula: 'AC = BD<br>A = L · l, P = 2 · (L + l)',
  margin: {
    statement: 'Și invers: un paralelogram cu diagonale egale e dreptunghi.',
    explore: 'Cele patru jumătăți de diagonală sunt mereu egale.',
    pitfalls: 'cm pentru perimetru, cm² pentru arie.',
  },
  explore: {
    title: 'Încearcă pe orice dreptunghi',
    intro: 'Trage de colțul <i>C</i>. Celelalte colțuri se așază singure.',
    mount(host) {
      const O = (p: Record<string, { x: number; y: number }>) => mid(p.A, p.C);
      const fig = dragFig({
        start: RECT_START,
        movable: ['C'],
        drag: dragRect,
        shape: ['A', 'B', 'C', 'D'],
        overlays: [
          rightOv('A', 'B', 'D'),
          segOv((p) => [p.A, p.C], 'ink-line'),
          segOv((p) => [p.B, p.D], 'ink-line'),
          dotOv(O, 'O', pt(0, 18)),
          pathOv((p) => [ticksPath(p.A, O(p), 2), ticksPath(O(p), p.C, 2), ticksPath(p.B, O(p), 2), ticksPath(O(p), p.D, 2)].join(' '), 'mark em'),
        ],
        readout: (p) => {
          const L = lenCm(p.A, p.B);
          const l = lenCm(p.B, p.C);
          return [
            { label: 'L și l', value: `${approx(L)} cm și ${approx(l)} cm` },
            { label: 'aria', value: `${approx(L * l)} cm²` },
            { label: 'perimetrul', value: `${num(2 * (L + l))} cm` },
            { label: 'AC = BD', value: cmText(lenCm(p.A, p.C)), em: true },
          ];
        },
        check: () => 'Diagonalele sunt mereu egale. Valorile cu ≈ sunt rotunjite.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Diagonalele dreptunghiului',
      ipoteza: 'dreptunghiul <i>ABCD</i>, <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
      concluzie: '<i>AC</i> = <i>BD</i> și <i>OA</i> = <i>OB</i> = <i>OC</i> = <i>OD</i>.',
      pasi: [
        'Δ<i>ABC</i> ≡ Δ<i>BAD</i> (catetă-catetă): <i>AB</i> comună, <i>BC</i> = <i>AD</i>, ∢<i>B</i> = ∢<i>A</i> = 90°.',
        'Deci <i>AC</i> = <i>BD</i> (ipotenuze).',
        'Diagonalele se înjumătățesc: <i>OA</i> = <i>OC</i> = <i>AC</i> : 2, <i>OB</i> = <i>OD</i> = <i>BD</i> : 2.',
        'Cum <i>AC</i> = <i>BD</i>, rezultă <i>OA</i> = <i>OB</i> = <i>OC</i> = <i>OD</i>.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'Dreptunghi cu laturile de 8 cm și 6 cm: aria = 2 · (8 + 6) = 28 cm².',
      why: '2 · (8 + 6) este perimetrul: lungimea gardului, nu suprafața.',
      right: 'Aria = 8 · 6 = 48 cm².',
    },
    {
      wrong: 'Diagonala AC = 10 cm, deci OA = 10 cm.',
      why: 'O este mijlocul diagonalei, nu capătul ei.',
      right: 'OA = 10 : 2 = 5 cm.',
    },
    {
      wrong: 'Dreptunghiul de 8 cm și 6 cm are diagonalele perpendiculare.',
      why: 'La dreptunghi diagonalele sunt perpendiculare doar dacă el este pătrat.',
      right: 'Știm sigur că AC = BD = 10 cm. Perpendiculare ar fi dacă laturile ar fi egale.',
    },
  ],
  exercises,
  quiz,
};
