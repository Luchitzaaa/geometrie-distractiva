import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, pathOv, textOv } from '../../../core/dragfig';
import { PolyScene, pivotAt, rot } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, mid, add, scale, unit, sub } from '../../../core/geometry';
import { arcPath, bisectorPoint } from '../../../core/svg';
import { calc, dragTriangle } from '../../common';
import { TRI, triFromAngles, triAngles, triAngleOvs } from '../kit';
import { unghiAlTreilea, unghiExterior } from '../formulas';
import { figAlTreilea, figEchiUnghi, figExterior, figExteriorC } from '../figs';

const proof: ProofDef = {
  intro: 'Avem nevoie de o paralelă și de unghiurile alterne interne, din clasa a VI-a.',
  hypothesis: 'Δ<i>ABC</i> oarecare.',
  conclusion: '∢<i>A</i> + ∢<i>B</i> + ∢<i>C</i> = 180°.',
  academic: [
    {
      title: 'Suma unghiurilor unui triunghi',
      teorema: 'Suma măsurilor unghiurilor unui triunghi este 180°.',
      ipoteza: 'Δ<i>ABC</i>.',
      concluzie: 'm(∢<i>A</i>) + m(∢<i>B</i>) + m(∢<i>C</i>) = 180°.',
      pasi: [
        'Prin <i>C</i> ducem dreapta <i>d</i> ∥ <i>AB</i> (există și este unică, axioma paralelelor).',
        'Alegem <i>D</i>, <i>E</i> ∈ <i>d</i>, cu <i>C</i> între <i>D</i> și <i>E</i>, astfel încât <i>D</i> și <i>B</i> sunt de părți diferite ale dreptei <i>AC</i>, iar <i>E</i> și <i>A</i> sunt de părți diferite ale dreptei <i>BC</i>.',
        '<i>d</i> ∥ <i>AB</i>, secanta <i>AC</i>: ∢<i>CAB</i> și ∢<i>ACD</i> sunt alterne interne, deci m(∢<i>ACD</i>) = m(∢<i>A</i>).',
        '<i>d</i> ∥ <i>AB</i>, secanta <i>BC</i>: ∢<i>CBA</i> și ∢<i>BCE</i> sunt alterne interne, deci m(∢<i>BCE</i>) = m(∢<i>B</i>).',
        'Din alegerea lui <i>D</i> și <i>E</i>, [<i>CA</i> e între [<i>CD</i> și [<i>CB</i>, iar [<i>CB</i> e între [<i>CA</i> și [<i>CE</i>. Deci ∢<i>DCA</i>, ∢<i>ACB</i>, ∢<i>BCE</i> sunt adiacente și împreună formează unghiul alungit <i>DCE</i>: m(∢<i>DCA</i>) + m(∢<i>ACB</i>) + m(∢<i>BCE</i>) = 180°.',
        'Înlocuind: m(∢<i>A</i>) + m(∢<i>C</i>) + m(∢<i>B</i>) = 180°. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt triunghi',
  build(variant) {
    const [A, B, C] = TRI[variant % TRI.length];
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'suma unghiurilor unui triunghi' });
    const Lp = pt(Math.max(8, C.x - 160), C.y);
    const Rp = pt(Math.min(392, C.x + 160), C.y);
    P.seg('par', Lp, Rp, 'aux dashed', 'aux');
    P.label('dlbl', pt(Rp.x - 8, Rp.y - 10), 'd', 'lbl small');
    P.arc('aA', A, B, C, 34, 'arc em');
    P.arc('aB', B, C, A, 30, 'arc', 2);
    P.arc('aC', C, A, B, 22, 'arc', 1);
    P.arc('mA', A, B, C, 34, 'arc em');
    P.arc('cA', C, Lp, A, 34, 'arc em');
    P.arc('mB', B, C, A, 30, 'arc', 2);
    P.arc('cB', C, B, Rp, 30, 'arc', 2);
    P.label('l180', pt(C.x, C.y - 34), '180°', 'lbl hand-lbl');
    pivotAt(P.sc.get('mA'), mid(A, C));
    pivotAt(P.sc.get('mB'), mid(B, C));
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Avem un triunghi oarecare <i>ABC</i>. Vrem să arătăm că ∢<i>A</i> + ∢<i>B</i> + ∢<i>C</i> = 180°.',
          because: "ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm",
          focus: ['aA','aB','aC'],
          apply: (s, a) => s.show(['aA', 'aB', 'aC'], a),
        },
        {
          text: 'Prin vârful <i>C</i> ducem dreapta <i>d</i>, paralelă cu <i>AB</i>.',
          because: "printr-un punct exterior unei drepte trece o singură paralelă la ea",
          focus: ['par'],
          apply: (s, a) => s.show(['par', 'dlbl'], a),
        },
        {
          text: 'Rotim unghiul <i>A</i> cu 180° în jurul mijlocului lui <i>AC</i>. Ajunge lângă <i>C</i>, între <i>d</i> și <i>CA</i>. Cele două unghiuri sunt alterne interne (<i>d</i> ∥ <i>AB</i>, secanta <i>AC</i>), deci sunt egale.',
          because: "două drepte paralele tăiate de o secantă formează unghiuri alterne interne congruente",
          focus: ['cA'],
          apply: async (s, a) => {
            await s.show(['mA'], a);
            await s.move('mA', rot(180), a, 1100);
            s.hide(['mA']);
            await s.show(['cA'], false);
          },
        },
        {
          text: 'La fel cu unghiul <i>B</i>, în jurul mijlocului lui <i>BC</i>: ajunge între <i>CB</i> și <i>d</i>. Și aceste două unghiuri sunt alterne interne.',
          because: "același motiv, cu secanta BC",
          focus: ['cB'],
          apply: async (s, a) => {
            await s.show(['mB'], a);
            await s.move('mB', rot(180), a, 1100);
            s.hide(['mB']);
            await s.show(['cB'], false);
          },
        },
        {
          text: 'Acum, în <i>C</i>, cele trei unghiuri stau unul lângă altul și umplu dreapta <i>d</i>: un unghi alungit, de 180°. Deci <b>∢<i>A</i> + ∢<i>B</i> + ∢<i>C</i> = 180°</b>.',
          because: "unghiurile așezate unul lângă altul, pe aceeași parte a dreptei, formează un unghi alungit de 180°",
          focus: ['cA','cB','aC'],
          apply: (s, a) => s.show(['l180'], a),
        },
      ],
    };
  },
};

