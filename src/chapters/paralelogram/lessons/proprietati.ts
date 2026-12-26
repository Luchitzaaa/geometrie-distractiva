import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig } from '../../../core/dragfig';
import { PolyScene, pivotAt, rot } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { mid } from '../../../core/geometry';
import { calc, dragParallelogram, lenCm, cmText } from '../../common';
import { parPoints, parFromAngle, parAngleOvs, parTicks, parAngleA, PAR_START } from '../kit';
import { unghiAlaturat, perimetruPar } from '../formulas';
import { figParPerimetru, figParUnghi } from '../figs';

const proof: ProofDef = {
  intro: 'Împărțim paralelogramul în două triunghiuri și arătăm că sunt congruente (cazul ULU).',
  otherLabel: 'pe alt paralelogram',
  hypothesis: 'paralelogramul <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>, <i>AD</i> ∥ <i>BC</i>).',
  conclusion: '<i>AB</i> = <i>CD</i>, <i>BC</i> = <i>AD</i>, ∢<i>B</i> = ∢<i>D</i>, ∢<i>A</i> = ∢<i>C</i>.',
  academic: [
    {
      title: 'Laturile și unghiurile opuse ale paralelogramului',
      teorema: 'Într-un paralelogram, laturile opuse sunt congruente și unghiurile opuse sunt congruente.',
      ipoteza: '<i>ABCD</i> paralelogram, <i>AB</i> ∥ <i>CD</i>, <i>AD</i> ∥ <i>BC</i>.',
      concluzie: '<i>AB</i> = <i>CD</i>; <i>BC</i> = <i>AD</i>; ∢<i>B</i> ≡ ∢<i>D</i>; ∢<i>A</i> ≡ ∢<i>C</i>.',
      pasi: [
        'Diagonala [<i>AC</i>] se află în interiorul paralelogramului (convex): <i>B</i> și <i>D</i> sunt de o parte și de alta a dreptei <i>AC</i>.',
        '<i>AB</i> ∥ <i>CD</i>, secanta <i>AC</i>: ∢<i>BAC</i> ≡ ∢<i>DCA</i> (alterne interne). <i>AD</i> ∥ <i>BC</i>, secanta <i>AC</i>: ∢<i>DAC</i> ≡ ∢<i>BCA</i> (alterne interne).',
        'În Δ<i>ABC</i> și Δ<i>CDA</i>: [<i>AC</i>] comună, ∢<i>BAC</i> ≡ ∢<i>DCA</i>, ∢<i>BCA</i> ≡ ∢<i>DAC</i>. Rezultă Δ<i>ABC</i> ≡ Δ<i>CDA</i> (U.L.U.).',
        'Din congruență: <i>AB</i> = <i>CD</i>, <i>BC</i> = <i>DA</i> și ∢<i>B</i> ≡ ∢<i>D</i>.',
        '[<i>AC</i>] se află în interiorul ∢<i>A</i> și al ∢<i>C</i>, deci m(∢<i>A</i>) = m(∢<i>BAC</i>) + m(∢<i>CAD</i>) = m(∢<i>DCA</i>) + m(∢<i>ACB</i>) = m(∢<i>C</i>). ∎',
      ],
    },
  ],
  build(variant) {
    const { A, B, C, D } = parPoints(variant);
    const O = mid(A, C);
    const P = new PolyScene({ A, B, C, D }, { shape: ['A', 'B', 'C', 'D'], label: 'laturile și unghiurile opuse ale paralelogramului' });
    P.seg('AC', A, C, 'ink-line');
    P.fill('t1', [A, B, C], 'fill-piece blue');
    P.fill('t2', [C, D, A], 'fill-piece');
    P.arc('a1', A, B, C, 40, 'arc em');
    P.arc('c1', C, D, A, 40, 'arc em');
    P.arc('a2', A, C, D, 30, 'arc', 2);
    P.arc('c2', C, A, B, 30, 'arc', 2);
    P.fill('mv', [A, B, C], 'fill-piece blue');
    P.ticks('tAB', A, B, 1).ticks('tCD', D, C, 1).ticks('tAD', A, D, 2).ticks('tBC', B, C, 2);
    P.arc('aB', B, C, A, 22, 'arc em', 3);
    P.arc('aD', D, A, C, 22, 'arc em', 3);
    pivotAt(P.sc.get('mv'), O);
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Ducem diagonala <i>AC</i>. Ea împarte paralelogramul în triunghiurile <i>ABC</i> și <i>CDA</i>.',
          because: 'diagonala împarte paralelogramul în două triunghiuri, pe care le putem compara',
          focus: ['AC', 't1', 't2'],
          apply: (s, a) => s.show(['AC', 't1', 't2'], a),
        },
        {
          text: '∢<i>BAC</i> = ∢<i>DCA</i>: sunt alterne interne, pentru că <i>AB</i> ∥ <i>CD</i>, iar <i>AC</i> e secantă.',
          because: '<i>AB</i> ∥ <i>CD</i>, tăiate de secanta <i>AC</i>, dau unghiuri alterne interne egale; <i>B</i> și <i>D</i> sunt de o parte și de alta a lui <i>AC</i>, fiindcă paralelogramul e convex',
          focus: ['a1', 'c1'],
          apply: (s, a) => s.show(['a1', 'c1'], a),
        },
        {
          text: '∢<i>DAC</i> = ∢<i>BCA</i>: tot alterne interne, de data asta pentru <i>AD</i> ∥ <i>BC</i>.',
          because: 'același raționament, cu <i>AD</i> ∥ <i>BC</i> tăiate de <i>AC</i>',
          focus: ['a2', 'c2'],
          apply: (s, a) => s.show(['a2', 'c2'], a),
        },
        {
          text: 'Latura <i>AC</i> e comună, deci Δ<i>ABC</i> ≡ Δ<i>CDA</i> (cazul ULU). Rotit cu 180° în jurul mijlocului lui <i>AC</i>, primul triunghi cade exact peste al doilea.',
          because: 'două unghiuri egale și latura dintre ele dau triunghiuri congruente (cazul ULU); rotirea din animație e doar ilustrare',
          focus: ['t1', 't2'],
          apply: async (s, a) => {
            await s.show(['mv'], a);
            await s.move('mv', rot(180), a, 1200);
            s.hide(['mv']);
          },
        },
        {
          text: 'Din congruență: <b><i>AB</i> = <i>CD</i></b>, <b><i>BC</i> = <i>AD</i></b> și <b>∢<i>B</i> = ∢<i>D</i></b>. Iar ∢<i>A</i> = ∢<i>C</i>, pentru că fiecare e suma dintre un unghi roșu și un unghi marcat cu arc dublu.',
          because: 'laturile și unghiurile corespondente din triunghiuri congruente sunt egale; iar <i>A</i> și <i>C</i> sunt sume de unghiuri egale două câte două: ∢<i>A</i> = ∢<i>BAC</i> + ∢<i>CAD</i>, ∢<i>C</i> = ∢<i>DCA</i> + ∢<i>ACB</i>',
          focus: ['tAB', 'tCD', 'tAD', 'tBC', 'aB', 'aD'],
          apply: (s, a) => s.show(['tAB', 'tCD', 'tAD', 'tBC', 'aB', 'aD'], a),
        },
      ],
    };
  },
};

