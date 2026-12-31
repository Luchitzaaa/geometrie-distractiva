import type { LessonDef, QuestionGen, ExerciseGen } from '../../../core/types';
import { trapFigure, angleOverlay, pathOverlay, mirrorAnim } from '../figure';
import { ticksPath, arcPath } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { isExact, deg, cmv } from '../../../core/format';
import { TrapScene, shapeVerts, calc, pivot } from '../kit';
import { sketch } from '../sketch';
import type { Measures } from '../model';

const r0 = (v: number) => Math.round(v);
const isIso = (m: Measures) => Math.abs(m.AD - m.BC) < 1e-9;

/** Definiția, folosită la începutul tuturor lecțiilor despre isoscel. */
export const ISO_DEF =
  '<p>Un trapez e <b>isoscel</b> când laturile neparalele sunt egale: <i>AD</i> = <i>BC</i>. Asta e definiția, iar proprietățile de mai jos decurg din ea.</p>';

const proof: LessonDef['proof'] = {
  intro: 'Ne trebuie congruența triunghiurilor dreptunghice (cazul ipotenuză-catetă, IC) și regula din lecția 4.',
  hypothesis: 'Trapez isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>, <i>AD</i> = <i>BC</i>, <i>AD</i> nu e paralelă cu <i>BC</i>).',
  conclusion: '∢<i>A</i> = ∢<i>B</i> și ∢<i>C</i> = ∢<i>D</i>.',
  academic: [
    {
      title: 'Unghiurile de la baze, la trapezul isoscel',
      teorema: 'Într-un trapez isoscel, unghiurile de la fiecare bază sunt congruente.',
      ipoteza: '<i>ABCD</i> trapez, <i>AB</i> ∥ <i>CD</i>, <i>AB</i> > <i>CD</i>, <i>AD</i> = <i>BC</i>, <i>AD</i> ∦ <i>BC</i>.',
      concluzie: '∢<i>A</i> ≡ ∢<i>B</i>; ∢<i>C</i> ≡ ∢<i>D</i>.',
      pasi: [
        'Prin <i>C</i> ducem <i>CE</i> ∥ <i>AD</i>, cu <i>E</i> ∈ <i>AB</i>. Cum <i>AB</i> ∥ <i>CD</i>, <i>AECD</i> este paralelogram, deci <i>CE</i> = <i>AD</i> și <i>AE</i> = <i>CD</i> < <i>AB</i>, deci <i>E</i> ∈ [<i>AB</i>].',
        '<i>CE</i> = <i>AD</i> = <i>BC</i>, deci Δ<i>CEB</i> este isoscel și ∢<i>CEB</i> ≡ ∢<i>CBE</i>.',
        '<i>CE</i> ∥ <i>AD</i>, secanta <i>AB</i>: ∢<i>A</i> ≡ ∢<i>CEB</i> (corespondente).',
        'Din 2 și 3: ∢<i>A</i> ≡ ∢<i>CBE</i> = ∢<i>B</i>.',
        '∢<i>A</i> și ∢<i>D</i> sunt suplementare, la fel ∢<i>B</i> și ∢<i>C</i> (lecția 4). Cum ∢<i>A</i> ≡ ∢<i>B</i>, rezultă ∢<i>D</i> ≡ ∢<i>C</i>. ∎',
      ],
    },
  ],
  build(variant) {
    const v = shapeVerts('isoscel', variant, 230);
    const T = new TrapScene(v, 'unghiurile de la baze ale trapezului isoscel');
    const E = pt(v.D.x, v.A.y);
    const F = pt(v.C.x, v.B.y);
    const axis = (v.A.x + v.B.x) / 2;
    T.ticks('tAD', v.A, v.D, 1).ticks('tBC', v.B, v.C, 1);
    T.seg('DE', v.D, E, 'aux dashed', 'aux').seg('CF', v.C, F, 'aux dashed', 'aux');
    T.right('rE', E, v.D, v.A).right('rF', F, v.C, v.B);
    T.label('lE', pt(E.x, E.y + 15), 'E', 'lbl small').label('lF', pt(F.x, F.y + 15), 'F', 'lbl small');
    T.fill('ADE', [v.A, v.D, E], 'fill-piece blue');
    T.fill('BCF', [v.B, v.C, F], 'fill-piece blue');
    T.fill('flip', [v.A, v.D, E], 'piece-outline');
    T.arc('aA', v.A, v.D, v.B, 20, 'arc em').arc('aB', v.B, v.A, v.C, 20, 'arc em');
    T.arc('aC', v.C, v.B, v.D, 18, 'arc', 2).arc('aD', v.D, v.C, v.A, 18, 'arc', 2);
    return {
      scene: T.sc,
      steps: [
        {
          text: 'Trapezul <i>ABCD</i> e isoscel: <i>AD</i> = <i>BC</i> (liniuțele arată laturile egale).',
          because: "ipoteza e punctul de plecare: scriem ce se dă",
          focus: ['tAD','tBC'],
          apply: (s, a) => s.show(['tAD', 'tBC'], a),
        },
        {
          text: 'Ducem înălțimile <i>DE</i> și <i>CF</i>, perpendiculare pe baza mare.',
          because: "prin fiecare punct trece o singură perpendiculară pe baza mare",
          focus: ['DE','CF'],
          apply: (s, a) => s.show(['DE', 'CF', 'rE', 'rF', 'lE', 'lF'], a),
        },
        {
          text: 'Triunghiurile <i>ADE</i> și <i>BCF</i> sunt dreptunghice. Au ipotenuzele egale (<i>AD</i> = <i>BC</i>) și câte o catetă egală (<i>DE</i> = <i>CF</i> = <i>h</i>). Deci sunt congruente (cazul IC).',
          because: "două triunghiuri dreptunghice cu ipotenuza egală și o catetă egală sunt congruente (cazul IC); înălțimile sunt egale (lecția „Ce este un trapez”)",
          focus: ['ADE','BCF'],
          apply: (s, a) => s.show(['ADE', 'BCF'], a),
        },
        {
          text: 'Ca să vezi asta: răsturnăm triunghiul <i>ADE</i> peste axa trapezului. Cade exact peste <i>BCF</i>.',
          because: "triunghiurile congruente se pot suprapune prin mișcare (aceasta e doar imaginea; demonstrația e congruența de la pasul 3)",
          apply: async (s, a) => {
            await s.show(['flip'], a);
            pivot(s.get('flip'), pt(axis, v.A.y));
            await s.move('flip', [{ transform: 'scaleX(1)' }, { transform: 'scaleX(-1)' }], a, 1300);
          },
        },
        {
          text: 'Din congruență, unghiurile de lângă baza mare sunt egale: <b>∢<i>A</i> = ∢<i>B</i></b>.',
          because: "în triunghiuri congruente, unghiurile corespunzătoare sunt egale",
          focus: ['aA','aB'],
          apply: (s, a) => {
            s.hide(['flip']);
            return s.show(['aA', 'aB'], a);
          },
        },
        {
          text: 'Iar din lecția 4: ∢<i>D</i> = 180° − ∢<i>A</i> și ∢<i>C</i> = 180° − ∢<i>B</i>. Cum ∢<i>A</i> = ∢<i>B</i>, rezultă și <b>∢<i>C</i> = ∢<i>D</i></b>.',
          because: "unghiurile alăturate unei laturi neparalele sunt suplementare (lecția 4); cu ∢A = ∢B rezultă ∢C = ∢D",
          focus: ['aC','aD'],
          apply: (s, a) => s.show(['aC', 'aD'], a),
        },
      ],
    };
  },
};

