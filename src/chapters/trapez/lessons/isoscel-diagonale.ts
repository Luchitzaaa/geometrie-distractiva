import type { LessonDef, QuestionGen, ExerciseGen } from '../../../core/types';
import { trapFigure, segOverlay, textOverlay, pathOverlay, mirrorAnim } from '../figure';
import { ticksPath } from '../../../core/svg';
import { lerp, pt } from '../../../core/geometry';
import { cmv, num } from '../../../core/format';
import { TrapScene, shapeVerts, n, calc, pivot, ISO_FULL } from '../kit';
import { sketch } from '../sketch';
import { perimetru } from '../formulas';
import { ISO_DEF } from './isoscel-unghiuri';
import type { Measures } from '../model';

const isIso = (m: Measures) => Math.abs(m.AD - m.BC) < 1e-9;
const approx = (v: number) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '' : '≈ ');

const proof: LessonDef['proof'] = {
  intro: 'Comparăm două triunghiuri care au câte o diagonală drept latură. Folosim cazul LUL și lecția 5.',
  hypothesis: 'Trapez isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>, <i>AD</i> = <i>BC</i>).',
  conclusion: '<i>AC</i> = <i>BD</i>.',
  academic: [
    {
      title: 'Diagonalele trapezului isoscel',
      teorema: 'Diagonalele unui trapez isoscel sunt congruente.',
      ipoteza: '<i>ABCD</i> trapez isoscel, <i>AB</i> ∥ <i>CD</i>, <i>AD</i> = <i>BC</i>.',
      concluzie: '<i>AC</i> = <i>BD</i>.',
      pasi: [
        'În Δ<i>DAB</i> și Δ<i>CBA</i>: <i>AD</i> = <i>BC</i> (ipoteză), [<i>AB</i>] latură comună, ∢<i>DAB</i> ≡ ∢<i>CBA</i> (unghiurile de la baza <i>AB</i>, lecția 5).',
        'Rezultă Δ<i>DAB</i> ≡ Δ<i>CBA</i> (L.U.L.).',
        'Din congruență, laturile corespunzătoare sunt congruente: <i>DB</i> = <i>CA</i>. ∎',
      ],
    },
  ],
  build(variant) {
    const v = shapeVerts('isoscel', variant, 230);
    const T = new TrapScene(v, 'diagonalele trapezului isoscel');
    const axis = (v.A.x + v.B.x) / 2;
    T.seg('AC', v.A, v.C, 'aux', 'aux').seg('BD', v.B, v.D, 'aux', 'aux');
    T.fill('ABD', [v.A, v.B, v.D], 'fill-piece blue');
    T.fill('BAC', [v.B, v.A, v.C], 'fill-piece red');
    T.seg('ABc', v.A, v.B, 'em-line');
    T.ticks('tAD', v.A, v.D, 1).ticks('tBC', v.B, v.C, 1);
    T.arc('aA', v.A, v.D, v.B, 20, 'arc em').arc('aB', v.B, v.A, v.C, 20, 'arc em');
    T.fill('flip', [v.A, v.B, v.D], 'piece-outline');
    T.seg('ACe', v.A, v.C, 'em-line').seg('BDe', v.B, v.D, 'em-line');
    T.ticks('tAC', v.A, v.C, 2, 'mark em').ticks('tBD', v.B, v.D, 2, 'mark em');
    return {
      scene: T.sc,
      steps: [
        {
          text: 'Trapezul isoscel <i>ABCD</i>, cu diagonalele <i>AC</i> și <i>BD</i>.',
          because: "ipoteza e punctul de plecare: scriem ce se dă",
          focus: ['AC','BD'],
          apply: (s, a) => s.show(['AC', 'BD'], a),
        },
        {
          text: 'Uită-te la triunghiul <i>ABD</i> (albastru), care conține diagonala <i>BD</i>…',
          because: "BD este latură a triunghiului ABD",
          focus: ['ABD'],
          apply: (s, a) => s.show(['ABD'], a),
        },
        {
          text: '…și la triunghiul <i>BAC</i> (roșu), care conține diagonala <i>AC</i>.',
          because: "AC este latură a triunghiului BAC",
          focus: ['BAC'],
          apply: (s, a) => {
            s.hide(['ABD']);
            return s.show(['BAC'], a);
          },
        },
        {
          text: 'Au latura <i>AB</i> comună, <i>AD</i> = <i>BC</i> (trapez isoscel) și ∢<i>DAB</i> = ∢<i>CBA</i> (lecția 5). Două laturi și unghiul dintre ele: triunghiurile sunt congruente (cazul LUL).',
          because: "două laturi egale și unghiul dintre ele egal înseamnă triunghiuri congruente (cazul LUL); ∢DAB = ∢CBA din lecția 5",
          focus: ['ABc','aA','aB'],
          apply: (s, a) => {
            s.hide(['BAC']);
            return s.show(['ABc', 'tAD', 'tBC', 'aA', 'aB'], a);
          },
        },
        {
          text: 'Răsturnăm triunghiul <i>ABD</i> peste axa trapezului: ajunge exact peste <i>BAC</i>, iar <i>BD</i> ajunge peste <i>AC</i>.',
          because: "triunghiurile congruente se pot suprapune prin mișcare (doar imaginea)",
          apply: async (s, a) => {
            await s.show(['flip'], a);
            pivot(s.get('flip'), pt(axis, v.A.y));
            await s.move('flip', [{ transform: 'scaleX(1)' }, { transform: 'scaleX(-1)' }], a, 1300);
          },
        },
        {
          text: 'Laturile corespunzătoare din triunghiuri congruente sunt egale, deci <b><i>AC</i> = <i>BD</i></b>.',
          because: "în triunghiuri congruente, laturile corespunzătoare sunt egale (BD și AC sunt opuse unghiurilor egale ∢DAB și ∢CBA)",
          focus: ['ACe','BDe'],
          apply: (s, a) => {
            s.hide(['flip']);
            return s.show(['ACe', 'BDe', 'tAC', 'tBD'], a);
          },
        },
      ],
    };
  },
};

