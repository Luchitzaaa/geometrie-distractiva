import type { LessonDef, ProofDef, SchoolProof, ExerciseGen, QuestionGen, Mistake } from '../../../core/types';
import { trapFigure, segOverlay, pathOverlay, textOverlay } from '../figure';
import { rightAnglePath } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { cmv } from '../../../core/format';
import { TrapScene, shapeVerts, trapWithLegs, n, calc } from '../kit';
import { sketch } from '../sketch';
import { perimetru } from '../formulas';

// ——— De ce înălțimea are aceeași lungime oriunde ———

export const INTRO_STEPS = [
  'Avem un trapez cu <i>AB</i> ∥ <i>CD</i>. Vrem să arătăm că înălțimea are aceeași lungime, de oriunde am duce-o.',
  'Din <i>D</i> ducem perpendiculara <i>DE</i> pe dreapta <i>AB</i>, iar din <i>C</i> perpendiculara <i>CF</i>.',
  '<i>DE</i> și <i>CF</i> sunt perpendiculare pe aceeași dreaptă, deci sunt paralele între ele: <i>DE</i> ∥ <i>CF</i>.',
  '<i>DC</i> e pe baza mică, iar <i>EF</i> pe dreapta bazei mari, deci și ele sunt paralele. <i>DEFC</i> are laturile opuse paralele și unghiuri drepte: e un <b>dreptunghi</b>.',
  'Într-un dreptunghi laturile opuse sunt egale, deci <b><i>DE</i> = <i>CF</i></b>. Punctele <i>D</i> și <i>C</i> puteau fi oriunde pe dreapta bazei mici, așa că toate înălțimile sunt egale.',
];

const proof: ProofDef = {
  intro: 'Poți duce înălțimea din orice punct al bazei mici. Demonstrăm că iese de fiecare dată la fel de lungă.',
  hypothesis: 'Trapez <i>ABCD</i>, <i>AB</i> ∥ <i>CD</i>; <i>DE</i> ⊥ <i>AB</i>, <i>CF</i> ⊥ <i>AB</i>, cu <i>E</i>, <i>F</i> pe dreapta <i>AB</i>.',
  conclusion: '<i>DE</i> = <i>CF</i>.',
  academic: [
    {
      title: 'Înălțimea e aceeași oriunde',
      teorema: 'Distanța dintre două drepte paralele este aceeași în orice punct.',
      ipoteza: '<i>AB</i> ∥ <i>CD</i>; <i>DE</i> ⊥ <i>AB</i>, <i>CF</i> ⊥ <i>AB</i>, <i>E</i>, <i>F</i> ∈ <i>AB</i>.',
      concluzie: '<i>DE</i> = <i>CF</i>.',
      pasi: [
        '<i>DE</i> ∥ <i>CF</i> (perpendiculare pe aceeași dreaptă <i>AB</i>).',
        '<i>DC</i> ∥ <i>EF</i> (ipoteză: <i>E</i>, <i>F</i> ∈ <i>AB</i>).',
        '<i>DEFC</i> are laturile opuse paralele: este paralelogram. Cum m(∢<i>DEF</i>) = 90°, este dreptunghi.',
        'Laturile opuse ale paralelogramului sunt congruente: <i>DE</i> = <i>CF</i>. ∎',
      ],
    },
  ],
  build(variant) {
    const v = shapeVerts('oarecare', variant);
    const T = new TrapScene(v, 'două înălțimi duse în același trapez');
    const E = pt(v.D.x, v.A.y);
    const F = pt(v.C.x, v.B.y);
    // când piciorul perpendicularei cade în afara bazei, prelungim dreapta AB până la el
    T.seg('ext', pt(Math.min(E.x, v.A.x), v.A.y), pt(Math.max(F.x, v.B.x), v.A.y), 'aux dashed', 'aux');
    T.seg('DE', v.D, E, 'em-line').seg('CF', v.C, F, 'em-line');
    T.point('E', E, 'E', pt(E.x + 20, v.D.y), 16).point('F', F, 'F', pt(F.x - 20, v.D.y), 16);
    T.right('rE', E, v.D, F).right('rF', F, v.C, E);
    T.fill('rect', [E, F, v.C, v.D], 'fill-piece');
    const steps: ((s: typeof T.sc, a: boolean) => Promise<void> | void)[] = [
      () => undefined,
      async (s, a) => {
        await s.show(['ext', 'DE', 'CF'], a);
        await s.show(['E-dot', 'E-lbl', 'F-dot', 'F-lbl', 'rE', 'rF'], a);
      },
      async (s, a) => {
        s.emph(['rE', 'rF']);
        await s.show(['DE', 'CF'], a);
      },
      (s, a) => s.show(['rect'], a),
      async (s, a) => {
        s.dim(['trap']);
        await s.show(['DE', 'CF'], a);
      },
    ];
    const because = [
      'ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm',
      'prin D trece o singură perpendiculară pe dreapta AB (la fel din C)',
      'două drepte perpendiculare pe aceeași dreaptă sunt paralele',
      'un patrulater cu laturile opuse paralele și un unghi drept este dreptunghi',
      'laturile opuse ale dreptunghiului sunt egale; D și C erau oarecare pe baza mică, deci toate înălțimile sunt egale',
    ];
    const focus: (string[] | undefined)[] = [undefined, ['DE', 'CF'], ['rE', 'rF'], ['rect'], ['DE', 'CF']];
    return { scene: T.sc, steps: INTRO_STEPS.map((text, i) => ({ text, because: because[i], focus: focus[i], apply: steps[i] })) };
  },
};