const ex = (() => {
  const A = 70;
  return {
    problem: `<p>Trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are ∢<i>A</i> = ${A}°. Află celelalte trei unghiuri.</p>`,
    figure: () => sketch({ kind: 'isoscel', B: 10, b: 10 - 2 * (3 / Math.tan((A * Math.PI) / 180)), h: 3, equalLegs: true, angles: { A: `${A}°`, B: '?', C: '?', D: '?' } }),
    steps: [
      `Trapezul e isoscel, deci unghiurile de la baza mare sunt egale: ${calc(`∢B = ∢A = ${A}°`)}`,
      `∢<i>D</i> e alăturat cu ∢<i>A</i> pe latura <i>AD</i>: ${calc(`∢D = 180° − ${A}° = ${180 - A}°`)}`,
      `Unghiurile de la baza mică sunt și ele egale: ${calc(`∢C = ∢D = ${180 - A}°`)}`,
      `Verificare: ${calc(`${A} + ${A} + ${180 - A} + ${180 - A} = 360`)}`,
    ],
    answer: `Răspuns: <span class="mono">∢B = ${A}°</span>, <span class="mono">∢C = ∢D = ${180 - A}°</span>.`,
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'iso-c-din-a',
    make(rng) {
      const A = rng.int(35, 85);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are ∢<i>A</i> = ${A}°. Cât e ∢<i>C</i>?</p>`,
        answer: 180 - A,
        unit: '°',
        mistakes: [
          { value: A, msg: '∢C e la baza mică, nu la aceeași bază cu ∢A. Egal cu ∢A e ∢B.' },
          { value: 360 - A, msg: '360° e suma tuturor unghiurilor. Folosește perechea suplementară.' },
          { value: 90 - A, msg: 'Suma e 180°, nu 90°.' },
        ],
        hints: ['Unde stă ∢C? La baza mare sau la baza mică?', 'La isoscel, ∢C = ∢D. Iar ∢D se află din ∢A.', `∢D = 180° − ${A}°, deci și ∢C la fel.`],
        help: { words: `La trapezul isoscel, unghiurile de la aceeași bază sunt egale. ∢C = ∢D.`, life: `O poartă în formă de trapez isoscel e simetrică: colțurile de sus sunt egale, la fel și cele de jos.`, steps: [`∢C = ∢D.`, `∢A + ∢D = 180°.`, `∢D = 180° − ${A}°.`, `∢C = ${180 - A}°.`] },
        explain: `<p>${calc(`∢C = ∢D = 180° − ${A}° = ${180 - A}°`)}</p>`,
      };
    },
  },
  {
    id: 'iso-b-din-d',
    make(rng) {
      const D = rng.int(95, 145);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are ∢<i>D</i> = ${D}°. Cât e ∢<i>B</i>?</p>`,
        answer: 180 - D,
        unit: '°',
        mistakes: [
          { value: D, msg: '∢B e la baza mare, ∢D la baza mică. Nu sunt egale.' },
          { value: 360 - D, msg: 'Folosește perechea suplementară (180°), nu suma tuturor (360°).' },
        ],
        hints: ['Ce unghi e egal cu ∢D în trapezul isoscel?', '∢C = ∢D, iar ∢B + ∢C = 180°.', `∢B = 180° − ${D}°.`],
        help: { words: `La trapezul isoscel, ∢C = ∢D. Iar ∢B + ∢C = 180°.`, life: `O poartă în formă de trapez isoscel e simetrică: colțurile de sus sunt egale între ele.`, steps: [`∢C = ∢D = ${D}°.`, `∢B + ∢C = 180°.`, `∢B = 180° − ${D}°.`, `∢B = ${180 - D}°.`] },
        explain: `<p>${calc(`∢C = ∢D = ${D}°`)}${calc(`∢B = 180° − ${D}° = ${180 - D}°`)}</p>`,
      };
    },
  },
  {
    id: 'iso-diferenta',
    make(rng) {
      const d = 2 * rng.int(5, 40);
      const A = (180 - d) / 2;
      return {
        type: 'numeric',
        prompt: `<p>Într-un trapez isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>), ∢<i>C</i> e cu ${d}° mai mare decât ∢<i>A</i>. Cât e ∢<i>B</i>?</p>`,
        answer: A,
        unit: '°',
        mistakes: [
          { value: A + d, msg: `∢C și ∢D au câte ${A + d}°. ∢B e egal cu ∢A, cel mic.` },
          { value: 180 - d, msg: `Ai scăzut diferența din 180°. Rezultatul, ${180 - d}°, înseamnă de două ori ∢A, deci mai împarte la 2.` },
          { value: 90 - d, msg: 'Pornește de la ∢A + ∢D = 180°, cu ∢D = ∢C = ∢A + diferența.' },
        ],
        hints: [
          '∢D = ∢C, deci și ∢D e cu aceeași diferență mai mare decât ∢A.',
          `∢A + ∢D = 180°, adică ∢A + ∢A + ${d}° = 180°.`,
          `2 · ∢A = ${180 - d}°. Iar ∢B = ∢A.`,
        ],
        help: { words: `∢C = ∢D și ∢A = ∢B. Unghiurile de pe o latură neparalelă fac 180°.`, life: `Două colțuri de sus egale și două de jos egale. Cele de sus sunt mai mari.`, steps: [`∢D = ∢A + ${d}°.`, `∢A + ∢D = 180°, deci 2 · ∢A + ${d}° = 180°.`, `∢A = (180° − ${d}°) : 2.`, `∢B = ∢A = ${A}°.`] },
        explain: `<p>${calc(`2 · ∢A + ${d}° = 180° ⇒ ∢A = ${A}°`)}${calc(`∢B = ∢A = ${A}°`)}</p>`,
      };
    },
  },
];

