import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, dotOv, angleOv, rightOv, ticksOv, pathOv, BOUNDS } from '../../../core/dragfig';
import { PolyScene, pivotAt } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, mid, snap, clamp } from '../../../core/geometry';
import { arcPath } from '../../../core/svg';
import { SQUARE } from '../../../core/format';
import { calc, lenCm, cmText } from '../../common';
import { triFromAngles } from '../kit';
import { unghiBaza, unghiVarf } from '../formulas';
import { figIsoBaza, figIsoBisectoare, figIsoExterior, figIsoLatura, figIsoSimplu, figIsoVarf } from '../figs';

const SHAPES: [number, number][] = [
  [60, 130],
  [90, 160],
  [45, 95],
  [120, 170],
];

const proof: ProofDef = {
  intro: 'Folosim un caz de congruență (LLL), din clasa a VI-a.',
  hypothesis: 'Δ<i>ABC</i> cu <i>AB</i> = <i>AC</i>; <i>M</i> este mijlocul lui <i>BC</i>.',
  conclusion: '∢<i>B</i> = ∢<i>C</i>; <i>AM</i> ⊥ <i>BC</i> și <i>AM</i> este bisectoarea ∢<i>BAC</i>.',
  academic: [
    {
      title: 'Triunghiul isoscel',
      teorema: 'Într-un triunghi isoscel, unghiurile de la bază sunt congruente, iar mediana din vârf este și înălțime și bisectoare.',
      ipoteza: 'Δ<i>ABC</i>, <i>AB</i> = <i>AC</i>; <i>M</i> mijlocul lui [<i>BC</i>].',
      concluzie: '∢<i>B</i> ≡ ∢<i>C</i>; <i>AM</i> ⊥ <i>BC</i>; ∢<i>BAM</i> ≡ ∢<i>CAM</i>.',
      pasi: [
        'În Δ<i>ABM</i> și Δ<i>ACM</i>: <i>AB</i> = <i>AC</i> (ipoteză), <i>BM</i> = <i>CM</i> (<i>M</i> mijlocul lui [<i>BC</i>]), [<i>AM</i>] latură comună.',
        'Rezultă Δ<i>ABM</i> ≡ Δ<i>ACM</i> (L.L.L.).',
        'Din congruență, unghiurile corespunzătoare sunt congruente: ∢<i>B</i> ≡ ∢<i>C</i>, ∢<i>AMB</i> ≡ ∢<i>AMC</i> și ∢<i>BAM</i> ≡ ∢<i>CAM</i>.',
        '∢<i>AMB</i> și ∢<i>AMC</i> sunt adiacente suplementare (<i>B</i>, <i>M</i>, <i>C</i> coliniare), deci m(∢<i>AMB</i>) + m(∢<i>AMC</i>) = 180°. Cum sunt congruente, fiecare are 90°: <i>AM</i> ⊥ <i>BC</i>.',
        '<i>M</i> este între <i>B</i> și <i>C</i>, deci [<i>AM</i> e în interiorul ∢<i>BAC</i>. Cum ∢<i>BAM</i> ≡ ∢<i>CAM</i>, [<i>AM</i> este bisectoarea ∢<i>BAC</i>. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt triunghi isoscel',
  build(variant) {
    const [yA, w] = SHAPES[variant % SHAPES.length];
    const A = pt(200, yA);
    const B = pt(200 - w, 235);
    const C = pt(200 + w, 235);
    const M = pt(200, 235);
    const P = new PolyScene({ A, B, C, M }, { shape: ['A', 'B', 'C'], label: 'unghiurile de la baza triunghiului isoscel' });
    P.ticks('tAB', A, B, 1).ticks('tAC', A, C, 1);
    P.point('M', M, 'M', pt(200, 100), 16);
    P.seg('AM', A, M, 'ink-line');
    P.ticks('tBM', B, M, 2).ticks('tMC', M, C, 2);
    P.fill('fL', [A, B, M], 'fill-piece blue');
    P.fill('fR', [A, M, C], 'fill-piece');
    P.fill('fold', [A, B, M], 'fill-piece blue');
    P.arc('aB', B, C, A, 30, 'arc em');
    P.arc('aC', C, A, B, 30, 'arc em');
    P.right('rM', M, A, C);
    P.arc('aA1', A, B, M, 34, 'arc');
    P.arc('aA2', A, M, C, 40, 'arc');
    pivotAt(P.sc.get('fold'), M);
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Triunghiul <i>ABC</i> are <i>AB</i> = <i>AC</i>. Fie <i>M</i> mijlocul bazei <i>BC</i>. Ducem mediana <i>AM</i>.',
          because: "ipoteza e punctul de plecare: scriem ce se dă",
          focus: ['tAB','tAC','AM'],
          apply: (s, a) => s.show(['tAB', 'tAC', 'M-dot', 'M-lbl', 'AM', 'tBM', 'tMC'], a),
        },
        {
          text: 'Comparăm triunghiurile <i>ABM</i> și <i>ACM</i>: <i>AB</i> = <i>AC</i> (din ipoteză), <i>BM</i> = <i>CM</i> (<i>M</i> e mijlocul lui <i>BC</i>), iar <i>AM</i> e latură comună. Deci Δ<i>ABM</i> ≡ Δ<i>ACM</i> (cazul LLL).',
          because: "trei perechi de laturi egale înseamnă triunghiuri congruente (cazul LLL)",
          focus: ['tAB','tAC','tBM','tMC','AM'],
          apply: (s, a) => s.show(['fL', 'fR'], a),
        },
        {
          text: 'Dacă pliem foaia după <i>AM</i>, triunghiul <i>ABM</i> cade exact peste <i>ACM</i>.',
          because: "triunghiurile congruente se pot suprapune prin mișcare (aceasta e doar imaginea; demonstrația e congruența de la pasul 2)",
          apply: async (s, a) => {
            await s.show(['fold'], a);
            await s.move('fold', [{ transform: 'scale(1, 1)' }, { transform: 'scale(-1, 1)' }], a, 1200);
            s.hide(['fold']);
          },
        },
        {
          text: 'Din congruență, unghiurile care se suprapun sunt egale: <b>∢<i>B</i> = ∢<i>C</i></b>.',
          because: "în triunghiuri congruente, unghiurile corespunzătoare sunt egale (B și C sunt opuse laturii comune AM)",
          focus: ['aB','aC'],
          apply: (s, a) => s.show(['aB', 'aC'], a),
        },
        {
          text: 'Tot din congruență, ∢<i>AMB</i> = ∢<i>AMC</i>. Împreună fac 180°, deci fiecare are 90°: mediana <i>AM</i> e și <b>înălțime</b>. Iar ∢<i>BAM</i> = ∢<i>CAM</i>, deci <i>AM</i> e și <b>bisectoare</b>.',
          because: "în triunghiuri congruente, unghiurile corespunzătoare sunt egale; unghiurile AMB și AMC formează un unghi alungit",
          focus: ['rM','aA1','aA2'],
          apply: (s, a) => s.show(['rM', 'aA1', 'aA2'], a),
        },
      ],
    };
  },
};

