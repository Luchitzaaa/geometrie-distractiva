import type { LessonDef, QuestionGen, ExerciseGen } from '../../../core/types';
import { trapFigure, angleOverlay } from '../figure';
import { add, sub, scale, unit, pt } from '../../../core/geometry';
import { deg, num } from '../../../core/format';
import { TrapScene, shapeVerts, calc, shapeFromAngles } from '../kit';
import { sketch } from '../sketch';
import { unghiSuplementar } from '../formulas';

const r0 = (v: number) => Math.round(v);

const proof: LessonDef['proof'] = {
  intro: 'Avem nevoie doar de dreptele paralele tăiate de o secantă (clasa a VI-a).',
  hypothesis: 'Trapez <i>ABCD</i>, <i>AB</i> ∥ <i>CD</i>.',
  conclusion: '∢<i>A</i> + ∢<i>D</i> = 180° și ∢<i>B</i> + ∢<i>C</i> = 180°.',
  academic: [
    {
      title: 'Unghiurile alăturate unei laturi neparalele',
      teorema: 'Într-un trapez, unghiurile alăturate unei laturi neparalele sunt suplementare.',
      ipoteza: '<i>ABCD</i> trapez, <i>AB</i> ∥ <i>CD</i>.',
      concluzie: 'm(∢<i>A</i>) + m(∢<i>D</i>) = 180°; m(∢<i>B</i>) + m(∢<i>C</i>) = 180°.',
      pasi: [
        'Fie <i>P</i> pe prelungirea lui [<i>AD</i>], cu <i>D</i> între <i>A</i> și <i>P</i>.',
        '<i>AB</i> ∥ <i>CD</i>, secanta <i>AP</i>: ∢<i>DAB</i> și ∢<i>PDC</i> sunt corespondente (<i>B</i> și <i>C</i> sunt de aceeași parte a secantei <i>AP</i>), deci m(∢<i>PDC</i>) = m(∢<i>A</i>).',
        '∢<i>PDC</i> și ∢<i>ADC</i> sunt adiacente suplementare (<i>A</i>, <i>D</i>, <i>P</i> coliniare), deci m(∢<i>PDC</i>) + m(∢<i>ADC</i>) = 180°.',
        'Înlocuind: m(∢<i>A</i>) + m(∢<i>D</i>) = 180°. La fel, cu secanta <i>BC</i>: m(∢<i>B</i>) + m(∢<i>C</i>) = 180°. ∎',
      ],
    },
  ],
  build(variant) {
    const v = shapeVerts('oarecare', variant, 230, 10);
    const T = new TrapScene(v, 'unghiurile alăturate unei laturi neparalele');
    const dir = unit(sub(v.D, v.A));
    const beyond = add(v.D, scale(dir, 60));
    const before = sub(v.A, scale(dir, 30));
    T.seg('sec', before, beyond, 'aux dashed', 'aux');
    T.arc('aA', v.A, v.D, v.B, 20, 'arc em');
    T.arc('aD', v.D, v.C, v.A, 20, 'arc', 2);
    // copia unghiului A, care „alunecă” de-a lungul secantei până în D
    T.arc('aCopy', v.A, v.D, v.B, 20, 'arc em');
    T.arc('aCorr', v.D, beyond, v.C, 20, 'arc em');
    T.label('l180', pt(v.D.x - 6, v.D.y - 40), '180°', 'lbl hand-lbl');
    T.arc('aB', v.B, v.A, v.C, 20, 'arc em');
    T.arc('aC', v.C, v.B, v.D, 20, 'arc', 2);
    const shift = sub(v.D, v.A);
    return {
      scene: T.sc,
      steps: [
        {
          text: 'Ne uităm la latura neparalelă <i>AD</i> și la cele două unghiuri de la capetele ei: ∢<i>A</i> (roșu) și ∢<i>D</i>.',
          because: "ipoteza e punctul de plecare: scriem ce se dă",
          focus: ['aA','aD'],
          apply: (s, a) => s.show(['aA', 'aD'], a),
        },
        {
          text: 'Prelungim latura <i>AD</i> dincolo de <i>D</i>. Dreapta <i>AD</i> e o secantă care taie cele două baze paralele.',
          because: "o dreaptă care taie două paralele este secantă",
          focus: ['sec'],
          apply: (s, a) => s.show(['sec'], a),
        },
        {
          text: 'Mutăm unghiul <i>A</i> de-a lungul secantei, până în <i>D</i>. Se potrivește exact pe unghiul dintre prelungire și <i>DC</i>, pentru că sunt unghiuri corespondente (<i>AB</i> ∥ <i>CD</i>).',
          because: "două drepte paralele tăiate de o secantă formează unghiuri corespondente congruente",
          focus: ['aCorr'],
          apply: async (s, a) => {
            await s.show(['aCopy'], a);
            await s.move('aCopy', [{ transform: 'translate(0px, 0px)' }, { transform: `translate(${shift.x}px, ${shift.y}px)` }], a, 1200);
            s.hide(['aCopy']);
            await s.show(['aCorr'], false);
          },
        },
        {
          text: 'Unghiul mutat și ∢<i>D</i> stau unul lângă altul pe o dreaptă, deci împreună fac 180°. Așa că <b>∢<i>A</i> + ∢<i>D</i> = 180°</b>.',
          because: "unghiurile adiacente suplementare au suma 180° (stau pe aceeași dreaptă)",
          focus: ['aCorr','aD','l180'],
          apply: (s, a) => s.show(['l180'], a),
        },
        {
          text: 'Același raționament merge pe latura <i>BC</i>: <b>∢<i>B</i> + ∢<i>C</i> = 180°</b>.',
          because: "același motiv, cu secanta BC",
          focus: ['aB','aC'],
          apply: (s, a) => s.show(['aB', 'aC'], a),
        },
      ],
    };
  },
};