// Exemplul folosește un trapez isoscel cu toate lungimile întregi (căutat în ISO_FULL, nu scris de mână).
const ex = (() => {
  const t = ISO_FULL.find((x) => x.B === 21 && x.b === 11) ?? ISO_FULL[0];
  const P = perimetru(t.B, t.d, t.l);
  return {
    problem: `<p>Trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are <i>AB</i> = ${n(t.B)} cm, <i>AD</i> = ${n(t.l)} cm și diagonala <i>AC</i> = ${n(t.d)} cm. Află perimetrul triunghiului <i>ABD</i>.</p>`,
    figure: () => sketch({ kind: 'isoscel', B: t.B, b: t.b, h: t.h, diagonals: true, equalLegs: true, labels: { AB: `${n(t.B)} cm`, AD: `${n(t.l)}`, AC: `${n(t.d)}`, BD: '?' } }),
    steps: [
      `Triunghiul <i>ABD</i> are laturile <i>AB</i>, <i>AD</i> și <i>BD</i>. Pe <i>BD</i> nu-l știm direct.`,
      `Trapezul e isoscel, deci diagonalele sunt egale: ${calc(`BD = AC = ${n(t.d)} cm`)}`,
      `Perimetrul triunghiului: ${calc(`AB + AD + BD = ${n(t.B)} + ${n(t.l)} + ${n(t.d)} = ${n(P)} cm`)}`,
    ],
    answer: `Răspuns: <span class="mono">P(ABD) = ${n(P)} cm</span>.`,
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'diag-perimetru-bcd',
    make(rng) {
      const t = rng.pick(ISO_FULL);
      const P = perimetru(t.l, t.b, t.d);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are <i>CD</i> = ${n(t.b)} cm, <i>AD</i> = ${n(t.l)} cm și <i>AC</i> = ${n(t.d)} cm. Cât e perimetrul triunghiului <i>BCD</i>?</p>`,
        answer: P,
        unit: 'cm',
        mistakes: [
          { value: perimetru(t.l, t.b), msg: 'Lipsește a treia latură, BD. Ea e egală cu AC.' },
          { value: perimetru(t.B, t.l, t.d), msg: 'Ai luat baza mare. Triunghiul BCD are latura CD, baza mică.' },
        ],
        hints: [
          'Laturile triunghiului BCD sunt BC, CD și BD.',
          'BC = AD, pentru că trapezul e isoscel.',
          `BD = AC = ${n(t.d)} cm, diagonalele fiind egale.`,
        ],
        help: { words: `Trapezul isoscel are laturile neparalele egale și diagonalele egale.`, life: `O poartă în formă de trapez isoscel e simetrică, deci are diagonalele egale.`, steps: [`BC = AD = ${n(t.l)} cm.`, `BD = AC = ${n(t.d)} cm.`, `P = BC + CD + BD = ${n(t.l)} + ${n(t.b)} + ${n(t.d)}.`, `Perimetrul este ${n(P)} cm.`] },
        explain: `<p>${calc(`BC + CD + BD = ${n(t.l)} + ${n(t.b)} + ${n(t.d)} = ${n(P)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'diag-suma',
    make(rng) {
      const d = rng.int(5, 25) + (rng.next() < 0.3 ? 0.5 : 0);
      return {
        type: 'numeric',
        prompt: `<p>Suma diagonalelor unui trapez isoscel e ${n(2 * d)} cm. Cât are diagonala <i>BD</i>?</p>`,
        answer: d,
        unit: 'cm',
        mistakes: [{ value: 2 * d, msg: 'Asta e suma ambelor diagonale. Fiind egale, fiecare e jumătate.' }],
        hints: ['Cum sunt diagonalele unui trapez isoscel, una față de alta?', 'Sunt egale, deci suma lor e de două ori o diagonală.', `BD = ${n(2 * d)} : 2.`],
        help: { words: `La trapezul isoscel, diagonalele sunt egale. Suma lor e de două ori una.`, life: `Două bețe la fel de lungi, puse în X. Împreună au ${n(2 * d)} cm.`, steps: [`Cele două diagonale sunt egale.`, `BD = suma : 2.`, `${n(2 * d)} : 2.`, `BD = ${n(d)} cm.`] },
        explain: `<p>${calc(`BD = ${n(2 * d)} : 2 = ${n(d)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'diag-perimetru-abc',
    make(rng) {
      const t = rng.pick(ISO_FULL);
      const PABD = perimetru(t.B, t.l, t.d);
      return {
        type: 'numeric',
        prompt: `<p>În trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>), triunghiul <i>ABD</i> are perimetrul ${n(PABD)} cm, iar <i>AB</i> = ${n(t.B)} cm și <i>BC</i> = ${n(t.l)} cm. Cât are diagonala <i>AC</i>?</p>`,
        answer: t.d,
        unit: 'cm',
        mistakes: [
          { value: PABD - t.B, msg: 'Din perimetru mai trebuie scăzută și latura AD (= BC).' },
          { value: PABD / 3, msg: 'Triunghiul nu e echilateral, laturile nu sunt egale.' },
        ],
        hints: [
          'P(ABD) = AB + AD + BD.',
          `AD = BC = ${n(t.l)}, deci BD = ${n(PABD)} − ${n(t.B)} − ${n(t.l)}.`,
          'Iar AC = BD, la trapezul isoscel.',
        ],
        help: { words: `Trapezul isoscel are diagonalele egale: AC = BD. Aflăm întâi BD.`, life: `O poartă în formă de trapez isoscel e simetrică, deci diagonalele ei sunt la fel de lungi.`, steps: [`AD = BC = ${n(t.l)} cm.`, `BD = ${n(PABD)} − ${n(t.B)} − ${n(t.l)}.`, `BD = ${n(t.d)} cm.`, `AC = BD = ${n(t.d)} cm.`] },
        explain: `<p>${calc(`BD = ${n(PABD)} − ${n(t.B)} − ${n(t.l)} = ${n(t.d)} cm`)}${calc(`AC = BD = ${n(t.d)} cm`)}</p>`,
      };
    },
  },
];

export const isoDiagQuiz: QuestionGen[] = [
  {
    id: 'diag-oarecare',
    make: () => ({
      type: 'choice',
      prompt: '<p>Diagonalele unui trapez <b>oarecare</b> sunt:</p>',
      options: [
        { text: 'nu neapărat egale', correct: true },
        { text: 'mereu egale', why: 'Doar la trapezul isoscel. Încearcă în desen cu „oarecare”.' },
        { text: 'mereu perpendiculare', why: 'Nu, se pot întâlni sub orice unghi.' },
        { text: 'se înjumătățesc una pe alta', why: 'Asta se întâmplă la paralelogram, nu la trapez.' },
      ],
      explain: 'Egalitatea diagonalelor e o proprietate a trapezului isoscel.',
    }),
  },
  {
    id: 'diag-perimetru',
    make(rng) {
      const t = rng.pick(ISO_FULL);
      const P = perimetru(t.B, t.l, t.d);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are <i>AB</i> = ${n(t.B)} cm, <i>BC</i> = ${n(t.l)} cm și <i>BD</i> = ${n(t.d)} cm. Cât e perimetrul triunghiului <i>ABC</i>?</p>`,
        answer: P,
        unit: 'cm',
        mistakes: [
          { value: perimetru(t.B, t.l), msg: 'Lipsește latura AC. Fiind diagonală la isoscel, AC = BD.' },
          { value: perimetru(t.B, t.l, t.d, t.l), msg: 'Triunghiul are doar trei laturi: AB, BC și AC.' },
        ],
        explain: `<p>${calc(`AC = BD = ${n(t.d)}`)}${calc(`P = ${n(t.B)} + ${n(t.l)} + ${n(t.d)} = ${n(P)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'diag-direct',
    make(rng) {
      const t = rng.pick(ISO_FULL);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul isoscel <i>ABCD</i> are laturile neparalele de ${n(t.l)} cm și diagonala <i>AC</i> = ${n(t.d)} cm. Cât are <i>BD</i>?</p>`,
        figure: () => sketch({ kind: 'isoscel', B: t.B, b: t.b, h: t.h, diagonals: true, equalLegs: true, labels: { AC: `${n(t.d)}`, BD: '?' } }),
        answer: t.d,
        unit: 'cm',
        mistakes: [{ value: t.l, msg: 'Asta e latura neparalelă. Diagonala e egală cu cealaltă diagonală, nu cu o latură.' }],
        explain: `<p>La trapezul isoscel diagonalele sunt egale: BD = AC = ${n(t.d)} cm. Latura neparalelă nu e necesară aici.</p>`,
      };
    },
  },
  {
    id: 'diag-adevarat',
    make: () => ({
      type: 'choice',
      prompt: '<p>Care afirmație e adevărată pentru <b>orice trapez isoscel</b> <i>ABCD</i>?</p>',
      options: [
        { text: 'AC = BD', correct: true },
        { text: 'AC = AD', why: 'O diagonală nu e, în general, egală cu o latură.' },
        { text: 'AC ⊥ BD', why: 'Se poate întâmpla la un anumit trapez, dar nu la toate.' },
        { text: 'AC = AB', why: 'Se poate nimeri la un anumit trapez, dar nu e o regulă.' },
      ],
      explain: 'Diagonalele trapezului isoscel sunt congruente.',
    }),
  },
];

export const isoDiagonale: LessonDef = {
  id: 'isoscel-diagonalele',
  title: 'Trapezul isoscel: diagonalele',
  short: 'AC = BD',
  kind: 'full',
  scope: 'doar la trapezul isoscel',
  statement: `${ISO_DEF}<p>Într-un trapez isoscel, <b>diagonalele sunt egale</b>. Se scrie și <i>AC</i> ≡ <i>BD</i> („congruente”).</p>`,
  formula: 'AC = BD<small>numai dacă AD = BC</small>',
  margin: {
    statement: '≡ se citește „congruent”: segmentele au aceeași lungime.',
    explore: 'Dacă trapezul nu e isoscel, diagonalele au mereu lungimi diferite.',
    proof: 'Aceeași idee ca la lecția 5: triunghiuri care se suprapun prin răsturnare.',
  },
  explore: {
    title: 'Compară cu un trapez oarecare',
    intro: 'Trage de colțuri și compară lungimile diagonalelor. Apoi apasă „oarecare”.',
    mount(host) {
      const fig = trapFigure({
        kind: 'isoscel',
        kindSwitch: ['isoscel', 'oarecare'],
        // diagonala AC se răstoarnă peste axă și cade exact pe BD
        afterIntro: (f) => mirrorAnim(f, (m) => `M${m.v.A.x},${m.v.A.y} L${m.v.C.x},${m.v.C.y}`),
        overlays: [
          pathOverlay((m) => (isIso(m) ? `${ticksPath(m.v.A, m.v.D, 1)} ${ticksPath(m.v.B, m.v.C, 1)}` : ''), 'mark'),
          segOverlay((m) => [m.v.A, m.v.C], 'em-line'),
          segOverlay((m) => [m.v.B, m.v.D], 'ink-line'),
          textOverlay((m) => ({ p: lerp(m.v.A, m.v.C, 0.22), t: `${approx(m.AC)}${cmv(m.AC)}` }), 'lbl val em'),
          textOverlay((m) => ({ p: lerp(m.v.B, m.v.D, 0.22), t: `${approx(m.BD)}${cmv(m.BD)}` }), 'lbl val'),
        ],
        readout: (m) => [
          { label: 'AC', value: `${approx(m.AC)}${cmv(m.AC)}`, em: true },
          { label: 'BD', value: `${approx(m.BD)}${cmv(m.BD)}` },
        ],
        check: (m) =>
          isIso(m)
            ? 'Laturile neparalele sunt egale, iar diagonalele la fel.'
            : Math.abs(m.AC - m.BD) < 0.005
              ? 'Diagonalele au ieșit egale: uită-te la laturi, ai obținut un trapez isoscel.'
              : `Trapez oarecare: diagonalele diferă cu ${num(Math.abs(m.AC - m.BD))} cm.`,
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'ABCD e trapez și AC = 8 cm, deci BD = 8 cm.',
      why: 'Diagonalele sunt sigur egale la trapezul isoscel. Aici enunțul nu spune că e isoscel.',
      right: 'Dacă AD = BC, atunci BD = AC = 8 cm.',
    },
    {
      wrong: 'Diagonalele se taie în O și AC = 8 cm, deci AO = OC = 4 cm.',
      why: 'Diagonalele se înjumătățesc la paralelogram. La trapez, O e mai aproape de baza mică.',
      right: 'AO și OC sunt diferite. La trapezul isoscel avem AO = BO și OC = OD.',
    },
    {
      wrong: 'AC = BD = 8 cm, deci și AD = 8 cm.',
      why: 'AD e latură, alt segment decât diagonalele.',
      right: 'Egale sunt AC cu BD și, separat, AD cu BC.',
    },
  ],
  exercises,
  quiz: isoDiagQuiz,
};
