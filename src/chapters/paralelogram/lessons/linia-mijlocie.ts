import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, dotOv, pathOv } from '../../../core/dragfig';
import { PolyScene, pivotAt, rot } from '../../../core/polyscene';
import { sketchFig, type SideLabel } from '../../../core/sketchfig';
import { type Pt, mid, pt } from '../../../core/geometry';
import { ticksPath } from '../../../core/svg';
import { num } from '../../../core/format';
import { calc, dragTriangle, lenCm, cmText } from '../../common';
import { linieMijlocieTri } from '../formulas';
import { figLiniaMijlocie, figMNparalel, figTriunghiMijloace } from '../figs';

const TRIS: [Pt, Pt, Pt][] = [
  [pt(160, 50), pt(50, 235), pt(320, 235)],
  [pt(110, 45), pt(40, 235), pt(330, 235)],
  [pt(220, 60), pt(60, 235), pt(300, 235)],
  [pt(190, 70), pt(70, 235), pt(310, 235)],
];

const proof: ProofDef = {
  intro: 'Prelungim linia mijlocie până la dublul ei și găsim un paralelogram.',
  hypothesis: 'Δ<i>ABC</i>; <i>M</i> mijlocul lui <i>AB</i>, <i>N</i> mijlocul lui <i>AC</i>.',
  conclusion: '<i>MN</i> ∥ <i>BC</i> și <i>MN</i> = <i>BC</i> : 2.',
  academic: [
    {
      title: 'Linia mijlocie în triunghi',
      teorema: 'Linia mijlocie a unui triunghi este paralelă cu a treia latură și are jumătate din lungimea ei.',
      ipoteza: 'Δ<i>ABC</i>; <i>M</i> mijlocul lui [<i>AB</i>], <i>N</i> mijlocul lui [<i>AC</i>].',
      concluzie: '<i>MN</i> ∥ <i>BC</i>; <i>MN</i> = <i>BC</i> : 2.',
      pasi: [
        'Fie <i>P</i> pe semidreapta [<i>MN</i>, cu <i>N</i> între <i>M</i> și <i>P</i> și <i>NP</i> = <i>MN</i>.',
        'În Δ<i>AMN</i> și Δ<i>CPN</i>: <i>AN</i> = <i>CN</i> (<i>N</i> mijlocul lui [<i>AC</i>]), <i>MN</i> = <i>PN</i> (construcție), ∢<i>ANM</i> ≡ ∢<i>CNP</i> (opuse la vârf). Rezultă Δ<i>AMN</i> ≡ Δ<i>CPN</i> (L.U.L.).',
        'Deci <i>CP</i> = <i>AM</i> = <i>MB</i> și ∢<i>NCP</i> ≡ ∢<i>NAM</i>. <i>M</i> și <i>P</i> sunt de o parte și de alta a dreptei <i>AC</i> (<i>N</i> ∈ <i>AC</i>, între ele), deci aceste unghiuri sunt alterne interne pentru dreptele <i>AB</i> și <i>CP</i> cu secanta <i>AC</i>: <i>CP</i> ∥ <i>AB</i>.',
        'Triunghiurile fiind congruente prin simetria față de <i>N</i>, <i>CP</i> este simetricul lui <i>AM</i> față de <i>N</i>, deci <i>CP</i> și <i>MB</i> au sensuri opuse. Cu <i>MB</i> ∥ <i>CP</i> și <i>MB</i> = <i>CP</i>, patrulaterul <i>MBCP</i> este paralelogram.',
        'Rezultă <i>MP</i> ∥ <i>BC</i> și <i>MP</i> = <i>BC</i>. Cum <i>MN</i> = <i>MP</i> : 2: <i>MN</i> ∥ <i>BC</i> și <i>MN</i> = <i>BC</i> : 2. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt triunghi',
  build(variant) {
    const [A, B, C] = TRIS[variant % TRIS.length];
    const M = mid(A, B);
    const N = mid(A, C);
    const Pp = pt(2 * N.x - M.x, 2 * N.y - M.y);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'linia mijlocie în triunghi' });
    P.point('M', M, 'M', C, 16).point('N', N, 'N', B, 16);
    P.seg('MN', M, N, 'em-line');
    P.ticks('tAM', A, M, 1).ticks('tMB', M, B, 1).ticks('tAN', A, N, 2).ticks('tNC', N, C, 2);
    P.seg('NP', N, Pp, 'aux dashed', 'aux');
    P.point('P', Pp, 'P', N, 16);
    P.fill('t1', [A, M, N], 'fill-piece blue');
    P.fill('mv', [A, M, N], 'fill-piece blue');
    P.fill('t2', [C, Pp, N], 'fill-piece blue');
    P.seg('CP', C, Pp, 'ink-line');
    P.fill('par', [M, B, C, Pp], 'fill-piece');
    P.seg('MP', M, Pp, 'em-line');
    pivotAt(P.sc.get('mv'), N);
    return {
      scene: P.sc,
      steps: [
        {
          text: '<i>M</i> e mijlocul lui <i>AB</i>, iar <i>N</i> e mijlocul lui <i>AC</i>. Segmentul <i>MN</i> e o linie mijlocie. Vrem: <i>MN</i> ∥ <i>BC</i> și <i>MN</i> = <i>BC</i> : 2.',
          because: 'ipoteza ne spune ce puncte avem și ce vrem să arătăm',
          focus: ['M-dot', 'N-dot', 'MN'],
          apply: (s, a) => s.show(['M-dot', 'M-lbl', 'N-dot', 'N-lbl', 'MN', 'tAM', 'tMB', 'tAN', 'tNC'], a),
        },
        {
          text: 'Prelungim <i>MN</i> dincolo de <i>N</i> cu <i>NP</i> = <i>MN</i>.',
          because: 'e o construcție ajutătoare: ne dă un triunghi congruent cu Δ<i>AMN</i>',
          focus: ['NP', 'P-dot'],
          apply: (s, a) => s.show(['NP', 'P-dot', 'P-lbl'], a),
        },
        {
          text: 'Δ<i>AMN</i> ≡ Δ<i>CPN</i> (cazul LUL): <i>AN</i> = <i>NC</i>, <i>MN</i> = <i>NP</i>, iar unghiurile din <i>N</i> sunt opuse la vârf. Rotit cu 180° în jurul lui <i>N</i>, primul triunghi cade peste al doilea.',
          because: 'două laturi egale și unghiul dintre ele, egal, dau triunghiuri congruente (cazul LUL); unghiurile opuse la vârf sunt egale',
          focus: ['t1', 't2'],
          apply: async (s, a) => {
            await s.show(['t1', 'mv'], a);
            await s.move('mv', rot(180), a, 1200);
            s.hide(['mv']);
            await s.show(['t2'], false);
          },
        },
        {
          text: 'Din congruență, <i>CP</i> = <i>AM</i> = <i>MB</i>, iar ∢<i>NCP</i> = ∢<i>NAM</i>. Acestea sunt alterne interne, deci <i>CP</i> ∥ <i>AB</i>.',
          because: 'în triunghiuri congruente, laturile și unghiurile corespondente sunt egale; <i>M</i> și <i>P</i> sunt de o parte și de alta a lui <i>AC</i>, deci alternele interne egale dau <i>CP</i> ∥ <i>AB</i>',
          focus: ['CP'],
          apply: (s, a) => {
            s.hide(['t1', 't2']);
            return s.show(['CP'], a);
          },
        },
        {
          text: 'Patrulaterul <i>MBCP</i> are <i>MB</i> ∥ <i>CP</i> și <i>MB</i> = <i>CP</i>, deci e paralelogram. Atunci <i>MP</i> ∥ <i>BC</i> și <i>MP</i> = <i>BC</i>. Cum <i>MN</i> e jumătate din <i>MP</i>: <b><i>MN</i> ∥ <i>BC</i> și <i>MN</i> = <i>BC</i> : 2</b>.',
          because: '<i>CP</i> e simetricul lui <i>AM</i> față de <i>N</i>, deci are sens opus lui <i>MB</i>; un patrulater cu două laturi opuse paralele, egale și de sens opus este paralelogram; apoi <i>MP</i> e latura opusă lui <i>BC</i>, iar <i>N</i> e mijlocul lui <i>MP</i>',
          focus: ['par', 'MP'],
          apply: (s, a) => s.show(['par', 'MP'], a),
        },
      ],
    };
  },
};

const triSketch = (labels: SideLabel[], withMN = true) => {
  const A = pt(3, 5);
  const B = pt(0, 0);
  const C = pt(9, 0);
  return sketchFig({
    pts: { A, B, C, M: mid(A, B), N: mid(A, C) },
    shape: ['A', 'B', 'C'],
    segs: withMN ? [{ a: 'M', b: 'N', cls: 'em-line' }] : [],
    dots: ['M', 'N'],
    ticks: [
      ['A', 'M', 1],
      ['M', 'B', 1],
      ['A', 'N', 2],
      ['N', 'C', 2],
    ],
    sides: labels,
  });
};

const ex = {
  problem: '<p>Triunghiul <i>ABC</i> are <i>AB</i> = 10 cm, <i>AC</i> = 12 cm și <i>BC</i> = 14 cm. <i>M</i> și <i>N</i> sunt mijloacele laturilor <i>AB</i> și <i>AC</i>. Află <i>MN</i> și perimetrul triunghiului <i>AMN</i>.</p>',
  figure: () => triSketch([{ a: 'B', b: 'C', t: '14 cm' }]),
  steps: [
    `<i>MN</i> e linie mijlocie, paralelă cu <i>BC</i>: ${calc(`MN = 14 : 2 = ${linieMijlocieTri(14)} cm`)}`,
    `<i>M</i> și <i>N</i> sunt mijloace: ${calc('AM = 10 : 2 = 5 cm, AN = 12 : 2 = 6 cm')}`,
    `${calc('P(AMN) = 5 + 6 + 7 = 18 cm')}, adică exact jumătate din perimetrul lui <i>ABC</i> (36 cm).`,
  ],
  answer: 'Răspuns: <span class="mono">MN = 7 cm, P(AMN) = 18 cm</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'lmt-mn',
    make(rng) {
      const bc = rng.int(5, 30);
      return {
        type: 'numeric',
        prompt: `<p>În triunghiul <i>ABC</i>, <i>BC</i> = ${bc} cm. <i>M</i> e mijlocul lui <i>AB</i>, iar <i>N</i> e mijlocul lui <i>AC</i>. Cât are <i>MN</i>?</p>`,
        figure: () => figLiniaMijlocie([{ a: 'B', b: 'C', t: `${bc} cm` }, { a: 'M', b: 'N', t: '?', em: true, flip: true }]),
        answer: linieMijlocieTri(bc),
        unit: 'cm',
        mistakes: [
          { value: bc, msg: 'MN e paralelă cu BC, dar e doar jumătate din ea.' },
          { value: 2 * bc, msg: 'Linia mijlocie e mai scurtă decât latura: e jumătate, nu dublu.' },
        ],
        hints: ['MN unește mijloacele a două laturi: e o linie mijlocie.', 'Linia mijlocie e paralelă cu a treia latură (BC) și e jumătate din ea.', `MN = ${bc} : 2.`],
        help: { words: `MN unește mijloacele a două laturi. E linie mijlocie: paralelă cu BC și jumătate din ea.`, life: `Întinzi o panglică între mijloacele a două laturi. Ea e paralelă cu a treia latură și are jumătate din lungimea ei.`, steps: [`MN e linia mijlocie, paralelă cu BC.`, `MN = BC : 2.`, `MN = ${bc} : 2.`, `MN = ${num(bc / 2)} cm.`] },
        explain: `<p>${calc(`MN = ${bc} : 2 = ${num(bc / 2)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'lmt-bc',
    make(rng) {
      const mn = rng.int(3, 15);
      return {
        type: 'numeric',
        prompt: `<p>În triunghiul <i>ABC</i>, <i>M</i> și <i>N</i> sunt mijloacele laturilor <i>AB</i> și <i>AC</i>, iar <i>MN</i> = ${mn} cm. Cât are <i>BC</i>?</p>`,
        figure: () => figLiniaMijlocie([{ a: 'M', b: 'N', t: `${mn} cm`, flip: true }, { a: 'B', b: 'C', t: '?', em: true }]),
        answer: 2 * mn,
        unit: 'cm',
        mistakes: [
          { value: mn / 2, msg: 'BC e latura mare: e dublul liniei mijlocii.' },
          { value: mn, msg: 'MN e jumătate din BC, nu egală cu ea.' },
        ],
        hints: ['MN e linie mijlocie.', 'MN = BC : 2.', `BC = 2 · ${mn}.`],
        help: { words: `MN unește mijloacele laturilor AB și AC. Linia mijlocie e jumătate din BC.`, life: `Întinzi o panglică între mijloacele a două laturi. Ea are jumătate din lungimea celei de-a treia.`, steps: [`MN e linia mijlocie, deci MN = BC : 2.`, `BC = 2 · MN.`, `BC = 2 · ${mn}.`, `BC = ${2 * mn} cm.`] },
        explain: `<p>${calc(`BC = 2 · ${mn} = ${2 * mn} cm`)}</p>`,
      };
    },
  },
  {
    id: 'lmt-perimetru',
    make(rng) {
      for (;;) {
        const a = rng.int(4, 20);
        const b = rng.int(4, 20);
        const c = rng.int(4, 20);
        if (a + b <= c || a + c <= b || b + c <= a) continue;
        return {
          type: 'numeric',
          prompt: `<p>Un triunghi are laturile de ${a} cm, ${b} cm și ${c} cm. Unim mijloacele celor trei laturi. Ce perimetru are triunghiul format?</p>`,
          figure: () => figTriunghiMijloace(a, b, c),
          answer: (a + b + c) / 2,
          unit: 'cm',
          mistakes: [
            { value: a + b + c, msg: 'Acesta e perimetrul triunghiului mare. Fiecare latură a triunghiului mic e jumătate dintr-o latură a lui.' },
            { value: (a + b + c) / 4, msg: 'Fiecare linie mijlocie e jumătate (nu un sfert) din latura paralelă cu ea.' },
          ],
          hints: ['Laturile triunghiului nou sunt cele trei linii mijlocii.', 'Fiecare linie mijlocie e jumătate din latura paralelă cu ea.', `Perimetrul = (${a} + ${b} + ${c}) : 2.`],
          help: { words: `Când unim mijloacele laturilor, obținem trei linii mijlocii.`, life: `Mergi de jur împrejurul triunghiului mic din mijloc. Fiecare latură a lui e jumătate dintr-o latură a triunghiului mare.`, steps: [`Fiecare linie mijlocie e jumătate din latura paralelă cu ea.`, `Perimetrul nou = (${a} + ${b} + ${c}) : 2.`, `${a + b + c} : 2.`, `Perimetrul este ${num((a + b + c) / 2)} cm.`] },
          explain: `<p>${calc(`${a} : 2 + ${b} : 2 + ${c} : 2 = ${num((a + b + c) / 2)} cm`)} E jumătate din perimetrul triunghiului mare.</p>`,
        };
      }
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'lmt-q-mn',
    make(rng) {
      const bc = 2 * rng.int(3, 14);
      return {
        type: 'numeric',
        prompt: `<p><i>M</i> și <i>N</i> sunt mijloacele laturilor <i>AB</i> și <i>AC</i> ale triunghiului <i>ABC</i>, iar <i>BC</i> = ${bc} cm. Cât are <i>MN</i>?</p>`,
        figure: () => triSketch([{ a: 'B', b: 'C', t: `${bc} cm` }, { a: 'M', b: 'N', t: '?', em: true, flip: true }]),
        answer: bc / 2,
        unit: 'cm',
        mistakes: [{ value: bc, msg: 'MN e jumătate din BC.' }],
        explain: `<p>${calc(`MN = ${bc} : 2 = ${bc / 2} cm`)}</p>`,
      };
    },
  },
  {
    id: 'lmt-q-paralel',
    make: () => ({
      type: 'choice',
      prompt: '<p>În triunghiul <i>ABC</i>, <i>M</i> e mijlocul lui <i>AB</i> și <i>N</i> e mijlocul lui <i>BC</i>. Cu ce latură e paralelă <i>MN</i>?</p>',
      figure: () => figMNparalel(),
      options: [
        { text: 'AC', correct: true },
        { text: 'AB', why: 'M e chiar pe AB, deci MN nu poate fi paralelă cu ea.' },
        { text: 'BC', why: 'N e chiar pe BC.' },
        { text: 'cu niciuna', why: 'Linia mijlocie e mereu paralelă cu latura pe care nu stau capetele ei.' },
      ],
      explain: 'M și N sunt pe AB și BC; a treia latură e AC. Linia mijlocie e paralelă cu ea și e jumătate din ea.',
    }),
  },
  {
    id: 'lmt-q-bc',
    make(rng) {
      const mn = rng.int(2, 15);
      return {
        type: 'numeric',
        prompt: `<p>Linia mijlocie <i>MN</i> a triunghiului <i>ABC</i> (<i>M</i> ∈ <i>AB</i>, <i>N</i> ∈ <i>AC</i>) are ${mn} cm. Cât are <i>BC</i>?</p>`,
        figure: () => figLiniaMijlocie([{ a: 'M', b: 'N', t: `${mn} cm`, flip: true }, { a: 'B', b: 'C', t: '?', em: true }]),
        answer: 2 * mn,
        unit: 'cm',
        mistakes: [{ value: mn / 2, msg: 'BC e dublul liniei mijlocii, nu jumătate.' }],
        explain: `<p>${calc(`BC = 2 · ${mn} = ${2 * mn} cm`)}</p>`,
      };
    },
  },
];

export const liniaMijlocieTriLesson: LessonDef = {
  id: 'linia-mijlocie-in-triunghi',
  title: 'Linia mijlocie în triunghi',
  short: 'MN ∥ BC, MN = BC : 2',
  kind: 'full',
  scope: 'orice triunghi',
  statement: `
    <p>Segmentul care unește <b>mijloacele a două laturi</b> ale unui triunghi se numește <b>linie mijlocie</b>.</p>
    <p>Linia mijlocie e <b>paralelă cu a treia latură</b> și are <b>jumătate din lungimea ei</b>.</p>`,
  formula: 'MN ∥ BC, MN = BC : 2',
  margin: {
    statement: 'O găsești în programă la paralelogram, pentru că demonstrația folosește un paralelogram.',
    explore: 'Linia roșie e mereu jumătate din BC, oricum ai trage.',
    pitfalls: 'Un triunghi are trei linii mijlocii.',
  },
  explore: {
    title: 'Încearcă pe orice triunghi',
    intro: 'Trage de vârfuri. <i>M</i> și <i>N</i> rămân la mijlocul laturilor <i>AB</i> și <i>AC</i>.',
    mount(host) {
      const M = (p: Record<string, Pt>) => mid(p.A, p.B);
      const N = (p: Record<string, Pt>) => mid(p.A, p.C);
      const fig = dragFig({
        start: { A: pt(170, 60), B: pt(50, 230), C: pt(340, 230) },
        movable: ['A', 'B', 'C'],
        drag: dragTriangle,
        shape: ['A', 'B', 'C'],
        overlays: [
          segOv((p) => [M(p), N(p)], 'em-line'),
          dotOv(M, 'M', pt(-14, -4)),
          dotOv(N, 'N', pt(14, -4)),
          pathOv((p) => ticksPath(p.A, M(p), 1) + ' ' + ticksPath(M(p), p.B, 1)),
          pathOv((p) => ticksPath(p.A, N(p), 2) + ' ' + ticksPath(N(p), p.C, 2)),
        ],
        readout: (p) => [
          { label: 'MN', value: cmText(lenCm(M(p), N(p))), em: true },
          { label: 'BC', value: cmText(lenCm(p.B, p.C)) },
          { label: 'BC : 2', value: cmText(lenCm(p.B, p.C) / 2) },
        ],
        check: () => '<i>MN</i> rămâne paralelă cu <i>BC</i> și exact jumătate din ea.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Linia mijlocie în triunghi',
      ipoteza: 'Δ<i>ABC</i>, <i>M</i> mijlocul lui <i>AB</i>, <i>N</i> mijlocul lui <i>AC</i>.',
      concluzie: '<i>MN</i> ∥ <i>BC</i> și <i>MN</i> = <i>BC</i> : 2.',
      pasi: [
        'Prelungim <i>MN</i> dincolo de <i>N</i> cu <i>NP</i> = <i>MN</i>.',
        'Δ<i>AMN</i> ≡ Δ<i>CPN</i> (cazul L.U.L.): <i>AN</i> = <i>NC</i>, <i>MN</i> = <i>NP</i>, ∢<i>ANM</i> = ∢<i>CNP</i> (opuse la vârf).',
        'Deci <i>CP</i> = <i>AM</i> = <i>MB</i> și ∢<i>NCP</i> = ∢<i>NAM</i> (alterne interne), așa că <i>CP</i> ∥ <i>AB</i>.',
        '<i>MBCP</i> are <i>MB</i> ∥ <i>CP</i>, <i>MB</i> = <i>CP</i> și laturile de sens opus, deci e paralelogram.',
        'Atunci <i>MP</i> ∥ <i>BC</i> și <i>MP</i> = <i>BC</i>. Cum <i>MN</i> = <i>MP</i> : 2, rezultă <i>MN</i> ∥ <i>BC</i> și <i>MN</i> = <i>BC</i> : 2.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'BC = 14 cm, deci linia mijlocie MN = 14 cm.',
      why: 'Linia mijlocie este paralelă cu latura, dar de două ori mai scurtă.',
      right: 'MN = 14 : 2 = 7 cm.',
    },
    {
      wrong: 'M este mijlocul lui AB și N al lui AC, deci MN ∥ AB.',
      why: 'M stă chiar pe AB. Segmentul MN taie această dreaptă, nu merge alături de ea.',
      right: 'MN ∥ BC, latura pe care nu stau M și N.',
    },
    {
      wrong: 'M este mijlocul lui AB, N este pe AC cu AN = 3 cm și NC = 9 cm, deci MN = BC : 2.',
      why: 'N nu este mijlocul lui AC, deci MN nu este linie mijlocie.',
      right: 'Cu AC = 12 cm, linia mijlocie cere AN = 12 : 2 = 6 cm.',
    },
  ],
  exercises,
  quiz,
};