const ex = (() => {
  const A = 65;
  const B = 48;
  return {
    problem: `<p>În trapezul <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>), ∢<i>A</i> = ${A}° și ∢<i>B</i> = ${B}°. Află ∢<i>C</i> și ∢<i>D</i>.</p>`,
    figure: () => sketch({ kind: 'oarecare', B: 12, h: 4, ...shapeFromAngles(A, B), angles: { A: `${A}°`, B: `${B}°`, C: '?', D: '?' } }),
    steps: [
      `∢<i>A</i> și ∢<i>D</i> sunt alăturate laturii <i>AD</i>: ${calc(`∢D = 180° − ${A}° = ${unghiSuplementar(A)}°`)}`,
      `∢<i>B</i> și ∢<i>C</i> sunt alăturate laturii <i>BC</i>: ${calc(`∢C = 180° − ${B}° = ${unghiSuplementar(B)}°`)}`,
      `Verificare: ${calc(`${A} + ${B} + ${unghiSuplementar(B)} + ${unghiSuplementar(A)} = 360`)}, adică suma unghiurilor oricărui patrulater.`,
    ],
    answer: `Răspuns: <span class="mono">∢C = ${unghiSuplementar(B)}°</span>, <span class="mono">∢D = ${unghiSuplementar(A)}°</span>.`,
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'unghi-d-din-a',
    make(rng) {
      const A = rng.int(35, 140);
      return {
        type: 'numeric',
        prompt: `<p>În trapezul <i>ABCD</i> cu <i>AB</i> ∥ <i>CD</i>, ∢<i>A</i> = ${A}°. Cât e ∢<i>D</i>?</p>`,
        answer: 180 - A,
        unit: '°',
        mistakes: [
          { value: A, msg: '∢A și ∢D nu sunt egale, ci suplementare: împreună fac 180°.' },
          { value: 90 - A, msg: 'Asta ar fi complementul (90°). Aici suma e 180°.' },
          { value: 360 - A, msg: '360° e suma tuturor celor patru unghiuri. Doar ∢A și ∢D fac 180°.' },
        ],
        hints: ['∢A și ∢D sunt la capetele aceleiași laturi neparalele.', 'Unghiurile alăturate unei laturi neparalele au suma 180°.', `∢D = 180° − ${A}°.`],
        help: { words: `Unghiurile de pe aceeași latură neparalelă au suma 180°. AD e o astfel de latură.`, life: `O linie dreaptă traversează două șine paralele. Unghiurile de aceeași parte a ei fac împreună 180°.`, steps: [`AD e secanta bazelor AB și CD.`, `∢A + ∢D = 180°.`, `∢D = 180° − ${A}°.`, `∢D = ${180 - A}°.`] },
        explain: `<p>${calc(`∢D = 180° − ${A}° = ${180 - A}°`)}</p>`,
      };
    },
  },
  {
    id: 'unghi-b-din-c',
    make(rng) {
      const A = rng.int(40, 129);
      const C = rng.int(A + 1, 130); // A ≠ C: altfel figura ar fi paralelogram
      return {
        type: 'numeric',
        prompt: `<p>În trapezul <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) știm ∢<i>A</i> = ${A}° și ∢<i>C</i> = ${C}°. Cât e ∢<i>B</i>?</p>`,
        answer: 180 - C,
        unit: '°',
        mistakes: [
          { value: 180 - A, msg: 'Asta e ∢D, perechea lui ∢A. ∢B face pereche cu ∢C (latura BC).' },
          { value: C, msg: '∢B și ∢C sunt suplementare, nu egale.' },
          { value: 360 - A - C, msg: 'Din 360° mai trebuia scăzut și ∢D. Mai simplu: ∢B + ∢C = 180°.' },
        ],
        hints: ['Care unghi stă pe aceeași latură neparalelă cu ∢B?', '∢B și ∢C sunt la capetele laturii BC.', `∢B = 180° − ${C}°. ∢A nu e necesar.`],
        help: { words: `∢B și ∢C stau pe latura BC. Ele fac împreună 180°.`, life: `O linie dreaptă traversează două șine paralele. Unghiurile de aceeași parte a ei fac împreună 180°.`, steps: [`BC e secanta bazelor AB și CD.`, `∢B + ∢C = 180°.`, `∢B = 180° − ${C}°.`, `∢B = ${180 - C}°.`] },
        explain: `<p>${calc(`∢B = 180° − ∢C = 180° − ${C}° = ${180 - C}°`)} ∢<i>A</i> nu ne-a trebuit.</p>`,
      };
    },
  },
  {
    id: 'unghi-de-k-ori',
    make(rng) {
      const k = rng.pick([2, 3, 4, 5, 8, 9, 11]);
      const A = 180 / (k + 1);
      return {
        type: 'numeric',
        prompt: `<p>În trapezul <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>), ∢<i>D</i> e de ${k} ori mai mare decât ∢<i>A</i>. Cât e ∢<i>D</i>?</p>`,
        answer: k * A,
        unit: '°',
        mistakes: [
          { value: A, msg: `∢A are ${num(A)}°. Întrebarea cere ∢D, care e de ${k} ori mai mare.` },
          { value: 180 / k, msg: `Ai împărțit la ${k}. Dar 180° se împarte în ${k + 1} părți egale: o parte pentru ∢A și ${k} pentru ∢D.` },
          { value: (360 / (k + 1)) * k, msg: 'Suma lui ∢A și ∢D e 180°, nu 360°.' },
        ],
        hints: [
          '∢A + ∢D = 180°.',
          `Dacă ∢A e o parte, ∢D are ${k} părți. Împreună: ${k + 1} părți = 180°.`,
          `O parte = 180° : ${k + 1} = ${num(A)}°. ∢D = ${k} părți.`,
        ],
        help: { words: `∢A + ∢D = 180°. ∢D e de ${k} ori ∢A.`, life: `O jumătate de pizza (180°) tăiată în ${k + 1} felii egale. ∢A ia o felie, ∢D ia ${k}.`, steps: [`Împreună sunt ${k + 1} părți egale, cât 180°.`, `O parte = 180° : ${k + 1} = ${num(A)}°.`, `∢D are ${k} părți: ${k} · ${num(A)}°.`, `∢D = ${num(k * A)}°.`] },
        explain: `<p>${calc(`∢A = 180° : ${k + 1} = ${num(A)}°`)}${calc(`∢D = ${k} · ${num(A)}° = ${num(k * A)}°`)}</p>`,
      };
    },
  },
];

export const unghiQuiz: QuestionGen[] = [
  {
    id: 'unghi-supl',
    make(rng) {
      const d = 2 * rng.int(5, 60);
      const A = (180 - d) / 2;
      return {
        type: 'numeric',
        prompt: `<p>În trapezul <i>ABCD</i> cu <i>AB</i> ∥ <i>CD</i>, ∢<i>D</i> este cu ${d}° mai mare decât ∢<i>A</i>. Cât e ∢<i>A</i>?</p>`,
        answer: A,
        unit: '°',
        mistakes: [
          { value: 180 - d, msg: 'Ai obținut dublul lui ∢A. Mai împarte la 2.' },
          { value: A + d, msg: 'Acesta e ∢D, cel mai mare. Se cere ∢A.' },
        ],
        explain: `<p>∢<i>A</i> + ∢<i>D</i> = 180°.${calc(`∢A = (180° − ${d}°) : 2 = ${A}°`)}</p>`,
      };
    },
  },
  {
    id: 'unghi-perechea',
    make: () => ({
      type: 'choice',
      prompt: '<p>În trapezul <i>ABCD</i> cu <i>AB</i> ∥ <i>CD</i>, care două unghiuri au <b>mereu</b> suma 180°?</p>',
      options: [
        { text: '∢A și ∢D', correct: true },
        { text: '∢A și ∢B', why: 'Ele stau pe aceeași bază, AB. Suma lor nu e fixă; de exemplu, 70° + 50° = 120°.' },
        { text: '∢A și ∢C', why: 'Sunt unghiuri opuse. Suma lor nu e fixă la un trapez oarecare.' },
        { text: '∢C și ∢D', why: 'Stau pe baza CD. Suma lor nu e fixă.' },
      ],
      explain: 'Perechile suplementare sunt pe laturile neparalele: A cu D și B cu C.',
    }),
  },
  {
    id: 'unghi-c-din-b',
    make(rng) {
      const B = rng.int(30, 150);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul <i>ABCD</i> are <i>AB</i> ∥ <i>CD</i> și ∢<i>B</i> = ${B}°. Cât e ∢<i>C</i>?</p>`,
        // ∢A e ales doar pentru desen (∢A + ∢B < 180°, ca AB să rămână baza mare); ∢B e desenat exact cât scrie
        figure: () => sketch({ kind: 'oarecare', B: 12, h: 4, ...shapeFromAngles(Math.min(70, 165 - B), B), angles: { B: `${B}°`, C: '?' } }),
        answer: 180 - B,
        unit: '°',
        mistakes: [
          { value: B, msg: '∢B și ∢C sunt alăturate laturii BC, deci suplementare, nu egale.' },
          { value: 360 - B, msg: '∢B și ∢C au împreună 180°. 360° e suma tuturor unghiurilor.' },
        ],
        explain: `<p>${calc(`∢C = 180° − ${B}° = ${180 - B}°`)}</p>`,
      };
    },
  },
  {
    id: 'unghi-suma-toate',
    make: () => ({
      type: 'numeric',
      prompt: '<p>Cât e suma tuturor celor patru unghiuri ale unui trapez?</p>',
      answer: 360,
      unit: '°',
      mistakes: [
        { value: 180, msg: '180° e suma unghiurilor unui triunghi. La trapez, 180° fac doar ∢A și ∢D, iar ∢B și ∢C mai adaugă încă 180°.' },
        { value: 720, msg: 'Prea mult: (∢A + ∢D) + (∢B + ∢C) = 180° + 180°.' },
      ],
      explain: `<p>${calc('(∢A + ∢D) + (∢B + ∢C) = 180° + 180° = 360°')}</p>`,
    }),
  },
];

export const unghiuriLesson: LessonDef = {
  id: 'unghiurile-alaturate',
  title: 'Unghiurile alăturate unei laturi neparalele',
  short: '∢A + ∢D = 180°, ∢B + ∢C = 180°',
  kind: 'full',
  scope: 'orice trapez',
  statement: `
    <p>Ia o latură neparalelă, de exemplu <i>AD</i>. Unghiurile de la capetele ei, ∢<i>A</i> și ∢<i>D</i>, au împreună <b>180°</b>. Spunem că sunt <b>suplementare</b>.</p>
    <p>La fel pe cealaltă latură neparalelă: ∢<i>B</i> + ∢<i>C</i> = 180°.</p>`,
  formula: '∢A + ∢D = 180°<br>∢B + ∢C = 180°',
  margin: {
    statement: 'Se mai numesc „unghiuri interne de aceeași parte a secantei”.',
    explore: 'Când ∢A se mărește, ∢D se micșorează exact cu cât a crescut ∢A.',
    pitfalls: 'Perechile stau la capetele laturilor neparalele, nu ale bazelor.',
  },
  explore: {
    intro: 'Trage de colțuri și urmărește unghiurile. Cele roșii sunt perechea de pe latura <i>AD</i>.',
    mount(host) {
      const fig = trapFigure({
        kind: 'oarecare',
        overlays: [
          angleOverlay((m) => [m.v.A, m.v.D, m.v.B], (m) => deg(r0(m.angA)), 'arc em'),
          angleOverlay((m) => [m.v.D, m.v.C, m.v.A], (m) => deg(r0(m.angD)), 'arc em', 20, 2),
          angleOverlay((m) => [m.v.B, m.v.A, m.v.C], (m) => deg(r0(m.angB))),
          angleOverlay((m) => [m.v.C, m.v.B, m.v.D], (m) => deg(r0(m.angC)), 'arc', 20, 2),
        ],
        readout: (m) => [
          { label: '∢A + ∢D', value: `${r0(m.angA)}° + ${r0(m.angD)}° = ${r0(m.angA) + r0(m.angD)}°`, em: true },
          { label: '∢B + ∢C', value: `${r0(m.angB)}° + ${r0(m.angC)}° = ${r0(m.angB) + r0(m.angC)}°` },
        ],
        check: () => 'Oricum ai trage, fiecare pereche dă 180°. Unghiurile sunt rotunjite la grad.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: '∢A = 70°, deci ∢B = 180° − 70° = 110°.',
      why: '∢A și ∢B stau pe aceeași bază. Suma de 180° e pentru unghiurile de la capetele unei laturi neparalele.',
      right: '∢D = 180° − 70° = 110°. Despre ∢B, doar din ∢A nu aflăm nimic.',
    },
    {
      wrong: '∢A = 70°, deci și ∢D = 70°.',
      why: 'Pe o latură neparalelă unghiurile se completează până la 180°. Sunt egale numai când amândouă au 90°.',
      right: '∢D = 180° − 70° = 110°.',
    },
    {
      wrong: '∢A + ∢B + ∢C + ∢D = 180°.',
      why: '180° e suma unghiurilor într-un triunghi. Trapezul are două perechi care fac fiecare 180°.',
      right: 'Suma unghiurilor unui patrulater e 360°, deci și a unui trapez. De exemplu: 70° + 60° + 120° + 110° = 360°.',
    },
  ],
  exercises,
  quiz: unghiQuiz,
};