const schoolProofs: SchoolProof[] = [
  {
    title: 'Distanța dintre baze e aceeași peste tot',
    ipoteza: '<i>ABCD</i> trapez, <i>AB</i> ∥ <i>CD</i>; <i>DE</i> ⊥ <i>AB</i>, <i>CF</i> ⊥ <i>AB</i>, cu <i>E</i>, <i>F</i> pe dreapta <i>AB</i>.',
    concluzie: '<i>DE</i> = <i>CF</i>.',
    pasi: [
      '<i>DE</i> ⊥ <i>AB</i> și <i>CF</i> ⊥ <i>AB</i>, deci <i>DE</i> ∥ <i>CF</i>.',
      '<i>CD</i> ∥ <i>EF</i>, pentru că <i>EF</i> e pe dreapta <i>AB</i>.',
      'Patrulaterul <i>DEFC</i> are laturile opuse paralele și ∢<i>DEF</i> = 90°, deci e dreptunghi.',
      'Laturile opuse ale dreptunghiului sunt egale: <i>DE</i> = <i>CF</i>.',
    ],
  },
];

// ——— Problema rezolvată (numerele sunt calculate de cod) ———

const ex = (() => {
  const B = 12;
  const b = B / 2;
  const AD = 5;
  const BC = AD + 2;
  const P = perimetru(B, BC, b, AD);
  // D = (x, h) cu AD = 5 și BC = 7: x = 1, h = √24 (trapezul chiar există)
  return {
    problem: `<p>Trapezul <i>ABCD</i> are <i>AB</i> ∥ <i>CD</i> și <i>AB</i> = ${n(B)} cm. Latura <i>CD</i> e jumătate din <i>AB</i>, <i>AD</i> = ${n(AD)} cm, iar <i>BC</i> e cu 2 cm mai lungă decât <i>AD</i>.
      Spune care sunt bazele, apoi află <i>CD</i>, <i>BC</i> și perimetrul.</p>`,
    figure: () => sketch({ kind: 'oarecare', B, b, h: Math.sqrt(AD * AD - 1), offset: 1, labels: { AB: `${n(B)} cm`, CD: '?', AD: `${n(AD)}`, BC: '?' } }),
    steps: [
      `Laturile paralele sunt bazele: ${calc('AB și CD')}. Celelalte, <i>AD</i> și <i>BC</i>, sunt laturile neparalele.`,
      `<i>CD</i> e jumătate din <i>AB</i>: ${calc(`CD = ${n(B)} : 2 = ${n(b)} cm`)}`,
      `<i>BC</i> e cu 2 cm mai lungă decât <i>AD</i>: ${calc(`BC = ${n(AD)} + 2 = ${n(BC)} cm`)}`,
      `Perimetrul e suma celor patru laturi: ${calc(`P = ${n(B)} + ${n(BC)} + ${n(b)} + ${n(AD)} = ${n(P)} cm`)}`,
    ],
    answer: `Răspuns: bazele sunt <i>AB</i> și <i>CD</i>, <span class="mono">CD = ${n(b)} cm</span>, <span class="mono">BC = ${n(BC)} cm</span>, <span class="mono">P = ${n(P)} cm</span>.`,
  };
})();