const ex = (() => {
  const a = 50;
  const b = 65;
  const c = unghiAlTreilea(a, b);
  const t = triFromAngles(a, b);
  const D = add(t.C, scale(unit(sub(t.C, t.B)), 2.2));
  return {
    problem: `<p>În triunghiul <i>ABC</i>, ∢<i>A</i> = ${a}° și ∢<i>B</i> = ${b}°. Află ∢<i>C</i> și unghiul exterior din <i>C</i> (∢<i>ACD</i>, unde <i>D</i> e pe prelungirea lui <i>BC</i>).</p>`,
    figure: () =>
      sketchFig({
        pts: { ...t, D },
        shape: ['A', 'B', 'C'],
        segs: [{ a: 'C', b: 'D', cls: 'aux dashed' }],
        angles: [
          { v: 'A', a: 'B', b: 'C', t: `${a}°` },
          { v: 'B', a: 'C', b: 'A', t: `${b}°`, count: 2 },
          { v: 'C', a: 'A', b: 'D', t: '?', em: true },
        ],
      }),
    steps: [
      `Suma unghiurilor e 180°: ${calc(`∢C = 180° − ${a}° − ${b}° = ${c}°`)}`,
      `Unghiul exterior și ∢<i>C</i> fac împreună 180° (sunt suplementare): ${calc(`∢ACD = 180° − ${c}° = ${180 - c}°`)}`,
      `Verificare: unghiul exterior e suma celor două unghiuri interioare neadiacente, ${calc(`${a}° + ${b}° = ${unghiExterior(a, b)}°`)}`,
    ],
    answer: `Răspuns: <span class="mono">∢C = ${c}°</span>, <span class="mono">∢ACD = ${180 - c}°</span>.`,
  };
})();

const RATIOS: [number, number, number][] = [
  [1, 2, 3],
  [2, 3, 4],
  [1, 1, 2],
  [3, 4, 5],
  [1, 3, 5],
  [2, 3, 5],
  [1, 2, 6],
  [4, 5, 6],
  [1, 4, 7],
  [2, 3, 7],
];