const ex = (() => {
  const A = 70;
  const p = parFromAngle(8, 5, A);
  return {
    problem: `<p>În paralelogramul <i>ABCD</i>, <i>AB</i> = 8 cm, <i>AD</i> = 5 cm și ∢<i>A</i> = ${A}°. Află celelalte unghiuri și perimetrul.</p>`,
    figure: () =>
      sketchFig({
        pts: p,
        shape: ['A', 'B', 'C', 'D'],
        angles: [{ v: 'A', a: 'B', b: 'D', t: `${A}°` }],
        sides: [
          { a: 'A', b: 'B', t: '8 cm' },
          { a: 'A', b: 'D', t: '5 cm' },
        ],
      }),
    steps: [
      `Unghiurile opuse sunt egale: ${calc(`∢C = ∢A = ${A}°`)}`,
      `Unghiurile alăturate unei laturi sunt suplementare: ${calc(`∢B = ∢D = 180° − ${A}° = ${unghiAlaturat(A)}°`)}`,
      `Laturile opuse sunt egale, deci ${calc(`P = 2 · (8 + 5) = ${perimetruPar(8, 5)} cm`)}`,
    ],
    answer: `Răspuns: <span class="mono">∢B = ∢D = ${unghiAlaturat(A)}°, ∢C = ${A}°, P = ${perimetruPar(8, 5)} cm</span>.`,
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'par-unghi-b',
    make(rng) {
      const a = rng.int(35, 145);
      return {
        type: 'numeric',
        prompt: `<p>În paralelogramul <i>ABCD</i>, ∢<i>A</i> = ${a}°. Cât are ∢<i>B</i>?</p>`,
        figure: () => figParUnghi(a, 'B'),
        answer: unghiAlaturat(a),
        unit: '°',
        mistakes: [
          { value: a, msg: '∢A și ∢B nu sunt opuse, ci alăturate laturii AB. Ele sunt suplementare.' },
          { value: 360 - a, msg: 'Suma tuturor unghiurilor e 360°. ∢A și ∢B fac împreună doar 180°.' },
          { value: 90 - a, msg: 'Suma lor e 180°, nu 90°.' },
        ],
        hints: ['∢A și ∢B sunt la capetele laturii AB.', 'AD ∥ BC, iar AB e secantă: ∢A și ∢B sunt interne de aceeași parte, deci suplementare.', `∢B = 180° − ${a}°.`],
        help: { words: `În paralelogram, AD ∥ BC. ∢A și ∢B sunt de aceeași parte a secantei AB, deci fac împreună 180°.`, life: `O linie dreaptă traversează două șine paralele. Unghiurile de aceeași parte a ei fac împreună 180°.`, steps: [`AB e secanta dreptelor AD și BC.`, `∢A + ∢B = 180°.`, `∢B = 180° − ${a}°.`, `∢B = ${180 - a}°.`] },
        explain: `<p>${calc(`∢B = 180° − ${a}° = ${180 - a}°`)}</p>`,
      };
    },
  },
  {
    id: 'par-perimetru',
    make(rng) {
      const a = rng.int(4, 20);
      const b = rng.int(3, 15);
      return {
        type: 'numeric',
        prompt: `<p>Paralelogramul <i>ABCD</i> are <i>AB</i> = ${a} cm și <i>BC</i> = ${b} cm. Cât e perimetrul lui?</p>`,
        figure: () => figParPerimetru(a, b),
        answer: perimetruPar(a, b),
        unit: 'cm',
        mistakes: [
          { value: a + b, msg: 'Acesta e semiperimetrul. Paralelogramul are patru laturi: două de câte ' + a + ' cm și două de câte ' + b + ' cm.' },
          { value: a * b, msg: 'Perimetrul e suma laturilor, nu produsul lor.' },
        ],
        hints: ['Laturile opuse ale paralelogramului sunt egale.', `CD = ${a} cm și AD = ${b} cm.`, `P = ${a} + ${b} + ${a} + ${b}.`],
        help: { words: `Laturile opuse ale paralelogramului sunt egale. Perimetrul e suma tuturor laturilor.`, life: `Pui gard în jurul unui teren în formă de paralelogram. Laturile opuse au aceeași lungime.`, steps: [`CD = ${a} cm și AD = ${b} cm.`, `P = ${a} + ${b} + ${a} + ${b}.`, `P = 2 · (${a} + ${b}).`, `P = ${perimetruPar(a, b)} cm.`] },
        explain: `<p>${calc(`P = 2 · (${a} + ${b}) = ${perimetruPar(a, b)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'par-latura',
    make(rng) {
      const a = rng.int(5, 20);
      const b = rng.int(3, 15);
      const P = perimetruPar(a, b);
      return {
        type: 'numeric',
        prompt: `<p>Un paralelogram are perimetrul de ${P} cm și o latură de ${a} cm. Cât are latura alăturată ei?</p>`,
        figure: () => figParPerimetru(a, '?', { bEm: true, note: `P = ${P} cm` }),
        answer: b,
        unit: 'cm',
        mistakes: [
          { value: P - a, msg: 'Latura de ' + a + ' cm apare de două ori în perimetru.' },
          { value: (P - a) / 3, msg: 'Două laturi au ' + a + ' cm. Celelalte două sunt egale între ele, dar nu au ' + a + ' cm.' },
          { value: P / 2, msg: 'Acesta e semiperimetrul. Scade din el latura cunoscută.' },
        ],
        hints: ['Paralelogramul are două laturi de câte ' + a + ' cm și două laturi necunoscute, egale.', `Semiperimetrul: ${P} : 2 = ${P / 2} cm = ${a} + latura necunoscută.`, `${P / 2} − ${a}.`],
        help: { words: `Laturile opuse sunt egale, deci în perimetru fiecare lungime apare de două ori.`, life: `Știi cât are tot gardul din jurul unui teren și cât are o latură. Cauți latura vecină.`, steps: [`Semiperimetrul: ${P} : 2 = ${P / 2} cm.`, `Semiperimetrul = ${a} + latura căutată.`, `${P / 2} − ${a}.`, `Latura are ${b} cm.`] },
        explain: `<p>${calc(`${P} : 2 = ${P / 2}`)}${calc(`${P / 2} − ${a} = ${b} cm`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'par-q-c',
    make(rng) {
      const a = rng.int(40, 140);
      return {
        type: 'numeric',
        prompt: `<p>Paralelogramul <i>ABCD</i> are ∢<i>A</i> = ${a}°. Cât e ∢<i>C</i>?</p>`,
        figure: () => figParUnghi(a, 'C'),
        answer: a,
        unit: '°',
        mistakes: [{ value: 180 - a, msg: '∢A și ∢C sunt opuse. Unghiurile opuse ale paralelogramului sunt egale.' }],
        explain: `<p>Unghiurile opuse sunt egale: ∢<i>C</i> = ∢<i>A</i> = ${a}°.</p>`,
      };
    },
  },
  {
    id: 'par-q-d',
    make(rng) {
      const a = rng.int(40, 140);
      const p = parFromAngle(7, 4, a);
      return {
        type: 'numeric',
        prompt: `<p>Paralelogramul <i>ABCD</i> are ∢<i>A</i> = ${a}°. Cât e ∢<i>D</i>?</p>`,
        figure: () => sketchFig({ pts: p, shape: ['A', 'B', 'C', 'D'], angles: [{ v: 'A', a: 'B', b: 'D', t: `${a}°` }, { v: 'D', a: 'A', b: 'C', t: '?', em: true }] }),
        answer: 180 - a,
        unit: '°',
        mistakes: [{ value: a, msg: '∢A și ∢D sunt alăturate laturii AD, nu opuse. Suma lor e 180°.' }],
        explain: `<p>${calc(`∢D = 180° − ${a}° = ${180 - a}°`)}</p>`,
      };
    },
  },
  {
    id: 'par-q-p',
    make(rng) {
      const a = rng.int(3, 15);
      const b = rng.int(3, 15);
      return {
        type: 'numeric',
        prompt: `<p>Un paralelogram are laturile de ${a} cm și ${b} cm. Cât e perimetrul?</p>`,
        figure: () => figParPerimetru(a, b),
        answer: 2 * (a + b),
        unit: 'cm',
        mistakes: [{ value: a + b, msg: 'Fiecare latură apare de două ori.' }],
        explain: `<p>${calc(`2 · (${a} + ${b}) = ${2 * (a + b)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'par-q-adevarat',
    make: () => ({
      type: 'choice',
      prompt: '<p>Care afirmație e adevărată pentru <b>orice</b> paralelogram <i>ABCD</i>?</p>',
      options: [
        { text: 'AB = CD și ∢A = ∢C', correct: true },
        { text: 'AB = BC', why: 'Laturile alăturate sunt egale doar la romb (și la pătrat).' },
        { text: 'diagonalele sunt egale', why: 'Asta e adevărat doar la dreptunghi (și la pătrat).' },
        { text: '∢A = 90°', why: 'Unghiuri drepte au doar dreptunghiul și pătratul.' },
      ],
      explain: 'La orice paralelogram, laturile opuse sunt egale și unghiurile opuse sunt egale.',
    }),
  },
];

export const proprietatiLesson: LessonDef = {
  id: 'laturile-si-unghiurile',
  title: 'Laturile și unghiurile paralelogramului',
  short: 'laturile opuse egale, unghiurile opuse egale',
  kind: 'full',
  scope: 'orice paralelogram',
  statement: `
    <p>În orice paralelogram, <b>laturile opuse sunt egale</b> (<i>AB</i> = <i>CD</i>, <i>AD</i> = <i>BC</i>), <b>unghiurile opuse sunt egale</b> (∢<i>A</i> = ∢<i>C</i>, ∢<i>B</i> = ∢<i>D</i>), iar <b>unghiurile alăturate unei laturi sunt suplementare</b> (∢<i>A</i> + ∢<i>B</i> = 180°).</p>`,
  formula: 'AB = CD, AD = BC<br>∢A = ∢C, ∢A + ∢B = 180°',
  margin: {
    statement: 'Perimetrul: P = 2 · (AB + AD).',
    explore: 'Unghiurile roșii sunt mereu egale între ele, la fel și cele marcate cu arc dublu.',
    pitfalls: 'Opuse = egale. Alăturate = suplementare.',
  },
  explore: {
    title: 'Încearcă pe orice paralelogram',
    intro: 'Trage de <i>A</i>, <i>B</i> sau <i>D</i> și urmărește laturile și unghiurile.',
    mount(host) {
      const fig = dragFig({
        start: PAR_START,
        movable: ['A', 'B', 'D'],
        drag: dragParallelogram,
        shape: ['A', 'B', 'C', 'D'],
        overlays: [...parTicks(), ...parAngleOvs()],
        readout: (p) => [
          { label: 'AB = CD', value: cmText(lenCm(p.A, p.B)) },
          { label: 'AD = BC', value: cmText(lenCm(p.A, p.D)) },
          { label: '∢A + ∢B', value: `${parAngleA(p)}° + ${180 - parAngleA(p)}° = 180°`, em: true },
        ],
        check: () => 'Unghiurile sunt rotunjite la grad. Cele opuse rămân egale, iar cele alăturate fac împreună 180°.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Laturile și unghiurile opuse',
      ipoteza: 'paralelogramul <i>ABCD</i>.',
      concluzie: '<i>AB</i> = <i>CD</i>, <i>BC</i> = <i>AD</i>, ∢<i>B</i> = ∢<i>D</i>, ∢<i>A</i> = ∢<i>C</i>.',
      pasi: [
        'Ducem diagonala <i>AC</i>.',
        '∢<i>BAC</i> = ∢<i>DCA</i> (alterne interne, <i>AB</i> ∥ <i>CD</i>, secanta <i>AC</i>) și ∢<i>DAC</i> = ∢<i>BCA</i> (alterne interne, <i>AD</i> ∥ <i>BC</i>, secanta <i>AC</i>).',
        'Δ<i>ABC</i> ≡ Δ<i>CDA</i> (cazul U.L.U.): <i>AC</i> e latură comună.',
        'Din congruență: <i>AB</i> = <i>CD</i>, <i>BC</i> = <i>AD</i> și ∢<i>B</i> = ∢<i>D</i>.',
        '∢<i>A</i> = ∢<i>BAC</i> + ∢<i>CAD</i> = ∢<i>DCA</i> + ∢<i>ACB</i> = ∢<i>C</i>.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: '∢A = 70°, deci și ∢B = 70°.',
      why: '∢A și ∢B sunt alăturate laturii AB. Egale sunt unghiurile opuse.',
      right: '∢B = 180° − 70° = 110°, iar ∢C = 70°.',
    },
    {
      wrong: 'AB = 8 cm și AD = 5 cm, deci P = 8 + 5 = 13 cm.',
      why: 'Fiecare latură are o pereche la fel de lungă. Suma 8 + 5 este doar jumătate din contur.',
      right: 'P = 2 · (8 + 5) = 26 cm.',
    },
    {
      wrong: 'AB = 8 cm, deci și BC = 8 cm.',
      why: 'AB și BC sunt laturi alăturate. Egale sunt laturile opuse.',
      right: 'CD = 8 cm. Laturile alăturate sunt egale doar la romb.',
    },
  ],
  exercises,
  quiz,
};