export const isoUnghiQuiz: QuestionGen[] = [
  {
    id: 'iso-unghi-c',
    make(rng) {
      const A = rng.int(40, 80);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are ∢<i>B</i> = ${A}°. Cât e ∢<i>D</i>?</p>`,
        figure: () => sketch({ kind: 'isoscel', B: 10, b: 10 - 2 * (3 / Math.tan((A * Math.PI) / 180)), h: 3, equalLegs: true, angles: { B: `${A}°`, D: '?' } }),
        answer: 180 - A,
        unit: '°',
        mistakes: [
          { value: A, msg: '∢D nu e la aceeași bază cu ∢B. Egal cu ∢B e doar ∢A.' },
          { value: 360 - A, msg: '∢B și ∢C au împreună 180°, iar ∢D e egal cu ∢C.' },
        ],
        explain: `<p>${calc(`∢D = ∢C = 180° − ${A}° = ${180 - A}°`)}</p>`,
      };
    },
  },
  {
    id: 'iso-oarecare',
    make: () => ({
      type: 'choice',
      prompt: '<p>Un trapez <b>oarecare</b> <i>ABCD</i> are ∢<i>A</i> = 70°. Ce poți spune despre ∢<i>B</i>?</p>',
      options: [
        { text: 'nu se poate afla doar din atât', correct: true },
        { text: '∢B = 70°, la fel ca unghiul ∢A', why: 'Ar fi adevărat doar dacă trapezul ar fi isoscel. Aici nu știm asta.' },
        { text: '∢B = 110°', why: '110° e ∢D, perechea lui ∢A de pe latura AD. Despre ∢B nu știm nimic.' },
        { text: '∢B = 20°', why: 'Nu există nicio regulă care să lege așa ∢A și ∢B.' },
      ],
      explain: 'Dacă nu știi că trapezul e isoscel, ∢B poate avea și alte valori decât 70°.',
    }),
  },
  {
    id: 'iso-unghi-a-din-d',
    make(rng) {
      const D = rng.int(95, 150);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are ∢<i>D</i> = ${D}°. Cât e ∢<i>A</i>?</p>`,
        answer: 180 - D,
        unit: '°',
        mistakes: [{ value: D, msg: '∢A și ∢D sunt pe aceeași latură neparalelă, deci suplementare.' }],
        explain: `<p>${calc(`∢A = 180° − ${D}° = ${180 - D}°`)}</p>`,
      };
    },
  },
  {
    id: 'iso-care-egale',
    make: () => ({
      type: 'choice',
      prompt: '<p>În trapezul isoscel <i>ABCD</i> cu <i>AB</i> ∥ <i>CD</i>, care unghiuri sunt egale?</p>',
      options: [
        { text: '∢A = ∢B și ∢C = ∢D', correct: true },
        { text: '∢A = ∢C și ∢B = ∢D', why: 'Așa e la paralelogram: unghiurile opuse sunt egale. La trapezul isoscel, unghiurile egale sunt cele de lângă aceeași bază.' },
        { text: '∢A = ∢D și ∢B = ∢C', why: '∢A și ∢D sunt suplementare (180°). Ar fi egale doar dacă ar avea 90° fiecare.' },
        { text: 'toate patru', why: 'Atunci ar avea toate 90°, iar figura ar fi dreptunghi, nu trapez.' },
      ],
      explain: 'Unghiurile egale sunt cele de lângă aceeași bază: două la baza mare, două la baza mică.',
    }),
  },
];

