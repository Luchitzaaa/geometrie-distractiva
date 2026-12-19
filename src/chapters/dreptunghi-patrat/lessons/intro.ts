import type { LessonDef, ProofDef, ExerciseGen, QuestionGen } from '../../../core/types';
import { dragFig, rightOv } from '../../../core/dragfig';
import { PolyScene } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt } from '../../../core/geometry';
import { num } from '../../../core/format';
import { calc, lenCm } from '../../common';
import { dragRect, RECT_START, rectPoints } from '../kit';
import { distinct } from '../../mistakes';

// ——— De ce un paralelogram cu un unghi drept le are pe toate drepte ———

export const INTRO_DR_STEPS = [
  'Luăm un paralelogram <i>ABCD</i> în care știm doar că ∢<i>A</i> = 90°.',
  '∢<i>B</i> și ∢<i>A</i> sunt alăturate laturii <i>AB</i>, deci ∢<i>B</i> = 180° − 90° = 90°.',
  '∢<i>C</i> este opus lui ∢<i>A</i>, deci ∢<i>C</i> = 90°.',
  '∢<i>D</i> este opus lui ∢<i>B</i>, deci ∢<i>D</i> = 90°.',
  '<b>Toate cele patru unghiuri sunt drepte</b>: paralelogramul este un dreptunghi.',
];