const exercises: ExerciseGen[] = [
  {
    id: 'tr-al-treilea',
    make(rng) {
      const a = rng.int(25, 95);
      const b = rng.int(20, 155 - a);
      const c = unghiAlTreilea(a, b);
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi are două unghiuri de ${a}° și ${b}°. Cât are al treilea unghi?</p>`,
        figure: () => figAlTreilea(a, b),
        answer: c,
        unit: '°',
        mistakes: [
          { value: 360 - a - b, msg: 'Ai scăzut din 360°. 360° e suma unghiurilor unui patrulater; la triunghi suma e 180°.' },
          { value: 180 - a, msg: `Ai scăzut doar ${a}°. Din 180° se scad ambele unghiuri cunoscute.` },
          { value: a + b, msg: 'Asta e suma celor două unghiuri. Al treilea e cât le mai lipsește până la 180°.' },
        ],
        hints: ['Cât e suma unghiurilor unui triunghi?', 'Suma e 180°. Scazi din ea ce știi deja.', `180° − ${a}° − ${b}°.`],
        help: { words: `Cele trei unghiuri ale unui triunghi au împreună 180°. Două sunt date.`, life: `O jumătate de pizza are 180°. O tai în trei felii. Știi două felii, afli a treia.`, steps: [`Suma celor trei unghiuri este 180°.`, `Cele două unghiuri date fac ${a}° + ${b}° = ${a + b}°.`, `Al treilea = 180° − ${a + b}°.`, `Al treilea unghi are ${c}°.`] },
        explain: `<p>${calc(`180° − ${a}° − ${b}° = ${c}°`)}</p>`,
      };
    },
  },
  {
    id: 'tr-exterior',
    make(rng) {
      const a = rng.int(25, 80);
      const b = rng.int(25, 80);
      return {
        type: 'numeric',
        prompt: `<p>În triunghiul <i>ABC</i>, ∢<i>A</i> = ${a}° și ∢<i>B</i> = ${b}°. Cât are unghiul exterior din vârful <i>C</i>?</p>`,
        figure: () => figExterior(a, b),
        answer: unghiExterior(a, b),
        unit: '°',
        mistakes: [
          { value: 180 - a - b, msg: 'Acesta e ∢C, unghiul din interior. Unghiul exterior e lângă el și împreună fac 180°.' },
          { value: 180 - a, msg: 'Ai scăzut doar ∢A din 180°. Unghiul exterior din C e suma lui ∢A și ∢B, cele două unghiuri care nu stau lângă el.' },
        ],
        hints: [
          'Unghiul exterior din C și ∢C sunt suplementare.',
          'Afli întâi ∢C, apoi scazi din 180°. Sau direct: unghiul exterior e suma celor două unghiuri interioare neadiacente.',
          `${a}° + ${b}°.`,
        ],
        help: { words: `Unghiul exterior din C e suma celorlalte două unghiuri: ∢A și ∢B.`, life: `Prelungești o latură a triunghiului, ca pe o rampă. Unghiul dintre rampă și cealaltă latură e cel exterior.`, steps: [`Unghiul exterior = suma celorlalte două unghiuri.`, `Ele sunt ∢A = ${a}° și ∢B = ${b}°.`, `${a}° + ${b}° = ${a + b}°.`, `Unghiul exterior are ${a + b}°.`] },
        explain: `<p>${calc(`∢C = 180° − ${a}° − ${b}° = ${180 - a - b}°`)}${calc(`unghiul exterior = 180° − ${180 - a - b}° = ${a + b}°`)} Adică exact ${a}° + ${b}°.</p>`,
      };
    },
  },
  {
    id: 'tr-raport',
    make(rng) {
      const [p, q, r] = rng.pick(RATIOS);
      const part = 180 / (p + q + r);
      const big = r * part;
      return {
        type: 'numeric',
        prompt: `<p>Unghiurile unui triunghi sunt direct proporționale cu ${p}, ${q} și ${r}. Cât are cel mai mare unghi?</p>`,
        answer: big,
        unit: '°',
        mistakes: [
          { value: part, msg: `${part}° e o singură parte. Cel mai mare unghi are ${r} părți.` },
          { value: (360 / (p + q + r)) * r, msg: 'Suma unghiurilor triunghiului e 180°, nu 360°.' },
          { value: p * part, msg: 'Acesta e cel mai mic unghi.' },
        ],
        hints: [
          `Gândește-te la părți: unghiurile au ${p}, ${q} și ${r} părți egale.`,
          `În total sunt ${p + q + r} părți, care fac 180°.`,
          `O parte = 180° : ${p + q + r} = ${part}°. Cel mai mare are ${r} părți.`,
        ],
        help: { words: `Unghiurile sunt în raportul ${p} : ${q} : ${r}. Împreună au 180°.`, life: `Împarți o jumătate de pizza (180°) în ${p + q + r} părți egale. Prima primește ${p} părți, a doua ${q}, a treia ${r}.`, steps: [`Numărul total de părți: ${p} + ${q} + ${r} = ${p + q + r}.`, `O parte = 180° : ${p + q + r} = ${part}°.`, `Cel mai mare unghi are ${r} părți.`, `${r} · ${part}° = ${big}°.`] },
        explain: `<p>${calc(`${p + q + r} părți = 180°, deci o parte = ${part}°`)}${calc(`cel mai mare unghi = ${r} · ${part}° = ${big}°`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'tr-q-treilea',
    make(rng) {
      const a = rng.int(30, 90);
      const b = rng.int(30, 140 - a);
      const t = triFromAngles(a, b);
      return {
        type: 'numeric',
        prompt: `<p>În triunghiul <i>ABC</i>, ∢<i>A</i> = ${a}°, ∢<i>B</i> = ${b}°. Cât e ∢<i>C</i>?</p>`,
        figure: () =>
          sketchFig({
            pts: t,
            shape: ['A', 'B', 'C'],
            angles: [
              { v: 'A', a: 'B', b: 'C', t: `${a}°` },
              { v: 'B', a: 'C', b: 'A', t: `${b}°`, count: 2 },
              { v: 'C', a: 'A', b: 'B', t: '?', em: true },
            ],
          }),
        answer: 180 - a - b,
        unit: '°',
        mistakes: [
          { value: 360 - a - b, msg: 'La triunghi suma unghiurilor e 180°, nu 360°.' },
          { value: a + b, msg: 'Aceasta e suma unghiurilor date, adică unghiul exterior din C.' },
        ],
        explain: `<p>${calc(`180° − ${a}° − ${b}° = ${180 - a - b}°`)}</p>`,
      };
    },
  },
  {
    id: 'tr-q-obtuze',
    make: () => ({
      type: 'choice',
      prompt: '<p>Poate un triunghi să aibă două unghiuri obtuze?</p>',
      options: [
        { text: 'Nu, niciodată', correct: true },
        { text: 'Da, dacă e isoscel', why: 'Două unghiuri obtuze au împreună peste 180°, oricum ar fi triunghiul.' },
        { text: 'Da, dacă al treilea unghi e foarte mic', why: 'Chiar și fără al treilea unghi, două unghiuri obtuze depășesc deja 180°.' },
        { text: 'Doar la triunghiul dreptunghic', why: 'Triunghiul dreptunghic are un unghi de 90°, iar celelalte două sunt ascuțite.' },
      ],
      idea: ['Un unghi obtuz are peste 90°. Suma celor trei unghiuri e doar 180°.', 'Adună două unghiuri mai mari de 90°. Mai rămâne loc pentru al treilea?'],
      explain: 'Un unghi obtuz are peste 90°. Două astfel de unghiuri ar avea împreună peste 180°, mai mult decât toate cele trei unghiuri la un loc.',
    }),
  },
  {
    id: 'tr-q-exterior',
    make(rng) {
      const c = rng.int(35, 140);
      return {
        type: 'numeric',
        prompt: `<p>Unghiul ∢<i>C</i> al unui triunghi are ${c}°. Cât are unghiul exterior din <i>C</i>?</p>`,
        figure: () => figExteriorC(c),
        answer: 180 - c,
        unit: '°',
        mistakes: [
          { value: c, msg: 'Unghiul exterior nu e egal cu ∢C. Stă lângă el, pe aceeași dreaptă, deci împreună fac 180°.' },
          { value: 360 - c, msg: 'Unghiul exterior și ∢C formează un unghi alungit, de 180°.' },
        ],
        idea: ['Unghiul exterior și unghiul din triunghi, din același vârf, fac împreună 180°.', 'Împreună formează un unghi alungit, adică un unghi de 180°.'],
        explain: `<p>${calc(`180° − ${c}° = ${180 - c}°`)}</p>`,
      };
    },
  },
  {
    id: 'tr-q-echi',
    make(rng) {
      const a = rng.pick([20, 30, 40, 50, 60, 70]);
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi are un unghi de ${a}°, iar celelalte două sunt egale între ele. Cât are fiecare dintre ele?</p>`,
        figure: () => figEchiUnghi(a),
        answer: (180 - a) / 2,
        unit: '°',
        mistakes: [
          { value: 180 - a, msg: `${180 - a}° e suma celor două unghiuri egale. Fiecare are jumătate.` },
          { value: (360 - a) / 2, msg: 'Suma unghiurilor triunghiului e 180°.' },
        ],
        idea: ['Scade unghiul cunoscut din 180°. Restul se împarte în două părți egale.', 'Află mai întâi cât rămâne din 180° pentru cele două unghiuri. Apoi împarte la 2.'],
        explain: `<p>${calc(`(180° − ${a}°) : 2 = ${(180 - a) / 2}°`)}</p>`,
      };
    },
  },
];

export const sumaLesson: LessonDef = {
  id: 'suma-unghiurilor',
  title: 'Suma unghiurilor unui triunghi',
  short: '∢A + ∢B + ∢C = 180°, unghiul exterior',
  kind: 'full',
  scope: 'orice triunghi',
  statement: `
    <p>În orice triunghi, cele trei unghiuri au împreună <b>180°</b>.</p>
    <p>Un <b>unghi exterior</b> se formează când prelungești o latură. El e suplementul unghiului de lângă el și e egal cu <b>suma celorlalte două unghiuri</b> ale triunghiului.</p>`,
  formula: '∢A + ∢B + ∢C = 180°<br>∢ACD = ∢A + ∢B',
  margin: {
    statement: 'De aici: un triunghi are cel mult un unghi drept sau obtuz.',
    explore: 'Deformează triunghiul cum vrei. Suma nu se schimbă.',
    pitfalls: '180° la triunghi, 360° la patrulater.',
  },
  explore: {
    title: 'Încearcă pe orice triunghi',
    intro: 'Trage de vârfuri. Unghiul roșu punctat e unghiul exterior din <i>C</i>.',
    mount(host) {
      const ext = (p: Record<string, { x: number; y: number }>) => add(p.C, scale(unit(sub(p.C, p.B)), 70));
      const fig = dragFig({
        start: { A: pt(60, 230), B: pt(340, 230), C: pt(220, 70) },
        movable: ['A', 'B', 'C'],
        drag: dragTriangle,
        shape: ['A', 'B', 'C'],
        overlays: [
          ...triAngleOvs(),
          segOv((p) => [p.C, ext(p)], 'aux dashed', 'aux'),
          pathOv((p) => arcPath(p.C, ext(p), p.A, 30), 'arc em dashed'),
          textOv((p) => ({ at: bisectorPoint(p.C, ext(p), p.A, 52), t: `${180 - triAngles(p)[2]}°` }), 'lbl val small em'),
        ],
        readout: (p) => {
          const [a, b, c] = triAngles(p);
          return [
            { label: '∢A + ∢B + ∢C', value: `${a}° + ${b}° + ${c}° = ${a + b + c}°`, em: true },
            { label: 'unghiul exterior din C', value: `${180 - c}° = ${a}° + ${b}°` },
          ];
        },
        check: () => 'Unghiurile sunt rotunjite la grad. Oricum ai trage, suma lor rămâne 180°.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Unghiul exterior',
      ipoteza: 'Δ<i>ABC</i>, <i>D</i> pe prelungirea laturii <i>BC</i>, dincolo de <i>C</i>',
      concluzie: '∢<i>ACD</i> = ∢<i>A</i> + ∢<i>B</i>',
      pasi: [
        '∢<i>ACB</i> + ∢<i>ACD</i> = 180° (unghiuri adiacente suplementare, <i>B</i>, <i>C</i>, <i>D</i> coliniare).',
        '∢<i>A</i> + ∢<i>B</i> + ∢<i>ACB</i> = 180° (suma unghiurilor triunghiului).',
        'Din cele două egalități: ∢<i>ACD</i> = 180° − ∢<i>ACB</i> = ∢<i>A</i> + ∢<i>B</i>.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: '∢A = 50° și ∢B = 60°, deci ∢C = 360° − 50° − 60° = 250°.',
      why: '360° e suma unghiurilor unui patrulater. La triunghi suma e 180°.',
      right: '∢C = 180° − 50° − 60° = 70°.',
    },
    {
      wrong: '∢C = 70°, deci și unghiul exterior din C are 70°.',
      why: 'Unghiul exterior stă lângă ∢C, pe aceeași dreaptă, deci împreună fac 180°.',
      right: 'Unghiul exterior = 180° − 70° = 110°.',
    },
    {
      wrong: 'Unghiuri proporționale cu 2, 3 și 4: cel mare = 180° : 4 = 45°.',
      why: 'Se împarte la numărul total de părți, nu la cel mai mare număr.',
      right: 'O parte = 180° : (2 + 3 + 4) = 20°, deci cel mare = 4 · 20° = 80°.',
    },
  ],
  exercises,
  quiz,
};