export const isoUnghiuri: LessonDef = {
  id: 'isoscel-unghiurile',
  title: 'Trapezul isoscel: unghiurile de la baze',
  short: '∢A = ∢B, ∢C = ∢D',
  kind: 'full',
  scope: 'doar la trapezul isoscel',
  statement: `${ISO_DEF}
    <p>Într-un trapez isoscel, <b>unghiurile de lângă aceeași bază sunt egale</b>: cele două de lângă baza mare între ele, cele două de lângă baza mică între ele.</p>`,
  formula: '∢A = ∢B<br>∢C = ∢D<small>doar dacă AD = BC</small>',
  margin: {
    statement: 'La trapezul oarecare nu e neapărat adevărat. Verifică în desen.',
    explore: 'Apasă „oarecare” și trage de C: unghiurile de jos nu mai sunt egale.',
    pitfalls: 'Sunt egale unghiurile de lângă aceeași bază: A cu B, C cu D.',
  },
  explore: {
    title: 'Compară cu un trapez oarecare',
    intro: 'Compară cele două tipuri. La isoscel trage de colțuri: unghiurile roșii rămân egale între ele, la fel cele albastre.',
    mount(host) {
      const fig = trapFigure({
        kind: 'isoscel',
        kindSwitch: ['isoscel', 'oarecare'],
        // latura AD și unghiul A se răstoarnă peste axă: la isoscel cad exact pe BC și pe unghiul B
        afterIntro: (f) => mirrorAnim(f, (m) => `M${m.v.A.x},${m.v.A.y} L${m.v.D.x},${m.v.D.y} ${arcPath(m.v.A, m.v.D, m.v.B, 20)}`),
        overlays: [
          pathOverlay((m) => (isIso(m) ? `${ticksPath(m.v.A, m.v.D, 1)} ${ticksPath(m.v.B, m.v.C, 1)}` : ''), 'mark'),
          angleOverlay((m) => [m.v.A, m.v.D, m.v.B], (m) => deg(r0(m.angA)), 'arc em'),
          angleOverlay((m) => [m.v.B, m.v.A, m.v.C], (m) => deg(r0(m.angB)), 'arc em'),
          angleOverlay((m) => [m.v.C, m.v.B, m.v.D], (m) => deg(r0(m.angC)), 'arc', 18, 2),
          angleOverlay((m) => [m.v.D, m.v.C, m.v.A], (m) => deg(r0(m.angD)), 'arc', 18, 2),
        ],
        readout: (m) => [
          { label: 'AD / BC', value: `${isExact(m.AD) ? '' : '≈ '}${cmv(m.AD)} / ${isExact(m.BC) ? '' : '≈ '}${cmv(m.BC)}` },
          { label: '∢A / ∢B', value: `${r0(m.angA)}° / ${r0(m.angB)}°`, em: true },
          { label: '∢D / ∢C', value: `${r0(m.angD)}° / ${r0(m.angC)}°` },
        ],
        check: (m) =>
          isIso(m)
            ? 'Laturile neparalele sunt egale, deci ∢<i>A</i> = ∢<i>B</i> și ∢<i>C</i> = ∢<i>D</i>.'
            : Math.abs(m.angA - m.angB) < 0.5
              ? 'Ai tras colțurile până când a ieșit simetric, deci acum e chiar isoscel.'
              : '<i>AD</i> ≠ <i>BC</i>, deci trapezul nu e isoscel. Vezi că nici unghiurile ∢<i>A</i> și ∢<i>B</i> nu sunt egale.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'ABCD e trapez și ∢A = 70°, deci ∢B = 70°.',
      why: 'Egalitatea e adevărată doar la trapezul isoscel. Enunțul trebuie să spună „isoscel” sau AD = BC.',
      right: 'Dacă AD = BC, atunci ∢B = 70°. Fără această informație nu știm cât e ∢B.',
    },
    {
      wrong: 'Trapezul e isoscel și ∢A = 70°, deci ∢C = 70°.',
      why: '∢A și ∢C sunt opuse. Egale sunt unghiurile de lângă aceeași bază.',
      right: '∢B = 70°, iar ∢C = ∢D = 180° − 70° = 110°.',
    },
    {
      wrong: 'Trapezul e isoscel și ∢A = 70°, deci ∢D = 70°.',
      why: 'Pe latura neparalelă unghiurile fac împreună 180°, la orice trapez, inclusiv la cel isoscel.',
      right: '∢D = 180° − 70° = 110°.',
    },
  ],
  exercises,
  quiz: isoUnghiQuiz,
};