const ex = (() => {
  const a = 40;
  const b = unghiBaza(a);
  const t = triFromAngles(b, b);
  return {
    problem: `<p>Triunghiul <i>ABC</i> este isoscel, cu <i>CA</i> = <i>CB</i>, și ∢<i>C</i> = ${a}°. Află ∢<i>A</i> și ∢<i>B</i>.</p>`,
    figure: () =>
      sketchFig({
        pts: t,
        shape: ['A', 'B', 'C'],
        ticks: [
          ['C', 'A', 1],
          ['C', 'B', 1],
        ],
        angles: [
          { v: 'C', a: 'A', b: 'B', t: `${a}°` },
          { v: 'A', a: 'B', b: 'C', t: '?', em: true },
          { v: 'B', a: 'C', b: 'A', t: '?', em: true },
        ],
      }),
    steps: [
      'Laturile egale sunt <i>CA</i> și <i>CB</i>, deci baza e <i>AB</i>, iar unghiurile de la bază sunt ∢<i>A</i> și ∢<i>B</i>. Ele sunt egale.',
      `Pentru cele două unghiuri egale rămân ${calc(`180° − ${a}° = ${180 - a}°`)}`,
      `Fiecare are jumătate: ${calc(`${180 - a}° : 2 = ${b}°`)}`,
    ],
    answer: `Răspuns: <span class="mono">∢A = ∢B = ${b}°</span>.`,
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'tr-iso-baza',
    make(rng) {
      const v = 2 * rng.int(10, 70);
      return {
        type: 'numeric',
        prompt: `<p>Triunghiul <i>ABC</i> e isoscel cu <i>AB</i> = <i>AC</i>, iar ∢<i>A</i> = ${v}°. Cât are ∢<i>B</i>?</p>`,
        figure: () => figIsoBaza(v),
        answer: unghiBaza(v),
        unit: '°',
        mistakes: [
          { value: 180 - v, msg: `∢B și ∢C au împreună ${180 - v}°. Fiecare are jumătate.` },
          { value: v, msg: '∢B nu e egal cu ∢A. Egale sunt unghiurile de la bază, ∢B și ∢C.' },
          { value: v / 2, msg: 'Ai împărțit ∢A la 2. Din 180° scazi ∢A, apoi împarți la 2.' },
        ],
        hints: ['Care sunt unghiurile egale? Cele de la baza BC.', `∢B + ∢C = 180° − ${v}°.`, `∢B = (180° − ${v}°) : 2.`],
        help: { words: `AB = AC, deci baza e BC. Unghiurile de la bază, ∢B și ∢C, sunt egale.`, life: `Un acoperiș de casă: cele două pante se înclină la fel. Vârful e sus.`, steps: [`∢B + ∢C = 180° − ${v}° = ${180 - v}°.`, `∢B = ∢C, deci împarți la 2.`, `${180 - v}° : 2 = ${unghiBaza(v)}°.`, `∢B = ${unghiBaza(v)}°.`] },
        explain: `<p>${calc(`∢B = (180° − ${v}°) : 2 = ${unghiBaza(v)}°`)}</p>`,
      };
    },
  },
  {
    id: 'tr-iso-varf',
    make(rng) {
      const b = rng.int(25, 85);
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi isoscel are unghiurile de la bază de câte ${b}°. Cât are unghiul din vârf?</p>`,
        figure: () => figIsoVarf(b),
        answer: unghiVarf(b),
        unit: '°',
        mistakes: [
          { value: 180 - b, msg: 'Sunt două unghiuri de la bază, amândouă de ' + b + '°. Le scazi pe amândouă.' },
          { value: (180 - b) / 2, msg: 'Aici știi unghiul de la bază, nu pe cel din vârf. Scazi din 180° de două ori unghiul de la bază.' },
        ],
        hints: ['Triunghiul isoscel are două unghiuri egale: cele de la bază.', `Unghiurile de la bază au împreună 2 · ${b}° = ${2 * b}°.`, `180° − ${2 * b}°.`],
        help: { words: `Unghiurile de la bază sunt egale. Împreună cu cel din vârf fac 180°.`, life: `Un acoperiș de casă: două pante egale și un vârf. Toate cele trei unghiuri fac împreună 180°.`, steps: [`Cele două unghiuri de la bază fac 2 · ${b}° = ${2 * b}°.`, `Unghiul din vârf = 180° − ${2 * b}°.`, `180° − ${2 * b}° = ${unghiVarf(b)}°.`, `Unghiul din vârf are ${unghiVarf(b)}°.`] },
        explain: `<p>${calc(`180° − 2 · ${b}° = ${unghiVarf(b)}°`)}</p>`,
      };
    },
  },
  {
    id: 'tr-iso-latura',
    make(rng) {
      const l = rng.int(5, 15);
      const b = rng.int(3, 2 * l - 2);
      const P = 2 * l + b;
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi isoscel are perimetrul de ${P} cm și baza de ${b} cm. Cât are fiecare latură egală?</p>`,
        figure: () => figIsoLatura(P, b),
        answer: l,
        unit: 'cm',
        mistakes: [
          { value: P - b, msg: `Cele două laturi egale au împreună ${P - b} cm. Fiecare are jumătate.` },
          { value: P / 2, msg: 'Întâi scazi baza din perimetru, apoi împarți la 2.' },
          { value: (P - 2 * b), msg: 'Baza apare o singură dată în perimetru, nu de două ori.' },
        ],
        hints: ['Perimetrul = latura + latura + baza.', `Cele două laturi egale au împreună ${P} − ${b} cm.`, `Fiecare latură = (${P} − ${b}) : 2.`],
        help: { words: `Perimetrul e suma laturilor. Scazi baza și rămân cele două laturi egale.`, life: `Pui gard în jurul unui teren triunghiular. Două laturi sunt egale, iar a treia e baza.`, steps: [`Cele două laturi egale fac ${P} − ${b} = ${P - b} cm.`, `Sunt două laturi egale, deci împarți la 2.`, `${P - b} : 2 = ${l}.`, `Fiecare latură egală are ${l} cm.`] },
        explain: `<p>${calc(`${P} − ${b} = ${P - b} cm`)}${calc(`${P - b} : 2 = ${l} cm`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'tr-iso-q-baza',
    make(rng) {
      const v = 2 * rng.int(12, 65);
      const baza = unghiBaza(v);
      return {
        type: 'numeric',
        prompt: `<p>Δ<i>ABC</i>: <i>AB</i> = <i>AC</i> și ∢<i>A</i> = ${v}°. Cât are un unghi exterior din <i>C</i>?</p>`,
        figure: () => figIsoExterior(v),
        answer: 180 - baza,
        unit: '°',
        mistakes: [
          { value: baza, msg: `∢C, unghiul din interior, are ${baza}°. Cel exterior îl completează până la 180°.` },
          { value: 180 - v, msg: `∢B și ∢C au împreună ${180 - v}°. Află întâi ∢C, apoi scade-l din 180°.` },
        ],
        idea: ['Unghiurile de la bază sunt egale. Unghiul exterior și unghiul C fac împreună 180°.', 'Află întâi un unghi de la bază. Apoi completează-l până la 180°.'],
        explain: `<p>${calc(`∢C = (180° − ${v}°) : 2 = ${baza}°`)}${calc(`180° − ${baza}° = ${180 - baza}°`)}</p>`,
      };
    },
  },
  {
    id: 'tr-iso-q-unghiuri',
    make: () => ({
      type: 'choice',
      prompt: '<p>În triunghiul <i>ABC</i>, <i>AB</i> = <i>AC</i>. Care unghiuri sunt sigur egale?</p>',
      figure: () => figIsoSimplu(),
      options: [
        { text: '∢B și ∢C', correct: true },
        { text: '∢A și ∢B', why: 'Unghiurile egale sunt opuse laturilor egale. Laturii AC i se opune ∢B, iar laturii AB i se opune ∢C.' },
        { text: 'toate trei', why: 'Doar dacă și BC ar fi egală cu celelalte, adică la triunghiul echilateral.' },
        { text: '∢A și ∢C', why: '∢A e unghiul din vârf, dintre laturile egale. El poate avea orice măsură mai mică de 180°.' },
      ],
      idea: ['Unghiurile egale stau în fața laturilor egale.', 'Îndoaie triunghiul pe jumătate, ca pe o foaie. Unghiurile care se suprapun sunt egale.'],
      explain: 'Unghiurile de la bază (aici baza e BC) sunt egale: ∢B = ∢C.',
    }),
  },
  {
    id: 'tr-iso-q-echi',
    make: () => ({
      type: 'numeric',
      prompt: '<p>Câte grade are fiecare unghi al unui triunghi echilateral?</p>',
      answer: 60,
      unit: '°',
      mistakes: [
        { value: 90, msg: 'Trei unghiuri de 90° ar face 270°. Suma trebuie să fie 180°.' },
        { value: 120, msg: '120° e unghiul exterior. Unghiul din interior e 180° : 3.' },
      ],
      idea: ['Cele trei unghiuri sunt egale și fac împreună 180°.', 'Împarte 180° în trei părți egale.'],
      explain: '<p>Toate trei sunt egale și au împreună 180°: 180° : 3 = 60°.</p>',
    }),
  },
  {
    id: 'tr-iso-q-bisectoare',
    make(rng) {
      const v = 2 * rng.int(15, 60);
      return {
        type: 'numeric',
        prompt: `<p>Δ<i>ABC</i> e isoscel cu <i>AB</i> = <i>AC</i>, ∢<i>BAC</i> = ${v}°, iar <i>M</i> e mijlocul lui <i>BC</i>. Cât are ∢<i>BAM</i>?</p>`,
        figure: () => figIsoBisectoare(v),
        answer: v / 2,
        unit: '°',
        mistakes: [
          { value: v, msg: 'AM împarte unghiul A în două unghiuri egale. ∢BAM e doar una dintre jumătăți.' },
          { value: unghiBaza(v), msg: 'Acesta e ∢B, unghiul de la bază.' },
          { value: 90, msg: '∢AMB, unghiul dintre mediană și bază, are 90°.' },
        ],
        idea: ['În isoscel, mediana din A împarte unghiul A în două părți egale.', 'Triunghiurile ABM și ACM au laturile respectiv egale. Deci unghiurile BAM și CAM sunt egale.'],
        explain: `<p>La triunghiul isoscel, mediana din vârf e și bisectoare: ${calc(`∢BAM = ${v}° : 2 = ${v / 2}°`)}</p>`,
      };
    },
  },
];

export const isoscelLesson: LessonDef = {
  id: 'triunghiul-isoscel',
  title: 'Triunghiul isoscel și cel echilateral',
  short: 'unghiurile de la bază, mediana din vârf',
  kind: 'full',
  scope: 'doar la triunghiul isoscel',
  statement: `
    <p>Un triunghi e <b>isoscel</b> dacă are cel puțin două laturi egale. A treia latură se numește <b>bază</b>.</p>
    <p>Unghiurile de la bază sunt <b>egale</b>. Mediana dusă din vârf pe bază e în același timp <b>înălțime</b> și <b>bisectoare</b>.</p>
    <p>Triunghiul <b>echilateral</b> are toate laturile egale, deci toate unghiurile egale: fiecare are <b>60°</b>.</p>`,
  formula: 'AB = AC ⇒ ∢B = ∢C',
  margin: {
    statement: 'Și invers: dacă ∢B = ∢C, atunci AB = AC.',
    explore: 'Mută vârful A în sus și în jos: unghiurile de la bază rămân egale.',
    pitfalls: 'Baza e latura „diferită”, nu neapărat cea de jos.',
  },
  explore: {
    title: 'Încearcă pe orice triunghi isoscel',
    intro: 'Trage de vârful <i>A</i> sau de <i>B</i>. Triunghiul rămâne isoscel, cu <i>AB</i> = <i>AC</i>.',
    mount(host) {
      const fig = dragFig({
        start: { A: pt(200, 70), B: pt(80, 230), C: pt(320, 230), M: pt(200, 230) },
        movable: ['A', 'B'],
        noLabel: ['M'],
        drag(p, name, to) {
          if (name === 'A') return { ...p, A: pt(200, clamp(snap(to.y, SQUARE), BOUNDS.minY, 190)) };
          const w = clamp(200 - snap(to.x, SQUARE), 40, 180);
          return { ...p, B: pt(200 - w, 230), C: pt(200 + w, 230) };
        },
        shape: ['A', 'B', 'C'],
        overlays: [
          ticksOv('A', 'B', 1),
          ticksOv('A', 'C', 1),
          segOv((p) => [p.A, p.M], 'aux dashed', 'aux'),
          dotOv((p) => p.M, 'M', pt(0, 18)),
          rightOv('M', 'A', 'C'),
          angleOv('B', 'C', 'A', 'arc em'),
          angleOv('C', 'A', 'B', 'arc em'),
          pathOv((p) => arcPath(p.A, p.B, mid(p.B, p.C), 24) + ' ' + arcPath(p.A, mid(p.B, p.C), p.C, 28), 'arc'),
        ],
        readout: (p) => [
          { label: 'AB = AC', value: cmText(lenCm(p.A, p.B)) },
          { label: 'baza BC', value: cmText(lenCm(p.B, p.C)) },
        ],
        check: () => 'Unghiurile de la bază sunt egale, iar <i>AM</i> cade perpendicular pe bază, chiar în mijlocul ei.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'AB = AC și ∢B = 70°, deci ∢A = 70°.',
      why: 'Egale sunt unghiurile opuse laturilor egale, adică ∢B și ∢C.',
      right: '∢C = 70°, iar ∢A = 180° − 70° − 70° = 40°.',
    },
    {
      wrong: 'AB = AC și ∢A = 40°, deci ∢B = 180° − 40° = 140°.',
      why: 'Cele două unghiuri de la bază au împreună 140°. Fiecare are jumătate.',
      right: '∢B = (180° − 40°) : 2 = 70°.',
    },
    {
      wrong: 'AB = AC, iar BN e mediană, deci BN ⊥ AC.',
      why: 'Doar mediana din vârf, cea care cade pe bază, e sigur și înălțime.',
      right: 'Mediana AM, cu M mijlocul bazei BC, e perpendiculară pe BC.',
    },
  ],
  exercises,
  quiz,
};
