import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, pathOv, textOv } from '../../../core/dragfig';
import { PolyScene } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, angleDeg } from '../../../core/geometry';
import { arcPath, bisectorPoint } from '../../../core/svg';
import { calc, arcWithout, arcWithoutD } from '../../common';
import { CO, CR, at, dragOnCircle } from '../kit';
import { unghiInscris } from '../formulas';
import { cpt } from './elemente';

const VARIANTS: [number, number][] = [
  [210, 330],
  [200, 300],
  [230, 320],
  [190, 345],
];

const proof: ProofDef = {
  intro: 'Folosim triunghiul isoscel format de două raze și unghiul exterior al unui triunghi.',
  otherLabel: 'pe alt unghi înscris',
  build(variant) {
    const [a, c] = VARIANTS[variant % VARIANTS.length];
    const O = CO;
    const Pp = at(90);
    const Dd = at(270);
    const A = at(a);
    const C = at(c);
    const S = new PolyScene({ O, P: Pp, A, C, D: Dd }, { circle: { c: 'O', r: CR }, label: 'unghiul înscris', center: O });
    for (const [n, q] of [['P', Pp], ['A', A], ['C', C]] as const) S.point(n, q, n, O, 16);
    S.seg('PA', Pp, A, 'ink-line').seg('PC', Pp, C, 'ink-line');
    S.path('arcAC', arcWithoutD(O, CR, A, C, Pp), 'em-line no-fill');
    S.arc('aP', Pp, A, C, 30, 'arc em');
    S.seg('PD', Pp, Dd, 'aux dashed', 'aux');
    S.point('O', O, 'O', pt(O.x + 30, O.y - 20), 14);
    S.point('D', Dd, 'D', O, 16);
    S.seg('OA', O, A, 'ink-line');
    S.ticks('tOA', O, A, 1).ticks('tOP', O, Pp, 1);
    S.arc('x1', Pp, A, Dd, 40, 'arc');
    S.arc('x2', A, O, Pp, 30, 'arc');
    S.label('lx1', bisectorPoint(Pp, A, Dd, 58), 'x', 'lbl val small');
    S.label('lx2', bisectorPoint(A, O, Pp, 46), 'x', 'lbl val small');
    S.arc('ext', O, A, Dd, 22, 'arc em', 2);
    S.label('l2x', bisectorPoint(O, A, Dd, 38), '2x', 'lbl val small em');
    S.seg('OC', O, C, 'ink-line');
    S.arc('ext2', O, Dd, C, 22, 'arc', 2);
    const arc = arcWithout(O, A, C, Pp);
    S.label('form', pt(200, 272), `∢APC = ${Math.round(arc)}° : 2 = ${Math.round(arc) / 2}°`, 'lbl hand-lbl em');
    return {
      scene: S.sc,
      steps: [
        {
          text: 'Unghiul <i>APC</i> are vârful pe cerc: e un <b>unghi înscris</b>. Arcul dintre laturile lui e <i>AC</i> (cel roșu). Vrem să arătăm că ∢<i>APC</i> = arcul <i>AC</i> : 2.',
          apply: (s, an) => s.show(['P-dot', 'P-lbl', 'A-dot', 'A-lbl', 'C-dot', 'C-lbl', 'PA', 'PC', 'arcAC', 'aP'], an),
        },
        {
          text: 'Ducem diametrul <i>PD</i>, prin centrul <i>O</i>. Dacă <i>O</i> e în interiorul unghiului, <i>PD</i> îl împarte în ∢<i>APD</i> și ∢<i>DPC</i>.',
          apply: (s, an) => s.show(['PD', 'O-dot', 'O-lbl', 'D-dot', 'D-lbl'], an),
        },
        {
          text: 'Ducem raza <i>OA</i>. Δ<i>AOP</i> e isoscel (<i>OA</i> = <i>OP</i>, raze), deci ∢<i>OAP</i> = ∢<i>OPA</i>. Notăm fiecare cu <i>x</i>.',
          apply: (s, an) => s.show(['OA', 'tOA', 'tOP', 'x1', 'x2', 'lx1', 'lx2'], an),
        },
        {
          text: '∢<i>AOD</i> e unghi exterior triunghiului <i>AOP</i>, deci e suma celorlalte două: <i>x</i> + <i>x</i> = 2<i>x</i>. Dar ∢<i>AOD</i> e unghi la centru, egal cu arcul <i>AD</i>. Așa că ∢<i>APD</i> = <i>x</i> = arcul <i>AD</i> : 2.',
          apply: (s, an) => s.show(['ext', 'l2x'], an),
        },
        {
          text: 'La fel, cu raza <i>OC</i>: ∢<i>DPC</i> = arcul <i>DC</i> : 2. Adunând: <b>∢<i>APC</i> = arcul <i>AC</i> : 2</b>.',
          apply: (s, an) => s.show(['OC', 'ext2', 'form'], an),
        },
      ],
    };
  },
};

