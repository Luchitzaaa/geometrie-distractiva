import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, dotOv, pathOv } from '../../../core/dragfig';
import { PolyScene, pivotAt, rot } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { mid, pt } from '../../../core/geometry';
import { ticksPath } from '../../../core/svg';
import { num } from '../../../core/format';
import { calc, dragParallelogram, lenCm, cmText } from '../../common';
import { parPoints, PAR_START } from '../kit';
import { jumatateDiagonala } from '../formulas';
import { figParDiag } from '../figs';

const proof: ProofDef = {
  intro: 'Folosim ce știm deja: laturile opuse sunt egale și paralele.',
  hypothesis: 'paralelogramul <i>ABCD</i>; <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
  conclusion: '<i>AO</i> = <i>OC</i> și <i>BO</i> = <i>OD</i>.',
  academic: [
    {
      title: 'Diagonalele paralelogramului se înjumătățesc',
      teorema: 'Diagonalele unui paralelogram se înjumătățesc.',
      ipoteza: '<i>ABCD</i> paralelogram; <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
      concluzie: '<i>AO</i> = <i>OC</i>; <i>BO</i> = <i>OD</i>.',
      pasi: [
        'În Δ<i>AOB</i> și Δ<i>COD</i>: <i>AB</i> = <i>CD</i> (laturi opuse, lecția 1).',
        '<i>AB</i> ∥ <i>CD</i>, secanta <i>AC</i>: ∢<i>OAB</i> ≡ ∢<i>OCD</i>; secanta <i>BD</i>: ∢<i>OBA</i> ≡ ∢<i>ODC</i> (alterne interne; <i>O</i> este între <i>A</i> și <i>C</i>, respectiv între <i>B</i> și <i>D</i>).',
        'Rezultă Δ<i>AOB</i> ≡ Δ<i>COD</i> (U.L.U.).',
        'Din congruență: <i>AO</i> = <i>OC</i> și <i>BO</i> = <i>OD</i>. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt paralelogram',
  build(variant) {
    const { A, B, C, D } = parPoints(variant);
    const O = mid(A, C);
    const P = new PolyScene({ A, B, C, D }, { shape: ['A', 'B', 'C', 'D'], label: 'diagonalele paralelogramului' });
    P.seg('AC', A, C, 'ink-line').seg('BD', B, D, 'ink-line');
    P.point('O', O, 'O', pt(O.x, O.y + 60), 16);
    P.fill('t1', [A, O, B], 'fill-piece blue');
    P.fill('t2', [C, O, D], 'fill-piece');
    P.ticks('tAB', A, B, 1).ticks('tCD', D, C, 1);
    P.arc('a1', A, B, C, 36, 'arc em');
    P.arc('c1', C, D, A, 36, 'arc em');
    P.arc('b1', B, D, A, 30, 'arc', 2);
    P.arc('d1', D, B, C, 30, 'arc', 2);
    P.fill('mv', [A, O, B], 'fill-piece blue');
    P.ticks('tAO', A, O, 1, 'mark em').ticks('tOC', O, C, 1, 'mark em').ticks('tBO', B, O, 2).ticks('tOD', O, D, 2);
    pivotAt(P.sc.get('mv'), O);
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Ducem diagonalele <i>AC</i> și <i>BD</i>. Ele se taie în punctul <i>O</i>. Vrem să arătăm că <i>O</i> e mijlocul amândurora.',
          because: 'ipoteza ne spune ce figură avem și ce trebuie arătat',
          focus: ['AC', 'BD', 'O-dot'],
          apply: (s, a) => s.show(['AC', 'BD', 'O-dot', 'O-lbl'], a),
        },
        {
          text: 'Comparăm triunghiurile <i>AOB</i> și <i>COD</i>. Știm <i>AB</i> = <i>CD</i> (laturi opuse).',
          because: 'laturile opuse ale paralelogramului sunt egale (lecția 1)',
          focus: ['t1', 't2', 'tAB', 'tCD'],
          apply: (s, a) => s.show(['t1', 't2', 'tAB', 'tCD'], a),
        },
        {
          text: '∢<i>OAB</i> = ∢<i>OCD</i> și ∢<i>OBA</i> = ∢<i>ODC</i>: perechi de unghiuri alterne interne, cu <i>AB</i> ∥ <i>CD</i>.',
          because: '<i>AB</i> ∥ <i>CD</i>, tăiate de secantele <i>AC</i> și <i>BD</i>, dau unghiuri alterne interne egale',
          focus: ['a1', 'c1', 'b1', 'd1'],
          apply: (s, a) => s.show(['a1', 'c1', 'b1', 'd1'], a),
        },
        {
          text: 'Deci Δ<i>AOB</i> ≡ Δ<i>COD</i> (cazul ULU). Rotit cu 180° în jurul lui <i>O</i>, primul triunghi cade peste al doilea.',
          because: 'două unghiuri egale și latura dintre ele, egală, dau triunghiuri congruente (cazul ULU)',
          focus: ['t1', 't2'],
          apply: async (s, a) => {
            await s.show(['mv'], a);
            await s.move('mv', rot(180), a, 1200);
            s.hide(['mv']);
          },
        },
        {
          text: 'Din congruență: <b><i>AO</i> = <i>OC</i></b> și <b><i>BO</i> = <i>OD</i></b>. Diagonalele se taie una pe alta în părți egale (se înjumătățesc).',
          because: '<i>AO</i> și <i>OC</i> stau în fața unghiurilor egale ∢<i>OBA</i> și ∢<i>ODC</i>; la fel <i>BO</i> și <i>OD</i>',
          focus: ['tAO', 'tOC', 'tBO', 'tOD'],
          apply: (s, a) => s.show(['tAO', 'tOC', 'tBO', 'tOD'], a),
        },
      ],
    };
  },
};

