import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { distinct } from '../../mistakes';
import { dragFig, segOv, pathOv, ticksOv, rightOv, angleOv, dotOv } from '../../../core/dragfig';
import { PolyScene, pivotAt } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt } from '../../../core/geometry';
import { arcPath } from '../../../core/svg';
import { num } from '../../../core/format';
import { calc, lenCm, cmText, scaledTriple } from '../../common';
import { rhomb, dragRhomb, RHOMB_START, RHOMBS } from '../kit';
import { laturaRomb, unghiDiagLatura, unghiABO } from '../formulas';

const proof: ProofDef = {
  intro: 'Rombul e paralelogram, deci diagonalele lui se înjumătățesc. Arătăm ce mai au în plus.',
  hypothesis: 'rombul <i>ABCD</i>; <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
  conclusion: '<i>AC</i> ⊥ <i>BD</i> și <i>AC</i> este bisectoarea ∢<i>A</i> (la fel pentru celelalte unghiuri).',
  academic: [
    {
      title: 'Diagonalele rombului',
      teorema: 'Diagonalele rombului sunt perpendiculare și sunt bisectoarele unghiurilor rombului.',
      ipoteza: '<i>ABCD</i> romb; <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
      concluzie: '<i>AC</i> ⊥ <i>BD</i>; [<i>AC</i>] este bisectoarea ∢<i>A</i> (și, la fel, a ∢<i>C</i>; [<i>BD</i>] a ∢<i>B</i> și ∢<i>D</i>).',
      pasi: [
        'Rombul este paralelogram, deci diagonalele se înjumătățesc: <i>O</i> este mijlocul lui [<i>AC</i>] și al lui [<i>BD</i>] (capitolul Paralelogramul, lecția 2). În particular <i>OB</i> = <i>OD</i>.',
        'În Δ<i>AOB</i> și Δ<i>AOD</i>: <i>AB</i> = <i>AD</i> (laturile rombului), <i>OB</i> = <i>OD</i>, [<i>AO</i>] comună. Rezultă Δ<i>AOB</i> ≡ Δ<i>AOD</i> (L.L.L.).',
        'Deci ∢<i>AOB</i> ≡ ∢<i>AOD</i>. Cum <i>O</i> ∈ (<i>BD</i>), sunt adiacente suplementare: m(∢<i>AOB</i>) + m(∢<i>AOD</i>) = 180°, deci fiecare are 90°: <i>AC</i> ⊥ <i>BD</i>.',
        'Tot din congruență, ∢<i>OAB</i> ≡ ∢<i>OAD</i>. [<i>AC</i>] e în interiorul ∢<i>A</i> (romb convex), deci [<i>AC</i>] este bisectoarea ∢<i>A</i>.',
        'Analog, din Δ<i>BOA</i> ≡ Δ<i>BOC</i> (L.L.L.: <i>BA</i> = <i>BC</i>, <i>OA</i> = <i>OC</i>, [<i>BO</i>] comună) rezultă că [<i>BD</i>] este bisectoarea ∢<i>B</i>; la fel pentru ∢<i>C</i> și ∢<i>D</i>. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt romb',
  build(variant) {
    const [p, q] = RHOMBS[variant % RHOMBS.length];
    const { A, B, C, D, O } = rhomb(p, q);
    const P = new PolyScene({ A, B, C, D }, { shape: ['A', 'B', 'C', 'D'], label: 'diagonalele rombului' });
    P.ticks('tAB', A, B, 1).ticks('tBC', B, C, 1).ticks('tCD', C, D, 1).ticks('tDA', D, A, 1);
    P.seg('AC', A, C, 'ink-line').seg('BD', B, D, 'ink-line');
    P.point('O', O, 'O', pt(O.x + 40, O.y + 40), 14);
    P.ticks('tOB', O, B, 2).ticks('tOD', O, D, 2);
    P.fill('t1', [A, O, B], 'fill-piece blue');
    P.fill('t2', [A, O, D], 'fill-piece');
    P.fill('mv', [A, O, B], 'fill-piece blue');
    P.right('rO', O, C, B, 10);
    P.arc('a1', A, B, C, 40, 'arc em');
    P.arc('a2', A, C, D, 40, 'arc em');
    pivotAt(P.sc.get('mv'), O);
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Rombul <i>ABCD</i> are toate laturile egale. Ducem diagonalele; ele se taie în <i>O</i> și, ca la orice paralelogram, se înjumătățesc: <i>OB</i> = <i>OD</i>.',
          because: 'rombul e paralelogram, deci diagonalele se înjumătățesc (capitolul Paralelogramul, lecția 2): <i>OB</i> = <i>OD</i>',
          focus: ['AC', 'BD', 'O-dot', 'tOB', 'tOD'],
          apply: (s, a) => s.show(['tAB', 'tBC', 'tCD', 'tDA', 'AC', 'BD', 'O-dot', 'O-lbl', 'tOB', 'tOD'], a),
        },
        {
          text: 'Comparăm triunghiurile <i>AOB</i> și <i>AOD</i>: <i>AB</i> = <i>AD</i> (laturi ale rombului), <i>OB</i> = <i>OD</i>, iar <i>AO</i> e latură comună. Deci Δ<i>AOB</i> ≡ Δ<i>AOD</i> (cazul L.L.L.).',
          because: '<i>AB</i> = <i>AD</i> (laturi ale rombului), <i>OB</i> = <i>OD</i> (pasul 1), iar <i>AO</i> e comună: cele trei laturi sunt egale două câte două (cazul L.L.L.)',
          focus: ['t1', 't2'],
          apply: (s, a) => s.show(['t1', 't2'], a),
        },
        {
          text: 'Oglindit față de diagonala <i>AC</i>, triunghiul <i>AOB</i> cade exact peste <i>AOD</i>.',
          because: 'e doar ilustrarea congruenței din pasul 2; nu aduce nimic nou',
          focus: ['t1', 't2'],
          apply: async (s, a) => {
            await s.show(['mv'], a);
            await s.move('mv', [{ transform: 'scale(1, 1)' }, { transform: 'scale(1, -1)' }], a, 1200);
            s.hide(['mv']);
          },
        },
        {
          text: 'Din congruență, ∢<i>AOB</i> = ∢<i>AOD</i>. Împreună fac 180°, deci fiecare are 90°: <b>diagonalele sunt perpendiculare</b>.',
          because: 'unghiurile corespunzătoare din triunghiuri congruente sunt egale, iar ∢<i>AOB</i> și ∢<i>AOD</i> sunt adiacente suplementare (<i>B</i>, <i>O</i>, <i>D</i> coliniare, <i>O</i> între <i>B</i> și <i>D</i>)',
          focus: ['rO'],
          apply: (s, a) => s.show(['rO'], a),
        },
        {
          text: 'Tot din congruență, ∢<i>OAB</i> = ∢<i>OAD</i>: <b>diagonala <i>AC</i> e bisectoarea unghiului <i>A</i></b>. La fel se arată pentru celelalte unghiuri.',
          because: 'unghiurile corespunzătoare sunt egale, iar [<i>AC</i>] e în interiorul ∢<i>A</i> (rombul e convex); pentru celelalte unghiuri, același raționament cu alte perechi de triunghiuri (de exemplu Δ<i>BOA</i> și Δ<i>BOC</i>)',
          focus: ['a1', 'a2'],
          apply: (s, a) => s.show(['a1', 'a2'], a),
        },
      ],
    };
  },
};