// ——— Exerciții ———

/** Păstrează doar greșelile care dau un număr diferit de răspuns și între ele. */
const distinct = (answer: number, list: Mistake[]): Mistake[] => list.filter((m, i) => m.value !== answer && list.findIndex((x) => x.value === m.value) === i);

const exercises: ExerciseGen[] = [
  {
    id: 'tz-care-baza',
    make(rng) {
      const t = trapWithLegs(rng);
      // alte litere și altă ordine: elevul trebuie să se uite la ce e paralel, nu la ce e „jos”
      const swap = rng.int(0, 1) === 1;
      const MN = swap ? t.b : t.B;
      const PQ = swap ? t.B : t.b;
      return {
        type: 'numeric',
        prompt: `<p>Trapezul <i>MNPQ</i> are <i>MN</i> ∥ <i>PQ</i>, <i>MN</i> = ${n(MN)} cm, <i>NP</i> = ${n(t.l2)} cm, <i>PQ</i> = ${n(PQ)} cm și <i>QM</i> = ${n(t.l1)} cm. Cât are baza mare?</p>`,
        answer: t.B,
        unit: 'cm',
        mistakes: distinct(t.B, [
          { value: t.b, msg: `Baza mică are ${n(t.b)} cm. Baza mare e cea mai lungă dintre laturile paralele.` },
          { value: t.l1, msg: '<i>QM</i> nu e paralelă cu nicio altă latură, deci nu e bază.' },
          { value: t.l2, msg: '<i>NP</i> nu e paralelă cu nicio altă latură, deci nu e bază.' },
        ]),
        hints: ['Bazele sunt laturile paralele. Caută semnul ∥ în enunț.', 'Paralele sunt <i>MN</i> și <i>PQ</i>.', `Compară ${n(MN)} cu ${n(PQ)}.`],
        help: { words: `Bazele sunt laturile paralele. Baza mare e cea mai lungă dintre ele.`, life: `Două bucăți de șină paralele, una mai lungă decât cealaltă. Baza mare e bucata lungă.`, steps: [`Semnul ∥ arată bazele: MN și PQ.`, `Compari ${n(MN)} cu ${n(PQ)}.`, `Cea mai lungă e baza mare.`, `Baza mare are ${n(t.B)} cm.`] },
        explain: `<p>Bazele sunt <i>MN</i> și <i>PQ</i>. Cea mai lungă are ${calc(`${n(t.B)} cm`)}.</p>`,
      };
    },
  },
  {
    id: 'tz-baze-din-suma',
    make(rng) {
      const k = rng.int(2, 4);
      const b = rng.int(3, 9);
      const B = k * b;
      const S = B + b;
      return {
        type: 'numeric',
        prompt: `<p>Într-un trapez, baza mare e de ${n(k)} ori mai lungă decât baza mică. Împreună, bazele au ${n(S)} cm. Cât are baza mare?</p>`,
        answer: B,
        unit: 'cm',
        mistakes: distinct(B, [
          { value: b, msg: `Baza mică are ${n(b)} cm. Înmulțește cu ${n(k)} ca s-o afli pe cea mare.` },
          { value: S / 2, msg: 'Bazele nu sunt egale, deci nu împarți suma la 2.' },
          { value: S / k, msg: `Suma are ${n(k + 1)} părți egale, nu ${n(k)}: baza mică e o parte, iar baza mare ${n(k)} părți.` },
        ]),
        hints: ['Desenează baza mică drept o bucată. Din câte bucăți e făcută baza mare?', `În total sunt ${n(k + 1)} bucăți egale, care fac ${n(S)} cm.`, `O bucată: ${n(S)} : ${n(k + 1)} = ${n(b)}.`],
        help: { words: `Baza mare e de ${n(k)} ori baza mică. Împreună au ${n(S)} cm.`, life: `Baza mică e o bucată. Baza mare are ${n(k)} bucăți la fel.`, steps: [`Sunt ${n(k + 1)} bucăți egale în total.`, `O bucată = ${n(S)} : ${n(k + 1)} = ${n(b)} cm.`, `Baza mare = ${n(k)} · ${n(b)}.`, `Baza mare are ${n(B)} cm.`] },
        explain: `<p>${calc(`b = ${n(S)} : ${n(k + 1)} = ${n(b)} cm`)}${calc(`B = ${n(k)} · ${n(b)} = ${n(B)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tz-latura-lipsa',
    make(rng) {
      const t = trapWithLegs(rng);
      const P = perimetru(t.B, t.b, t.l1, t.l2);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are perimetrul de ${n(P)} cm, <i>AB</i> = ${n(t.B)} cm, <i>CD</i> = ${n(t.b)} cm și <i>AD</i> = ${n(t.l1)} cm. Cât are latura <i>BC</i>?</p>`,
        answer: t.l2,
        unit: 'cm',
        mistakes: [
          { value: P - t.B - t.b, msg: `Cele două laturi neparalele au împreună ${n(P - t.B - t.b)} cm. Mai scade <i>AD</i>.` },
          { value: P - t.B - t.l1, msg: 'Ai uitat să scazi baza mică.' },
          { value: P - t.b - t.l1, msg: 'Ai uitat să scazi baza mare.' },
        ],
        hints: ['Perimetrul e suma tuturor celor patru laturi.', 'Știi perimetrul și trei laturi.', `Adună ce știi: ${n(t.B)} + ${n(t.b)} + ${n(t.l1)} = ${n(t.B + t.b + t.l1)}.`],
        help: { words: `Perimetrul e suma celor patru laturi. Trei laturi sunt cunoscute.`, life: `Știi lungimea întregului gard din jurul unui teren și trei dintre laturi. Lipsește o singură latură.`, steps: [`Cele trei laturi cunoscute fac ${n(t.B + t.b + t.l1)} cm.`, `BC = perimetrul − suma lor.`, `BC = ${n(P)} − ${n(t.B + t.b + t.l1)}.`, `BC = ${n(t.l2)} cm.`] },
        explain: `<p>${calc(`BC = ${n(P)} − (${n(t.B)} + ${n(t.b)} + ${n(t.l1)}) = ${n(t.l2)} cm`)}</p>`,
      };
    },
  },
];

// ——— Mini-quiz ———

const LETTERS = ['EFGH', 'MNPQ', 'RSTU', 'KLMN'];

export const introQuiz: QuestionGen[] = [
  {
    id: 'tz-care-e-trapez',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Care dintre aceste patrulatere e un trapez?</p>',
      options: rng.shuffle([
        { text: 'unul cu o singură pereche de laturi paralele', correct: true },
        { text: 'unul cu ambele perechi de laturi paralele', why: 'Acela e un paralelogram. La trapez, a doua pereche nu e paralelă.' },
        { text: 'unul care nu are nicio pereche de laturi paralele', why: 'Fără laturi paralele nu există baze.' },
        { text: 'orice patrulater cu două laturi egale', why: 'Definiția trapezului vorbește despre laturi paralele, nu despre laturi egale.' },
      ]),
      explain: 'Trapezul are exact o pereche de laturi paralele.',
    }),
  },
  {
    id: 'tz-bazele',
    make(rng) {
      const [a, b, c, d] = rng.pick(LETTERS);
      const first = rng.int(0, 1) === 0;
      const bazele = first ? `${a}${b} și ${c}${d}` : `${b}${c} și ${a}${d}`;
      const laterale = first ? `${b}${c} și ${a}${d}` : `${a}${b} și ${c}${d}`;
      return {
        type: 'choice',
        prompt: `<p>În trapezul <i>${a}${b}${c}${d}</i> știm că ${first ? `<i>${a}${b}</i> ∥ <i>${c}${d}</i>` : `<i>${b}${c}</i> ∥ <i>${a}${d}</i>`}. Care sunt bazele?</p>`,
        options: rng.shuffle([
          { text: bazele, correct: true },
          { text: laterale, why: 'Acestea nu sunt paralele, deci sunt laturile neparalele.' },
          { text: `${a}${c} și ${b}${d}`, why: 'Acestea sunt diagonalele.' },
        ]),
        explain: `Bazele sunt laturile paralele: ${bazele}.`,
      };
    },
  },
  {
    id: 'tz-a-doua-inaltime',
    make(rng) {
      const t = trapWithLegs(rng);
      const leg = Math.max(t.l1, t.l2);
      return {
        type: 'numeric',
        prompt: `<p>Într-un trapez <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>), perpendiculara din <i>D</i> pe <i>AB</i> are ${n(t.h)} cm, iar latura <i>BC</i> are ${n(leg)} cm. Cât are perpendiculara din <i>C</i> pe <i>AB</i>?</p>`,
        answer: t.h,
        unit: 'cm',
        mistakes: distinct(t.h, [
          { value: 2 * t.h, msg: 'Cele două perpendiculare nu se adună. Fiecare e câte o înălțime.' },
          { value: t.h / 2, msg: 'Nu se înjumătățește nimic: distanța dintre baze e aceeași peste tot.' },
          { value: leg, msg: 'Aceea e lungimea unei laturi neparalele, nu a perpendicularei.' },
        ]),
        explain: `<p>Distanța dintre baze e aceeași peste tot, deci perpendiculara din <i>C</i> are tot ${calc(`${n(t.h)} cm`)}.</p>`,
      };
    },
  },
  {
    id: 'tz-ce-e-inaltimea',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Ce este înălțimea trapezului?</p>',
      options: rng.shuffle([
        { text: 'un segment perpendicular pe baze, dus de la o bază la cealaltă', correct: true },
        { text: 'latura cea mai lungă dintre cele neparalele', why: 'O latură oblică nu face unghi drept cu bazele.' },
        { text: 'un segment care unește mijlocul unei baze cu mijlocul celeilalte', why: 'În general acel segment e înclinat, deci nu e perpendicular pe baze.' },
        { text: 'diagonala trapezului', why: 'Diagonala unește două vârfuri opuse și e înclinată față de baze.' },
      ]),
      explain: 'Înălțimea măsoară distanța dintre baze, pe perpendiculară.',
    }),
  },
];

export const intro: LessonDef = {
  id: 'ce-este-trapezul',
  title: 'Ce este un trapez',
  short: 'baze, laturi neparalele, înălțime',
  kind: 'intro',
  statement: `
    <p>Un <b>trapez</b> e un patrulater cu <b>două laturi paralele</b>, iar celelalte două <b>nu sunt paralele</b>.</p>
    <p>Laturile paralele se numesc <b>baze</b>. Cea mai lungă e <b>baza mare</b>, notată <i>B</i>, iar cea mai scurtă e <b>baza mică</b>, notată <i>b</i>.
    Celelalte două sunt <b>laturile neparalele</b>.</p>
    <p><b>Înălțimea</b>, notată <i>h</i>, e distanța dintre baze: lungimea unui segment perpendicular pe ambele baze.</p>
    <p>Peste tot în capitol notăm trapezul <i>ABCD</i>, cu <i>AB</i> ∥ <i>CD</i>: <i>AB</i> e baza mare, jos, iar <i>CD</i> e baza mică, sus.
    Unghiurile le scriem cu semnul ∢, de exemplu ∢<i>A</i>, ca să nu le încurcăm cu baza <i>B</i>.</p>`,
  margin: {
    statement: 'Patrulaterul trebuie să fie convex: fără niciun colț „intrat”.',
    explore: 'La trapezul dreptunghic, latura AD chiar este înălțimea. Vezi lecția 8.',
  },
  explore: {
    intro: 'Alege tipul de trapez și trage de colțuri. Orice ai face, bazele rămân paralele, așa că figura rămâne trapez.',
    mount(host) {
      const fig = trapFigure({
        kind: 'oarecare',
        kindSwitch: ['oarecare', 'isoscel', 'dreptunghic'],
        overlays: [
          segOverlay((m) => [m.v.D, pt(m.v.D.x, m.v.A.y)], 'aux dashed', 'aux'),
          pathOverlay((m) => rightAnglePath(pt(m.v.D.x, m.v.A.y), m.v.D, m.v.B.x > m.v.D.x ? m.v.B : m.v.A, 8), 'mark'),
          textOverlay((m) => ({ p: pt((m.v.A.x + m.v.B.x) / 2, m.v.A.y + 20), t: 'baza mare' }), 'lbl hand-lbl'),
          textOverlay((m) => ({ p: pt((m.v.D.x + m.v.C.x) / 2, m.v.D.y - 18), t: 'baza mică' }), 'lbl hand-lbl'),
          textOverlay((m) => ({ p: pt(m.v.D.x + 8, (m.v.D.y + m.v.A.y) / 2), t: 'h' }), 'lbl start'),
        ],
        readout: (m) => [
          { label: 'baza mare AB', value: cmv(m.B) },
          { label: 'baza mică CD', value: cmv(m.b) },
          { label: 'înălțimea h', value: cmv(m.h) },
        ],
        check: (m) =>
          m.v.A.x === m.v.D.x
            ? 'Latura <i>AD</i> e perpendiculară pe baze, deci aici înălțimea e chiar <i>AD</i>.'
            : 'Înălțimea se poate duce din orice punct al bazei mici; toate au aceeași lungime.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs,
  example: ex,
  pitfalls: [
    {
      wrong: 'AB ∥ CD și AD ∥ BC, deci ABCD e trapez.',
      why: 'Are ambele perechi de laturi paralele. La trapez e paralelă o singură pereche.',
      right: 'ABCD e paralelogram. Trapez ar fi dacă doar AB ∥ CD.',
    },
    {
      wrong: 'În MNPQ cu NP ∥ MQ, bazele sunt MN și PQ, că așa se notează de obicei.',
      why: 'Literele și poziția din desen nu contează. Bazele sunt cele două laturi paralele, oricum ar fi notate și oricum ar sta în desen.',
      right: 'Bazele sunt NP și MQ.',
    },
    {
      wrong: 'AD = 5 cm, deci h = 5 cm.',
      why: 'AD e oblică. Înălțimea face unghi drept cu bazele și e mai scurtă decât o latură oblică.',
      right: 'h = DE, perpendiculara din D pe AB. Dacă DE = 4 cm, atunci h = 4 cm, chiar dacă AD = 5 cm.',
    },
  ],
  exercises,
  quiz: introQuiz,
};