const proof: ProofDef = {
  intro: 'Pornim de la un singur unghi drept și le găsim pe celelalte trei.',
  hypothesis: 'paralelogramul <i>ABCD</i>, ∢<i>A</i> = 90°.',
  conclusion: '∢<i>B</i> = ∢<i>C</i> = ∢<i>D</i> = 90°, deci <i>ABCD</i> este dreptunghi.',
  academic: [
    {
      title: 'Paralelogram cu un unghi drept',
      teorema: 'Un paralelogram cu un unghi drept are toate unghiurile drepte (este dreptunghi).',
      ipoteza: '<i>ABCD</i> paralelogram, m(∢<i>A</i>) = 90°.',
      concluzie: 'm(∢<i>B</i>) = m(∢<i>C</i>) = m(∢<i>D</i>) = 90°.',
      pasi: [
        '<i>AD</i> ∥ <i>BC</i>, secanta <i>AB</i>: ∢<i>A</i> și ∢<i>B</i> sunt interne de aceeași parte, deci m(∢<i>A</i>) + m(∢<i>B</i>) = 180° (capitolul Paralelogramul, lecția 1). Rezultă m(∢<i>B</i>) = 90°.',
        'Unghiurile opuse ale paralelogramului sunt congruente (aceeași lecție): m(∢<i>C</i>) = m(∢<i>A</i>) = 90° și m(∢<i>D</i>) = m(∢<i>B</i>) = 90°.',
        'Cele patru unghiuri ale lui <i>ABCD</i> sunt drepte, deci <i>ABCD</i> este dreptunghi. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt paralelogram',
  build(variant) {
    const { A, B, C, D } = rectPoints(variant);
    const P = new PolyScene({ A, B, C, D }, { shape: ['A', 'B', 'C', 'D'], label: 'un paralelogram cu un unghi drept' });
    P.right('rA', A, B, D).right('rB', B, C, A).right('rC', C, D, B).right('rD', D, A, C);
    P.label('p', pt((A.x + B.x) / 2, (A.y + D.y) / 2 + 6), '4 × 90°', 'lbl hand-lbl em');
    const shown = ['rA', 'rB', 'rC', 'rD', 'p'];
    const it = (s: string): string => s.replace(/«([^»]+)»/g, '<i>$1</i>');
    const because = [
      'ipoteza ne spune ce avem',
      'în paralelogram unghiurile alăturate unei laturi sunt suplementare (capitolul Paralelogramul, lecția 1)',
      'în paralelogram unghiurile opuse sunt egale (aceeași lecție)',
      'același motiv',
      'acum are toate unghiurile drepte, deci e dreptunghi (definiția: paralelogram cu un unghi drept)',
    ].map(it);
    const focus: string[][] = [['rA'], ['rB'], ['rC'], ['rD'], ['p']];
    return { scene: P.sc, steps: INTRO_DR_STEPS.map((text, i) => ({ text, because: because[i], focus: focus[i], apply: (s, a) => s.show([shown[i]], a) })) };
  },
};

// ——— Problema rezolvată ———

const ex = {
  problem: '<p>Paralelogramul <i>MNPQ</i> are ∢<i>M</i> = 90°, <i>MN</i> = 7 cm și <i>NP</i> = 7 cm. Ce figură este și cât are perimetrul?</p>',
  figure: () =>
    sketchFig({
      pts: { M: pt(0, 0), N: pt(7, 0), P: pt(7, 7), Q: pt(0, 7) },
      shape: ['M', 'N', 'P', 'Q'],
      rights: [['M', 'N', 'Q']],
      sides: [
        { a: 'M', b: 'N', t: '7 cm' },
        { a: 'N', b: 'P', t: '7 cm' },
      ],
      w: 260,
    }),
  steps: [
    'Paralelogramul are un unghi drept, deci toate unghiurile lui sunt drepte: este <b>dreptunghi</b>.',
    `Laturile opuse sunt egale: ${calc('PQ = MN = 7 cm, QM = NP = 7 cm')}`,
    'Toate laturile dreptunghiului sunt egale, deci <i>MNPQ</i> este <b>pătrat</b>.',
    `${calc('P = 4 · 7 = 28 cm')}`,
  ],
  answer: 'Răspuns: pătrat, cu <span class="mono">P = 28 cm</span>.',
};

// ——— Exerciții și quiz ———

const exercises: ExerciseGen[] = [
  {
    id: 'dp-in-opusa',
    make(rng) {
      const a = rng.int(6, 20);
      const b = rng.int(3, a - 1);
      return {
        type: 'numeric',
        prompt: `<p>Dreptunghiul <i>ABCD</i> are <i>AB</i> = ${a} cm și <i>BC</i> = ${b} cm. Cât are latura <i>CD</i>?</p>`,
        answer: a,
        unit: 'cm',
        mistakes: distinct(a, [
          { value: b, msg: 'CD este opusă laturii AB, nu laturii BC.' },
          { value: a + b, msg: 'CD este o singură latură, nu suma a două laturi.' },
        ]),
        hints: ['Dreptunghiul este un paralelogram.', 'La paralelogram, laturile opuse sunt egale.', 'Care latură este opusă lui CD?'],
        help: { words: `Dreptunghiul e un paralelogram. Laturile opuse sunt egale.`, life: `Ușa are două margini opuse la fel de înalte.`, steps: [`CD e opusă lui AB.`, `Laturile opuse sunt egale: CD = AB.`, `AB = ${a} cm.`, `CD = ${a} cm.`] },
        explain: `<p>${calc(`CD = AB = ${a} cm`)}</p>`,
      };
    },
  },
  {
    id: 'dp-in-latura',
    make(rng) {
      const l = rng.int(3, 20);
      const P = 4 * l;
      return {
        type: 'numeric',
        prompt: `<p>Un pătrat are perimetrul de ${P} cm. Cât are o latură?</p>`,
        answer: l,
        unit: 'cm',
        mistakes: distinct(l, [
          { value: P / 2, msg: 'Pătratul are patru laturi, nu două.' },
          { value: 4 * P, msg: 'Latura este mai mică decât perimetrul, deci împarți.' },
        ]),
        hints: ['Cum sunt laturile unui pătrat?', 'Sunt patru laturi egale care fac împreună perimetrul.', `${P} : 4 = ?`],
        help: { words: `Pătratul are patru laturi egale. Perimetrul e suma lor.`, life: `Patru bețe egale formează un pătrat. Știi cât măsoară toate patru la un loc.`, steps: [`Cele patru laturi sunt egale.`, `O latură = perimetrul : 4.`, `${P} : 4 = ${l}.`, `Latura are ${l} cm.`] },
        explain: `<p>${calc(`latura = ${P} : 4 = ${l} cm`)}</p>`,
      };
    },
  },
  {
    id: 'dp-in-egal',
    make(rng) {
      const s = rng.int(5, 15);
      const a = s + rng.int(1, s - 2);
      const b = 2 * s - a;
      return {
        type: 'numeric',
        prompt: `<p>Un dreptunghi are același perimetru ca un pătrat cu latura de ${s} cm. O latură a dreptunghiului are ${a} cm. Cât are latura alăturată ei?</p>`,
        answer: b,
        unit: 'cm',
        mistakes: distinct(b, [
          { value: 4 * s - a, msg: 'Latura cunoscută apare de două ori în perimetrul dreptunghiului.' },
          { value: s, msg: 'Ai luat latura pătratului. Dreptunghiul nu e pătrat, deci latura alăturată are altă lungime.' },
          { value: 4 * s - 2 * a, msg: 'Ai aflat cele două laturi necunoscute la un loc. Mai împarte la 2.' },
        ]),
        hints: [`Perimetrul pătratului este 4 · ${s} cm.`, `Semiperimetrul dreptunghiului este ${4 * s} : 2 = ${2 * s} cm.`, `${2 * s} − ${a} = ?`],
        help: { words: `Perimetrul pătratului e 4 · ${s} cm. Dreptunghiul are același perimetru.`, life: `Același gard se poate face în formă de pătrat sau de dreptunghi.`, steps: [`Perimetrul pătratului: 4 · ${s} = ${4 * s} cm.`, `Semiperimetrul dreptunghiului: ${4 * s} : 2 = ${2 * s} cm.`, `Latura alăturată: ${2 * s} − ${a}.`, `Latura are ${b} cm.`] },
        explain: `<p>${calc(`4 · ${s} : 2 = ${2 * s}`)}${calc(`${2 * s} − ${a} = ${b} cm`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'dp-in-q-adevarat',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Care afirmație este adevărată?</p>',
      options: rng.shuffle([
        { text: 'orice pătrat este dreptunghi', correct: true },
        { text: 'orice dreptunghi este pătrat', why: 'Dreptunghiul cu laturile de 6 cm și 4 cm nu este pătrat.' },
        { text: 'orice paralelogram este dreptunghi', why: 'Îi trebuie și un unghi drept.' },
        { text: 'orice romb este pătrat', why: 'Rombul are laturile egale, dar nu neapărat unghiuri drepte.' },
      ]),
      explain: 'Pătratul are toate unghiurile drepte, deci îndeplinește definiția dreptunghiului.',
    }),
  },
  {
    id: 'dp-in-q-unghi',
    make: () => ({
      type: 'numeric',
      prompt: '<p>Un paralelogram are un unghi de 90°. Cât are unghiul opus acestuia?</p>',
      answer: 90,
      unit: '°',
      mistakes: [
        { value: 180, msg: 'Două unghiuri alăturate au împreună 180°. Unghiurile opuse sunt egale.' },
        { value: 270, msg: 'Celelalte trei unghiuri au împreună 270°.' },
      ],
      explain: '<p>Unghiurile opuse ale paralelogramului sunt egale: 90°.</p>',
    }),
  },
  {
    id: 'dp-in-q-patrat',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Care figură este <b>sigur</b> pătrat?</p>',
      options: rng.shuffle([
        { text: 'un dreptunghi cu două laturi alăturate egale', correct: true },
        { text: 'un dreptunghi cu două laturi opuse egale', why: 'Orice dreptunghi are laturile opuse egale.' },
        { text: 'un patrulater oarecare cu toate laturile egale', why: 'Poate fi un romb fără unghiuri drepte.' },
        { text: 'un paralelogram cu un unghi drept', why: 'Acesta este un dreptunghi; laturile pot fi diferite.' },
      ]),
      explain: 'Dacă două laturi alăturate ale unui dreptunghi sunt egale, atunci toate patru sunt egale.',
    }),
  },
  {
    id: 'dp-in-q-romb',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Ce îi mai trebuie unui romb ca să fie pătrat?</p>',
      options: rng.shuffle([
        { text: 'un unghi drept', correct: true },
        { text: 'laturile egale', why: 'Rombul le are deja.' },
        { text: 'laturile opuse paralele', why: 'Rombul este paralelogram, deci le are deja.' },
      ]),
      explain: 'Un paralelogram cu un unghi drept este dreptunghi. Rombul are deja laturile egale, deci devine pătrat.',
    }),
  },
];

export const introDP: LessonDef = {
  id: 'ce-sunt-dreptunghiul-si-patratul',
  title: 'Ce sunt dreptunghiul și pătratul',
  short: 'paralelograme cu unghi drept',
  kind: 'intro',
  statement: `
    <p>Un <b>dreptunghi</b> e un paralelogram care are un unghi drept. Din proprietățile paralelogramului rezultă că toate cele patru unghiuri sunt drepte.</p>
    <p>Un <b>pătrat</b> e un dreptunghi cu toate laturile egale. El e în același timp și romb.</p>
    <p>La dreptunghi notăm de obicei laturile cu <i>L</i> (lungimea) și <i>l</i> (lățimea). La pătrat, latura e <i>a</i>.</p>`,
  margin: {
    statement: 'Orice pătrat e dreptunghi. Nu orice dreptunghi e pătrat.',
    explore: 'Când L și l ies egale, dreptunghiul tău a devenit pătrat.',
  },
  explore: {
    title: 'Încearcă pe orice dreptunghi',
    intro: 'Trage de colțul <i>C</i>. Unghiurile rămân drepte.',
    mount(host) {
      const fig = dragFig({
        start: RECT_START,
        movable: ['C'],
        drag: dragRect,
        shape: ['A', 'B', 'C', 'D'],
        overlays: [rightOv('A', 'B', 'D'), rightOv('B', 'C', 'A'), rightOv('C', 'D', 'B'), rightOv('D', 'A', 'C')],
        readout: (p) => [
          { label: 'L = AB', value: `${num(lenCm(p.A, p.B))} cm` },
          { label: 'l = BC', value: `${num(lenCm(p.B, p.C))} cm` },
        ],
        check: (p) => (Math.abs(lenCm(p.A, p.B) - lenCm(p.B, p.C)) < 1e-9 ? 'Laturile sunt egale: acum e <b>pătrat</b>.' : 'E un <b>dreptunghi</b>. Încearcă să-l faci pătrat.'),
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Un paralelogram cu un unghi drept are toate unghiurile drepte',
      ipoteza: 'paralelogramul <i>ABCD</i>, ∢<i>A</i> = 90°.',
      concluzie: '∢<i>B</i> = ∢<i>C</i> = ∢<i>D</i> = 90°.',
      pasi: [
        '∢<i>A</i> + ∢<i>B</i> = 180° (unghiuri alăturate laturii <i>AB</i>), deci ∢<i>B</i> = 90°.',
        '∢<i>C</i> = ∢<i>A</i> = 90° (unghiuri opuse).',
        '∢<i>D</i> = ∢<i>B</i> = 90° (unghiuri opuse).',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'Un patrulater cu un unghi drept este dreptunghi.',
      why: 'Un singur unghi drept ajunge numai dacă patrulaterul este deja paralelogram.',
      right: 'Un patrulater cu ∢A = ∢D = 90°, AB = 8 cm și CD = 5 cm nu e dreptunghi. Laturile opuse AB și CD nu sunt egale.',
    },
    {
      wrong: 'Pătratul cu latura de 5 cm nu este dreptunghi, că are laturile egale.',
      why: 'Definiția dreptunghiului cere un paralelogram cu un unghi drept. Nu cere laturi diferite.',
      right: 'Pătratul are unghiurile drepte, deci este un dreptunghi special.',
    },
    {
      wrong: 'Orice dreptunghi este pătrat.',
      why: 'La pătrat toate laturile sunt egale.',
      right: 'Dreptunghiul cu laturile de 6 cm și 4 cm nu este pătrat.',
    },
  ],
  exercises,
  quiz,
};