const parSketch = (labels: { a: string; b: string; t: string; em?: boolean }[]) => {
  const p = { A: pt(0, 0), B: pt(8, 0), D: pt(2.5, 4), C: pt(10.5, 4) };
  return sketchFig({
    pts: { ...p, O: mid(p.A, p.C) },
    shape: ['A', 'B', 'C', 'D'],
    segs: [
      { a: 'A', b: 'C', cls: 'aux' },
      { a: 'B', b: 'D', cls: 'aux' },
    ],
    dots: ['O'],
    sides: labels.map((l) => ({ ...l, d: 10 })),
  });
};

const ex = {
  problem: '<p>În paralelogramul <i>ABCD</i>, diagonalele se taie în <i>O</i>. Știm <i>AC</i> = 12 cm, <i>BD</i> = 8 cm și <i>AB</i> = 7 cm. Află perimetrul triunghiului <i>AOB</i>.</p>',
  figure: () => parSketch([{ a: 'A', b: 'B', t: '7 cm' }]),
  steps: [
    `Diagonalele se înjumătățesc: ${calc('AO = 12 : 2 = 6 cm')}`,
    `${calc('BO = 8 : 2 = 4 cm')}`,
    `${calc('P(AOB) = AB + AO + BO = 7 + 6 + 4 = 17 cm')}`,
  ],
  answer: 'Răspuns: <span class="mono">17 cm</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'par-ao',
    make(rng) {
      const d = rng.int(5, 30);
      return {
        type: 'numeric',
        prompt: `<p>În paralelogramul <i>ABCD</i>, diagonala <i>AC</i> are ${d} cm, iar diagonalele se taie în <i>O</i>. Cât are <i>AO</i>?</p>`,
        figure: () => figParDiag([{ a: 'A', b: 'C', t: `${d} cm`, at: 0.82 }, { a: 'A', b: 'O', t: '?', em: true }]),
        answer: jumatateDiagonala(d),
        unit: 'cm',
        mistakes: [
          { value: d, msg: 'AO e doar o parte din AC: de la A până la punctul de intersecție.' },
          { value: 2 * d, msg: 'AO e jumătate din AC, nu dublul ei.' },
        ],
        hints: ['Ce face punctul O cu diagonala AC?', 'Diagonalele paralelogramului se înjumătățesc: O e mijlocul lui AC.', `AO = ${d} : 2.`],
        help: { words: `Diagonalele paralelogramului se înjumătățesc. O e mijlocul lui AC.`, life: `Două bețe se încrucișează. Punctul în care se întâlnesc e la mijlocul fiecăruia.`, steps: [`O e mijlocul diagonalei AC.`, `AO = AC : 2.`, `AO = ${d} : 2.`, `AO = ${num(d / 2)} cm.`] },
        explain: `<p>${calc(`AO = ${d} : 2 = ${num(d / 2)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'par-bd',
    make(rng) {
      const od = rng.int(3, 15);
      return {
        type: 'numeric',
        prompt: `<p>În paralelogramul <i>ABCD</i>, diagonalele se taie în <i>O</i>, iar <i>OD</i> = ${od} cm. Cât are diagonala <i>BD</i>?</p>`,
        figure: () => figParDiag([{ a: 'O', b: 'D', t: `${od} cm` }, { a: 'B', b: 'D', t: '?', em: true, flip: true, at: 0.12 }]),
        answer: 2 * od,
        unit: 'cm',
        mistakes: [
          { value: od, msg: 'OD e doar jumătate din BD.' },
          { value: od / 2, msg: 'Diagonala e mai lungă decât OD: e dublul lui.' },
        ],
        hints: ['O e mijlocul diagonalei BD.', 'BO = OD.', `BD = 2 · ${od}.`],
        help: { words: `Diagonalele se înjumătățesc. O e mijlocul lui BD.`, life: `Două bețe se încrucișează. Punctul în care se întâlnesc e la mijlocul fiecăruia.`, steps: [`O e mijlocul lui BD, deci BO = OD = ${od} cm.`, `BD = BO + OD.`, `BD = ${od} + ${od}.`, `BD = ${2 * od} cm.`] },
        explain: `<p>${calc(`BD = 2 · ${od} = ${2 * od} cm`)}</p>`,
      };
    },
  },
  {
    id: 'par-p-aob',
    make(rng) {
      const ac = 2 * rng.int(4, 12);
      const bd = 2 * rng.int(3, 10);
      const lo = Math.abs(ac - bd) / 2 + 1;
      const hi = (ac + bd) / 2 - 1;
      const ab = rng.int(Math.ceil(lo), Math.floor(hi));
      return {
        type: 'numeric',
        prompt: `<p>În paralelogramul <i>ABCD</i>, <i>AC</i> = ${ac} cm, <i>BD</i> = ${bd} cm și <i>AB</i> = ${ab} cm. Diagonalele se taie în <i>O</i>. Cât e perimetrul triunghiului <i>AOB</i>?</p>`,
        figure: () => figParDiag([{ a: 'A', b: 'C', t: `${ac} cm`, at: 0.82 }, { a: 'B', b: 'D', t: `${bd} cm`, flip: true, at: 0.12 }, { a: 'A', b: 'B', t: `${ab} cm`, d: 16 }], { aob: true, note: 'P(AOB) = ?' }),
        answer: ab + ac / 2 + bd / 2,
        unit: 'cm',
        mistakes: [
          { value: ab + ac + bd, msg: 'Laturile triunghiului AOB sunt AO și BO, adică jumătăți de diagonale.' },
          { value: ac / 2 + bd / 2, msg: 'Ai uitat latura AB.' },
        ],
        hints: ['Laturile triunghiului AOB sunt AB, AO și BO.', `AO = ${ac} : 2 și BO = ${bd} : 2.`, `P = ${ab} + ${ac / 2} + ${bd / 2}.`],
        help: { words: `Perimetrul triunghiului AOB e AB + AO + BO. O e mijlocul diagonalelor.`, life: `Mergi de jur împrejurul triunghiului AOB și aduni cele trei drumuri.`, steps: [`AO = ${ac} : 2 = ${ac / 2} cm.`, `BO = ${bd} : 2 = ${bd / 2} cm.`, `P = ${ab} + ${ac / 2} + ${bd / 2}.`, `P = ${ab + ac / 2 + bd / 2} cm.`] },
        explain: `<p>${calc(`AO = ${ac / 2} cm, BO = ${bd / 2} cm`)}${calc(`P = ${ab} + ${ac / 2} + ${bd / 2} = ${ab + ac / 2 + bd / 2} cm`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'par-q-ao',
    make(rng) {
      const d = 2 * rng.int(3, 14);
      return {
        type: 'numeric',
        prompt: `<p>Paralelogramul <i>ABCD</i> are diagonala <i>AC</i> = ${d} cm. Diagonalele se taie în <i>O</i>. Cât are <i>OC</i>?</p>`,
        figure: () => parSketch([{ a: 'O', b: 'C', t: '?', em: true }]),
        answer: d / 2,
        unit: 'cm',
        mistakes: [{ value: d, msg: 'OC e jumătate din AC.' }],
        explain: `<p>${calc(`OC = ${d} : 2 = ${d / 2} cm`)}</p>`,
      };
    },
  },
  {
    id: 'par-q-bd',
    make(rng) {
      const bo = rng.int(3, 14);
      return {
        type: 'numeric',
        prompt: `<p>În paralelogramul <i>ABCD</i>, <i>BO</i> = ${bo} cm, unde <i>O</i> e punctul de intersecție al diagonalelor. Cât are <i>BD</i>?</p>`,
        figure: () => figParDiag([{ a: 'B', b: 'O', t: `${bo} cm` }, { a: 'B', b: 'D', t: '?', em: true, flip: true, at: 0.88 }]),
        answer: 2 * bo,
        unit: 'cm',
        mistakes: [{ value: bo, msg: 'BO e jumătate din BD.' }],
        explain: `<p>${calc(`BD = 2 · ${bo} = ${2 * bo} cm`)}</p>`,
      };
    },
  },
  {
    id: 'par-q-diag',
    make: () => ({
      type: 'choice',
      prompt: '<p>Ce știm sigur despre diagonalele <i>AC</i> și <i>BD</i> ale unui paralelogram, care se taie în <i>O</i>?</p>',
      figure: () => figParDiag([]),
      options: [
        { text: 'AO = OC și BO = OD', correct: true },
        { text: 'AC = BD', why: 'Diagonalele egale le are dreptunghiul. La un paralelogram oarecare, una e mai lungă.' },
        { text: 'AC ⊥ BD', why: 'Diagonalele perpendiculare le are rombul.' },
        { text: 'AO = BO și CO = DO', why: 'Asta ar însemna diagonale egale, ca la dreptunghi.' },
      ],
      explain: 'Diagonalele oricărui paralelogram se înjumătățesc: O e mijlocul fiecăreia.',
    }),
  },
];

export const diagonaleLesson: LessonDef = {
  id: 'diagonalele-paralelogramului',
  title: 'Diagonalele paralelogramului',
  short: 'se taie în părți egale',
  kind: 'full',
  scope: 'orice paralelogram',
  statement: `
    <p>Diagonalele unui paralelogram <b>se înjumătățesc</b>: punctul lor de intersecție <i>O</i> e mijlocul fiecăreia.</p>
    <p>Și invers: dacă diagonalele unui patrulater se înjumătățesc, patrulaterul e paralelogram.</p>`,
  formula: 'AO = OC, BO = OD',
  margin: {
    statement: 'O se numește centrul paralelogramului.',
    explore: 'AO și OC rămân egale, oricât de strâmb ar fi paralelogramul.',
    pitfalls: 'Se înjumătățesc, dar nu sunt neapărat egale.',
  },
  explore: {
    title: 'Încearcă pe orice paralelogram',
    intro: 'Trage de <i>A</i>, <i>B</i> sau <i>D</i>. Liniuțele arată părțile egale ale diagonalelor.',
    mount(host) {
      const O = (p: Record<string, { x: number; y: number }>) => mid(p.A, p.C);
      const fig = dragFig({
        start: PAR_START,
        movable: ['A', 'B', 'D'],
        drag: dragParallelogram,
        shape: ['A', 'B', 'C', 'D'],
        overlays: [
          segOv((p) => [p.A, p.C], 'ink-line'),
          segOv((p) => [p.B, p.D], 'ink-line'),
          dotOv(O, 'O', pt(0, 18)),
          pathOv((p) => ticksPath(p.A, O(p), 1) + ' ' + ticksPath(O(p), p.C, 1), 'mark em'),
          pathOv((p) => ticksPath(p.B, O(p), 2) + ' ' + ticksPath(O(p), p.D, 2)),
        ],
        readout: (p) => [
          { label: 'AO și OC', value: `${cmText(lenCm(p.A, O(p)))} și ${cmText(lenCm(O(p), p.C))}`, em: true },
          { label: 'BO și OD', value: `${cmText(lenCm(p.B, O(p)))} și ${cmText(lenCm(O(p), p.D))}` },
        ],
        check: (p) =>
          Math.abs(lenCm(p.A, p.C) - lenCm(p.B, p.D)) < 1e-6
            ? 'Acum diagonalele sunt și egale: paralelogramul tău e dreptunghi.'
            : 'Fiecare diagonală e tăiată în două jumătăți egale. Cele două diagonale au lungimi diferite.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Diagonalele se înjumătățesc',
      ipoteza: 'paralelogramul <i>ABCD</i>, <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
      concluzie: '<i>AO</i> = <i>OC</i> și <i>BO</i> = <i>OD</i>.',
      pasi: [
        '<i>AB</i> = <i>CD</i> (laturi opuse în paralelogram).',
        '∢<i>OAB</i> = ∢<i>OCD</i> și ∢<i>OBA</i> = ∢<i>ODC</i> (alterne interne, <i>AB</i> ∥ <i>CD</i>, secantele <i>AC</i> și <i>BD</i>).',
        'Δ<i>AOB</i> ≡ Δ<i>COD</i> (cazul U.L.U.).',
        'Din congruență: <i>AO</i> = <i>OC</i> și <i>BO</i> = <i>OD</i>.',
      ],
    },
    {
      title: 'Un patrulater cu diagonalele care se înjumătățesc e paralelogram',
      tag: 'reciprocă',
      ipoteza: 'patrulaterul <i>ABCD</i>, <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}, <i>AO</i> = <i>OC</i>, <i>BO</i> = <i>OD</i>',
      concluzie: '<i>ABCD</i> e paralelogram',
      pasi: [
        'Δ<i>AOB</i> ≡ Δ<i>COD</i> (LUL): <i>AO</i> = <i>OC</i>, <i>BO</i> = <i>OD</i>, ∢<i>AOB</i> = ∢<i>COD</i> (opuse la vârf).',
        'Deci ∢<i>OAB</i> = ∢<i>OCD</i>. Sunt alterne interne pentru dreptele <i>AB</i>, <i>CD</i> și secanta <i>AC</i>, așa că <i>AB</i> ∥ <i>CD</i>.',
        'La fel, din Δ<i>AOD</i> ≡ Δ<i>COB</i> (LUL) rezultă <i>AD</i> ∥ <i>BC</i>.',
        'Are laturile opuse paralele, deci <i>ABCD</i> e paralelogram.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'AC = 12 cm, deci și BD = 12 cm.',
      why: 'Diagonalele paralelogramului nu sunt neapărat egale. Sunt egale la dreptunghi.',
      right: 'Din AC = 12 cm aflăm doar jumătățile ei: AO = 12 : 2 = 6 cm.',
    },
    {
      wrong: 'AC = 12 cm, deci AO = 12 cm.',
      why: 'O este mijlocul diagonalei, nu capătul ei.',
      right: 'AO = 12 : 2 = 6 cm.',
    },
    {
      wrong: 'AB = 7 cm, AC = 12 cm, BD = 8 cm, deci perimetrul lui AOB este 7 + 12 + 8 = 27 cm.',
      why: 'Triunghiul AOB are laturile AB, AO și BO, iar AO și BO sunt jumătăți de diagonale, nu diagonalele întregi.',
      right: 'P = 7 + 6 + 4 = 17 cm.',
    },
  ],
  exercises,
  quiz,
};