const rhSketch = (d1: number, d2: number, sides: { a: string; b: string; t: string; em?: boolean }[]) => {
  const o = pt(d1 / 2, d2 / 2);
  return sketchFig({
    pts: { A: pt(0, o.y), B: pt(o.x, 0), C: pt(d1, o.y), D: pt(o.x, d2), O: o },
    shape: ['A', 'B', 'C', 'D'],
    segs: [
      { a: 'A', b: 'C', cls: 'aux' },
      { a: 'B', b: 'D', cls: 'aux' },
    ],
    rights: [['O', 'C', 'D']],
    ticks: [
      ['A', 'B', 1],
      ['B', 'C', 1],
      ['C', 'D', 1],
      ['D', 'A', 1],
    ],
    sides: sides.map((s) => ({ at: 0.35, ...s })),
  });
};

const ex = {
  problem: '<p>Rombul <i>ABCD</i> are diagonalele <i>AC</i> = 16 cm și <i>BD</i> = 12 cm. Află latura și perimetrul lui.</p>',
  figure: () => rhSketch(16, 12, [{ a: 'A', b: 'B', t: '?', em: true }]),
  steps: [
    `Diagonalele se înjumătățesc: ${calc('AO = 16 : 2 = 8 cm, BO = 12 : 2 = 6 cm')}`,
    `Diagonalele sunt perpendiculare, deci Δ<i>AOB</i> e dreptunghic în <i>O</i>: ${calc(`AB² = 8² + 6² = 100, AB = ${laturaRomb(16, 12)} cm`)}`,
    `Toate laturile sunt egale: ${calc('P = 4 · 10 = 40 cm')}`,
  ],
  answer: 'Răspuns: <span class="mono">AB = 10 cm, P = 40 cm</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'romb-latura',
    make(rng) {
      const [a, b, c] = scaledTriple(rng, 25);
      const [d1, d2] = [2 * a, 2 * b];
      return {
        type: 'numeric',
        prompt: `<p>Un romb are diagonalele de ${d1} cm și ${d2} cm. Cât are latura lui?</p>`,
        answer: c,
        unit: 'cm',
        mistakes: [
          { value: Math.hypot(d1, d2), msg: 'Laturile triunghiului dreptunghic AOB sunt jumătăți de diagonale, nu diagonalele întregi.' },
          { value: (d1 + d2) / 2, msg: 'Nu se face media diagonalelor. Folosește teorema lui Pitagora în triunghiul AOB.' },
        ],
        hints: [
          'Diagonalele rombului sunt perpendiculare și se înjumătățesc.',
          `Triunghiul AOB e dreptunghic în O, cu catetele ${a} cm și ${b} cm.`,
          `AB² = ${a}² + ${b}².`,
        ],
        help: { words: `Diagonalele rombului sunt perpendiculare și se înjumătățesc. Formează triunghiuri dreptunghice.`, life: `Un zmeu are bețele prinse în cruce. Fiecare margine a lui e ipotenuza unui triunghi dreptunghic cu catetele cât jumătățile bețelor.`, steps: [`AO = ${a} cm, BO = ${b} cm, unghiul în O e drept.`, `AB² = AO² + BO² = ${a * a} + ${b * b} = ${c * c}.`, `AB = √${c * c}.`, `Latura are ${c} cm.`] },
        explain: `<p>${calc(`AO = ${a}, BO = ${b}`)}${calc(`AB² = ${a * a} + ${b * b} = ${c * c}, AB = ${c} cm`)}</p>`,
      };
    },
  },
  {
    id: 'romb-unghi-diag',
    make(rng) {
      const A = 2 * rng.int(15, 75);
      return {
        type: 'numeric',
        prompt: `<p>Rombul <i>ABCD</i> are ∢<i>BAD</i> = ${A}°. Diagonalele se taie în <i>O</i>. Cât are ∢<i>BAO</i>?</p>`,
        answer: unghiDiagLatura(A),
        unit: '°',
        mistakes: distinct(unghiDiagLatura(A), [
          { value: A, msg: 'Diagonala AC împarte unghiul A în două unghiuri egale.' },
          { value: 90 - A / 2, msg: 'Acesta e ∢ABO, unghiul din B al triunghiului AOB.' },
          { value: 90, msg: 'Unghiul din O, dintre diagonale, are 90°.' },
        ]),
        hints: ['Diagonala rombului e bisectoarea unghiului din care pleacă.', `∢BAO = ∢BAD : 2.`, `${A}° : 2.`],
        help: { words: `Diagonala rombului e bisectoarea unghiului din care pleacă. Îl împarte în două părți egale.`, life: `Tai o felie de pizza exact pe mijloc și obții două felii egale.`, steps: [`Diagonala AC împarte ∢BAD în două.`, `∢BAO = ∢BAD : 2.`, `${A}° : 2.`, `∢BAO = ${A / 2}°.`] },
        explain: `<p>${calc(`∢BAO = ${A}° : 2 = ${A / 2}°`)}</p>`,
      };
    },
  },
  {
    id: 'romb-unghi-abo',
    make(rng) {
      const A = 2 * rng.int(15, 75);
      return {
        type: 'numeric',
        prompt: `<p>Rombul <i>ABCD</i> are ∢<i>BAD</i> = ${A}°, iar <i>O</i> e punctul în care se taie diagonalele. Cât are ∢<i>ABO</i>?</p>`,
        answer: unghiABO(A),
        unit: '°',
        mistakes: distinct(unghiABO(A), [
          { value: A / 2, msg: 'Acesta e ∢BAO. Tu cauți unghiul din B.' },
          { value: 180 - A, msg: 'Acesta e tot unghiul B. Diagonala BD îl împarte în două.' },
        ]),
        hints: [
          'ΔAOB are un unghi drept în O.',
          `∢BAO = ${A}° : 2 = ${A / 2}°.`,
          `∢ABO = 90° − ${A / 2}°.`,
        ],
        help: { words: `În triunghiul AOB, unghiul din O e drept. Suma unghiurilor e 180°.`, life: `În mijlocul zmeului, bețele fac un unghi de 90°. Celelalte două unghiuri ale triunghiului fac împreună 90°.`, steps: [`∢BAO = ${A}° : 2 = ${A / 2}°.`, `În triunghiul AOB, ∢O = 90°.`, `∢ABO = 90° − ${A / 2}°.`, `∢ABO = ${unghiABO(A)}°.`] },
        explain: `<p>${calc(`∢BAO = ${A / 2}°`)}${calc(`∢ABO = 90° − ${A / 2}° = ${unghiABO(A)}°`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'romb-q-latura',
    make(rng) {
      const [a, b, c] = scaledTriple(rng, 20);
      return {
        type: 'numeric',
        prompt: `<p>Rombul <i>ABCD</i> are <i>AC</i> = ${2 * a} cm și <i>BD</i> = ${2 * b} cm. Cât are <i>AB</i>?</p>`,
        figure: () => rhSketch(2 * a, 2 * b, [{ a: 'A', b: 'B', t: '?', em: true }]),
        answer: c,
        unit: 'cm',
        mistakes: [{ value: Math.hypot(2 * a, 2 * b), msg: 'Folosește jumătățile diagonalelor.' }],
        explain: `<p>${calc(`AB² = ${a}² + ${b}² = ${c * c}, AB = ${c} cm`)}</p>`,
      };
    },
  },
  {
    id: 'romb-q-unghi',
    make: () => ({
      type: 'numeric',
      prompt: '<p>Ce unghi fac între ele diagonalele unui romb?</p>',
      answer: 90,
      unit: '°',
      mistakes: [
        { value: 45, msg: 'Diagonalele rombului sunt perpendiculare.' },
        { value: 180, msg: '180° e unghiul alungit. Diagonalele se taie în unghi drept.' },
      ],
      explain: '<p>Diagonalele rombului sunt perpendiculare: 90°.</p>',
    }),
  },
  {
    id: 'romb-q-p',
    make(rng) {
      const l = rng.int(3, 20);
      return {
        type: 'numeric',
        prompt: `<p>Un romb are latura de ${l} cm. Cât e perimetrul?</p>`,
        answer: 4 * l,
        unit: 'cm',
        mistakes: [{ value: 2 * l, msg: 'Rombul are patru laturi egale.' }],
        explain: `<p>${calc(`4 · ${l} = ${4 * l} cm`)}</p>`,
      };
    },
  },
  {
    id: 'romb-q-diag',
    make: () => ({
      type: 'choice',
      prompt: '<p>Care afirmație e adevărată pentru <b>orice</b> romb?</p>',
      options: [
        { text: 'diagonalele sunt perpendiculare', correct: true },
        { text: 'diagonalele sunt egale între ele', why: 'Sunt egale doar dacă rombul e pătrat.' },
        { text: 'toate unghiurile sunt drepte', why: 'Doar la pătrat.' },
        { text: 'diagonala e egală cu latura', why: 'Se întâmplă doar la rombul cu un unghi de 60°, și doar la diagonala mică.' },
      ],
      explain: 'La romb, diagonalele se înjumătățesc, sunt perpendiculare și sunt bisectoare.',
    }),
  },
];

export const diagonaleRombLesson: LessonDef = {
  id: 'diagonalele-rombului',
  title: 'Diagonalele rombului',
  short: 'perpendiculare și bisectoare',
  kind: 'full',
  scope: 'doar la romb (și la pătrat)',
  statement: `
    <p>Diagonalele unui romb se înjumătățesc, ca la orice paralelogram. În plus, sunt <b>perpendiculare</b> și sunt <b>bisectoare</b> ale unghiurilor rombului.</p>
    <p>Așa că rombul se împarte în <b>4 triunghiuri dreptunghice congruente</b>, cu catetele egale cu jumătățile diagonalelor. Ipotenuza lor e latura rombului.</p>`,
  formula: 'AC ⊥ BD<br>a² = (d₁ : 2)² + (d₂ : 2)²',
  margin: {
    statement: 'Și invers: un paralelogram cu diagonalele perpendiculare e romb.',
    explore: 'Unghiul din O rămâne drept, oricum ai trage.',
    pitfalls: 'Diagonalele rombului sunt egale doar la pătrat.',
  },
  explore: {
    title: 'Încearcă pe orice romb',
    intro: 'Trage de <i>A</i> spre stânga sau spre dreapta, ori de <i>D</i> în sus sau în jos.',
    mount(host) {
      const fig = dragFig({
        start: RHOMB_START,
        movable: ['A', 'D'],
        drag: dragRhomb,
        shape: ['A', 'B', 'C', 'D'],
        noLabel: ['O'],
        overlays: [
          dotOv((p) => p.O, 'O', pt(-12, -10)),
          ticksOv('A', 'B'),
          ticksOv('B', 'C'),
          ticksOv('C', 'D'),
          ticksOv('D', 'A'),
          segOv((p) => [p.A, p.C], 'ink-line'),
          segOv((p) => [p.B, p.D], 'ink-line'),
          rightOv('O', 'C', 'B'),
          pathOv((p) => arcPath(p.A, p.B, p.O, 30), 'arc em'),
          pathOv((p) => arcPath(p.A, p.O, p.D, 34), 'arc em'),
          angleOv('B', 'C', 'A', 'arc', 18, 2),
        ],
        readout: (p) => [
          { label: 'AC și BD', value: `${num(lenCm(p.A, p.C))} cm și ${num(lenCm(p.B, p.D))} cm` },
          { label: 'latura', value: cmText(lenCm(p.A, p.B)), em: true },
          { label: '∢AOB', value: '90°' },
        ],
        check: () => 'Arcele roșii din <i>A</i> sunt egale: diagonala împarte unghiul în două.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Diagonalele rombului',
      ipoteza: 'rombul <i>ABCD</i>, <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
      concluzie: '<i>AC</i> ⊥ <i>BD</i>; <i>AC</i> bisectoarea ∢<i>A</i>.',
      pasi: [
        'Diagonalele se înjumătățesc: <i>OB</i> = <i>OD</i>.',
        'Δ<i>AOB</i> ≡ Δ<i>AOD</i> (L.L.L.): <i>AB</i> = <i>AD</i>, <i>OB</i> = <i>OD</i>, <i>AO</i> comună.',
        '∢<i>AOB</i> = ∢<i>AOD</i> și suma lor e 180°, deci fiecare e 90°: <i>AC</i> ⊥ <i>BD</i>.',
        '∢<i>OAB</i> = ∢<i>OAD</i>, deci <i>AC</i> e bisectoarea ∢<i>A</i>. La fel pentru celelalte unghiuri.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'AC = 16 cm și BD = 12 cm, deci AB² = 16² + 12² = 400, adică AB = 20 cm.',
      why: 'Triunghiul dreptunghic este AOB, iar catetele lui sunt jumătăți de diagonale.',
      right: 'AB² = 8² + 6² = 100, deci AB = 10 cm.',
    },
    {
      wrong: 'AC = 16 cm, deci și BD = 16 cm.',
      why: 'Diagonalele rombului sunt perpendiculare, dar de obicei au lungimi diferite.',
      right: 'Din AC nu putem afla BD. Diagonalele sunt egale doar dacă rombul este pătrat.',
    },
    {
      wrong: '∢BAD = 70°, deci ∢BAO = 70°.',
      why: 'Diagonala AC împarte unghiul A în două unghiuri egale.',
      right: '∢BAO = 70° : 2 = 35°.',
    },
  ],
  exercises,
  quiz,
};