const inscSketch = (aDeg: number, cDeg: number, label: string, angle: string) => {
  const r = 3;
  return sketchFig({
    pts: { O: pt(0, 0), P: cpt(90, r), A: cpt(aDeg, r), C: cpt(cDeg, r) },
    circle: { c: 'O', r },
    segs: [
      { a: 'P', b: 'A', cls: 'ink-line' },
      { a: 'P', b: 'C', cls: 'ink-line' },
    ],
    angles: [{ v: 'P', a: 'A', b: 'C', t: angle, em: angle === '?' }],
    dots: ['O', 'P', 'A', 'C'],
    notes: [{ at: cpt((aDeg + cDeg) / 2, r + 0.7), t: label, cls: 'lbl val small' }],
    w: 260,
  });
};

const ex = {
  problem: '<p>Punctele <i>A</i>, <i>P</i>, <i>C</i> sunt pe un cerc, iar arcul <i>AC</i> pe care nu stă <i>P</i> are 100°. Cât are ∢<i>APC</i>? Dar un unghi înscris într-un semicerc?</p>',
  figure: () => inscSketch(220, 320, '100°', '?'),
  steps: [
    `Unghiul înscris e jumătate din arc: ${calc(`∢APC = 100° : 2 = ${unghiInscris(100)}°`)}`,
    'Un semicerc are 180°.',
    `Unghiul înscris în semicerc e mereu drept: ${calc('180° : 2 = 90°')}`,
  ],
  answer: 'Răspuns: <span class="mono">50° și 90°</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'insc-din-arc',
    make(rng) {
      const arc = 2 * rng.int(20, 170);
      return {
        type: 'numeric',
        prompt: `<p>Punctele <i>A</i>, <i>B</i>, <i>M</i> sunt pe un cerc. Arcul <i>AB</i> pe care nu stă <i>M</i> are ${arc}°. Cât are ∢<i>AMB</i>?</p>`,
        answer: unghiInscris(arc),
        unit: '°',
        mistakes: [
          { value: arc, msg: 'Așa ar fi unghiul la centru. Unghiul înscris e jumătate din arc.' },
          { value: 2 * arc, msg: 'Unghiul înscris e jumătate din arc, nu dublul lui.' },
          { value: (360 - arc) / 2, msg: 'Ai luat arcul pe care stă M. Arcul cuprins între laturile unghiului e celălalt.' },
        ],
        hints: ['∢AMB are vârful pe cerc: e unghi înscris.', 'Unghiul înscris = arcul dintre laturile lui : 2.', `${arc}° : 2.`],
        explain: `<p>${calc(`∢AMB = ${arc}° : 2 = ${arc / 2}°`)}</p>`,
      };
    },
  },
  {
    id: 'insc-arc-din-unghi',
    make(rng) {
      const u = rng.int(15, 85);
      return {
        type: 'numeric',
        prompt: `<p>Unghiul înscris ∢<i>APB</i> are ${u}°. Cât are arcul <i>AB</i> cuprins între laturile lui?</p>`,
        answer: 2 * u,
        unit: '°',
        mistakes: [
          { value: u / 2, msg: 'Arcul e dublul unghiului înscris, nu jumătatea.' },
          { value: u, msg: 'Arcul e egal cu unghiul la centru, nu cu cel înscris.' },
        ],
        hints: ['Unghiul înscris = arcul : 2.', 'Deci arcul = 2 · unghiul înscris.', `2 · ${u}°.`],
        explain: `<p>${calc(`arcul AB = 2 · ${u}° = ${2 * u}°`)}</p>`,
      };
    },
  },
  {
    id: 'insc-din-centru',
    make(rng) {
      const u = 2 * rng.int(20, 85);
      return {
        type: 'numeric',
        prompt: `<p>Pe cercul cu centrul <i>O</i> sunt punctele <i>A</i>, <i>B</i>, <i>M</i>, cu ∢<i>AOB</i> = ${u}°, iar <i>M</i> nu e pe arcul mic <i>AB</i>. Cât are ∢<i>AMB</i>?</p>`,
        answer: u / 2,
        unit: '°',
        mistakes: [
          { value: u, msg: 'Unghiul înscris e jumătate din unghiul la centru care cuprinde același arc.' },
          { value: 2 * u, msg: 'Invers: unghiul înscris e mai mic, jumătate.' },
        ],
        hints: ['∢AOB e unghi la centru: arcul AB are tot ' + u + '°.', '∢AMB e unghi înscris în același arc.', `${u}° : 2.`],
        explain: `<p>${calc(`arcul AB = ${u}°`)}${calc(`∢AMB = ${u}° : 2 = ${u / 2}°`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'insc-q',
    make(rng) {
      const arc = 20 * rng.int(3, 8);
      const a = 270 - arc / 2;
      return {
        type: 'numeric',
        prompt: `<p>Arcul <i>AC</i> (pe care nu stă <i>P</i>) are ${arc}°. Cât are ∢<i>APC</i>?</p>`,
        figure: () => inscSketch(a, a + arc, `${arc}°`, '?'),
        answer: arc / 2,
        unit: '°',
        mistakes: [{ value: arc, msg: 'Unghiul înscris e jumătate din arc.' }],
        explain: `<p>${calc(`${arc}° : 2 = ${arc / 2}°`)}</p>`,
      };
    },
  },
  {
    id: 'insc-q-semicerc',
    make: () => ({
      type: 'numeric',
      prompt: '<p><i>AB</i> e diametru, iar <i>M</i> e un punct pe cerc, diferit de <i>A</i> și <i>B</i>. Cât are ∢<i>AMB</i>?</p>',
      answer: 90,
      unit: '°',
      mistakes: [
        { value: 180, msg: '180° are semicercul (arcul). Unghiul înscris e jumătate.' },
        { value: 45, msg: 'Arcul cuprins e un semicerc, de 180°; jumătate e 90°.' },
      ],
      explain: '<p>Arcul <i>AB</i> e semicerc, de 180°, deci ∢<i>AMB</i> = 90°.</p>',
    }),
  },
  {
    id: 'insc-q-egale',
    make: () => ({
      type: 'choice',
      prompt: '<p>Punctele <i>M</i> și <i>N</i> sunt pe același arc al cercului, de aceeași parte a coardei <i>AB</i>. Ce relație e între ∢<i>AMB</i> și ∢<i>ANB</i>?</p>',
      options: [
        { text: 'sunt egale', correct: true },
        { text: '∢AMB e dublul lui ∢ANB', why: 'Dublul ar fi unghiul la centru, nu alt unghi înscris.' },
        { text: 'sunt suplementare', why: 'Suplementare ar fi dacă M și N ar fi de o parte și de alta a coardei.' },
        { text: 'depinde unde sunt M și N', why: 'Cât timp sunt pe același arc, ambele cuprind același arc AB.' },
      ],
      explain: 'Ambele sunt jumătate din același arc AB, deci sunt egale.',
    }),
  },
];

export const inscrisLesson: LessonDef = {
  id: 'unghiul-inscris',
  title: 'Unghiul înscris în cerc',
  short: 'jumătate din arcul cuprins',
  kind: 'full',
  scope: 'orice cerc',
  statement: `
    <p>Un <b>unghi înscris</b> are vârful pe cerc, iar laturile lui taie cercul.</p>
    <p>Măsura lui e <b>jumătate din măsura arcului</b> cuprins între laturi.</p>
    <p>De aici: un unghi înscris într-un <b>semicerc</b> e <b>drept</b>, iar două unghiuri înscrise care cuprind același arc sunt <b>egale</b>.</p>`,
  formula: '∢APB = arcul AB : 2',
  margin: {
    statement: 'Unghiul la centru pe același arc e de două ori mai mare.',
    explore: 'Mută P pe cerc: cât timp nu trece peste A sau B, unghiul nu se schimbă.',
    pitfalls: 'Ia arcul dintre laturi, nu pe cel pe care stă vârful.',
  },
  explore: {
    title: 'Încearcă pe cerc',
    intro: 'Trage de <i>P</i>, <i>A</i> sau <i>B</i>. Unghiul roșu are vârful pe cerc; cel albastru, în centru.',
    mount(host) {
      const fig = dragFig({
        start: { O: CO, P: at(100), A: at(210), B: at(330) },
        movable: ['P', 'A', 'B'],
        drag: dragOnCircle,
        circle: ['O', 'A'],
        overlays: [
          segOv((p) => [p.P, p.A], 'ink-line'),
          segOv((p) => [p.P, p.B], 'ink-line'),
          segOv((p) => [p.O, p.A], 'aux', 'aux'),
          segOv((p) => [p.O, p.B], 'aux', 'aux'),
          pathOv((p) => arcWithoutD(p.O, CR, p.A, p.B, p.P), 'em-line no-fill', 'main'),
          pathOv((p) => arcPath(p.P, p.A, p.B, 26), 'arc em'),
          textOv((p) => ({ at: bisectorPoint(p.P, p.A, p.B, 46), t: `${Math.round(angleDeg(p.A, p.P, p.B) * 10) / 10}°`.replace('.', ',') }), 'lbl val small em'),
        ],
        readout: (p) => {
          const arc = Math.round(arcWithout(p.O, p.A, p.B, p.P));
          return [
            { label: 'arcul AB (fără P)', value: `${arc}°` },
            { label: '∢APB', value: `${arc / 2}°`.replace('.', ','), em: true },
          ];
        },
        check: (p) =>
          Math.round(arcWithout(p.O, p.A, p.B, p.P)) === 180
            ? '<i>AB</i> e acum diametru: unghiul înscris e <b>drept</b>.'
            : 'Unghiul înscris e mereu jumătate din arcul roșu.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Celelalte două cazuri: centrul pe o latură sau în afara unghiului',
      tag: 'în plus',
      ipoteza: 'Unghiul înscris ∢<i>APC</i>, cu centrul <i>O</i> pe o latură sau în afara unghiului.',
      concluzie: '∢<i>APC</i> = arcul <i>AC</i> : 2.',
      pasi: [
        'Demonstrația de mai sus e făcută pentru cazul în care centrul e în interiorul unghiului; celelalte două cazuri se reduc la ea.',
        'Centrul pe o latură: dacă <i>PC</i> e diametru, ∢<i>APC</i> e chiar cazul din pașii 3 și 4 (triunghiul <i>OAP</i> e isoscel, iar ∢<i>AOC</i> e exterior), deci ∢<i>APC</i> = arcul <i>AC</i> : 2.',
        'Centrul în afara unghiului: ducem diametrul <i>PD</i>. Dacă <i>A</i> e între <i>D</i> și <i>C</i> pe arc, ∢<i>APC</i> = ∢<i>DPC</i> − ∢<i>DPA</i>.',
        'Fiecare dintre ele e jumătate din arcul lui (cazul precedent), deci ∢<i>APC</i> = (arcul <i>DC</i> − arcul <i>DA</i>) : 2 = arcul <i>AC</i> : 2.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'Arcul AB cuprins între laturi are 100°, deci ∢APB = 100°.',
      why: 'Unghiul la centru e egal cu arcul. Cel înscris are jumătate din el.',
      right: '∢APB = 100° : 2 = 50°.',
    },
    {
      wrong: 'P este pe arcul AB de 260°, deci ∢APB = 260° : 2 = 130°.',
      why: 'Contează arcul dintre laturile unghiului, adică cel pe care nu stă P.',
      right: 'Arcul cuprins are 360° − 260° = 100°, deci ∢APB = 50°.',
    },
    {
      wrong: 'AB este diametru, deci ∢APB = 180°.',
      why: '180° are semicercul. Unghiul înscris are jumătate din el.',
      right: '∢APB = 180° : 2 = 90°.',
    },
  ],
  exercises,
  quiz,
};
