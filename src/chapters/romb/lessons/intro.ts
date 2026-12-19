import type { LessonDef, ProofDef, ExerciseGen, QuestionGen } from '../../../core/types';
import { dragFig, ticksOv } from '../../../core/dragfig';
import { PolyScene } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt } from '../../../core/geometry';
import { calc, lenCm, cmText } from '../../common';
import { distinct } from '../../mistakes';
import { rhomb, dragRhomb, RHOMB_START, RHOMBS } from '../kit';

// ——— De ce toate cele patru laturi sunt egale ———

export const INTRO_ROMB_STEPS = [
  'Luăm un paralelogram <i>ABCD</i> în care știm doar că <i>AB</i> = <i>AD</i>.',
  'Laturile opuse ale paralelogramului sunt egale, deci <i>CD</i> = <i>AB</i>.',
  'La fel, <i>BC</i> = <i>AD</i>.',
  'Cum <i>AB</i> = <i>AD</i>, lanțul se închide: <i>CD</i> = <i>AB</i> = <i>AD</i> = <i>BC</i>.',
  '<b>Toate cele patru laturi sunt egale</b>: paralelogramul este un romb.',
];

const proof: ProofDef = {
  intro: 'Pornim de la două laturi alăturate egale și le găsim pe celelalte două.',
  hypothesis: 'paralelogramul <i>ABCD</i>, <i>AB</i> = <i>AD</i>.',
  conclusion: '<i>AB</i> = <i>BC</i> = <i>CD</i> = <i>DA</i>, deci <i>ABCD</i> este romb.',
  academic: [
    {
      title: 'Laturile rombului',
      teorema: 'Într-un romb, toate laturile sunt congruente.',
      ipoteza: '<i>ABCD</i> paralelogram, <i>AB</i> = <i>AD</i>.',
      concluzie: '<i>AB</i> = <i>BC</i> = <i>CD</i> = <i>DA</i>.',
      pasi: [
        'Laturile opuse ale paralelogramului sunt congruente (capitolul Paralelogramul, lecția 1): <i>CD</i> = <i>AB</i> și <i>BC</i> = <i>DA</i>.',
        'Din ipoteză, <i>AB</i> = <i>AD</i>. Atunci <i>CD</i> = <i>AB</i> = <i>AD</i> = <i>BC</i>. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt romb',
  build(variant) {
    const [p, q] = RHOMBS[variant % RHOMBS.length];
    const { A, B, C, D, O } = rhomb(p, q);
    const P = new PolyScene({ A, B, C, D }, { shape: ['A', 'B', 'C', 'D'], label: 'un paralelogram cu două laturi alăturate egale' });
    P.ticks('tAB', A, B, 1).ticks('tAD', A, D, 1).ticks('tCD', C, D, 1).ticks('tBC', B, C, 1);
    P.seg('eAB', A, B, 'em-line').seg('eAD', A, D, 'em-line').seg('eCD', C, D, 'em-line').seg('eBC', B, C, 'em-line');
    P.label('p', pt(O.x, O.y + 6), '4 laturi egale', 'lbl hand-lbl em');
    const shown = [['eAB', 'eAD', 'tAB', 'tAD'], ['eCD', 'tCD'], ['eBC', 'tBC'], [], ['p']];
    const it = (s: string): string => s.replace(/«([^»]+)»/g, '<i>$1</i>');
    const because = [
      'ipoteza ne spune ce avem',
      'așa e la orice paralelogram: laturile opuse sunt egale (capitolul Paralelogramul, lecția 1)',
      'același motiv, pentru cealaltă pereche de laturi opuse',
      'două lungimi egale cu a treia sunt egale între ele',
      'asta spune definiția rombului',
    ].map(it);
    const focus: string[][] = [['eAB', 'eAD'], ['eCD'], ['eBC'], ['eAB', 'eAD', 'eCD', 'eBC'], ['p']];
    return { scene: P.sc, steps: INTRO_ROMB_STEPS.map((text, i) => ({ text, because: because[i], focus: focus[i], apply: (s, a) => s.show(shown[i], a) })) };
  },
};

// ——— Problema rezolvată ———

const ex = {
  problem: '<p>Rombul <i>MNPQ</i> are perimetrul de 36 cm și ∢<i>M</i> = 60°. Află latura și celelalte unghiuri.</p>',
  figure: () => {
    // romb cu ∢M = 60°, desenat cu latura MN orizontală
    const h = 9 * Math.sin(Math.PI / 3);
    return sketchFig({
      pts: { M: pt(0, 0), N: pt(9, 0), P: pt(13.5, h), Q: pt(4.5, h) },
      shape: ['M', 'N', 'P', 'Q'],
      angles: [{ v: 'M', a: 'N', b: 'Q', t: '60°' }],
      ticks: [
        ['M', 'N', 1],
        ['N', 'P', 1],
        ['P', 'Q', 1],
        ['Q', 'M', 1],
      ],
    });
  },
  steps: [
    `Cele patru laturi sunt egale: ${calc('MN = 36 : 4 = 9 cm')}`,
    `Unghiurile opuse sunt egale: ${calc('∢P = ∢M = 60°')}`,
    `Unghiurile alăturate unei laturi sunt suplementare: ${calc('∢N = ∢Q = 180° − 60° = 120°')}`,
    `Verificare: ${calc('60° + 120° + 60° + 120° = 360°')}`,
  ],
  answer: 'Răspuns: <span class="mono">latura 9 cm, ∢P = 60°, ∢N = ∢Q = 120°</span>.',
};

// ——— Exerciții și quiz ———

/** Un unghi diferit de 90°, ca greșelile tipice să dea alt număr decât răspunsul. */
const slanted = (rng: { int(a: number, b: number): number }): number => {
  const a = rng.int(35, 144);
  return a >= 90 ? a + 1 : a;
};

const exercises: ExerciseGen[] = [
  {
    id: 'ro-in-latura',
    make(rng) {
      const l = rng.int(3, 20);
      const P = 4 * l;
      return {
        type: 'numeric',
        prompt: `<p>Un romb are perimetrul de ${P} cm. Cât are o latură?</p>`,
        answer: l,
        unit: 'cm',
        mistakes: distinct(l, [
          { value: P / 2, msg: 'Rombul are patru laturi, nu două.' },
          { value: 4 * P, msg: 'Latura este mai mică decât perimetrul, deci împarți.' },
        ]),
        hints: ['Cum sunt laturile unui romb?', 'Sunt patru laturi egale care fac împreună perimetrul.', `${P} : 4 = ?`],
        help: { words: `Rombul are patru laturi egale. Perimetrul e suma lor.`, life: `Patru bețe egale formează un romb. Știi cât măsoară toate patru la un loc.`, steps: [`Cele patru laturi sunt egale.`, `O latură = perimetrul : 4.`, `${P} : 4 = ${l}.`, `Latura are ${l} cm.`] },
        explain: `<p>${calc(`latura = ${P} : 4 = ${l} cm`)}</p>`,
      };
    },
  },
  {
    id: 'ro-in-perimetru',
    make(rng) {
      const l = rng.int(3, 25);
      return {
        type: 'numeric',
        prompt: `<p>Rombul <i>ABCD</i> are <i>AB</i> = ${l} cm. Cât este perimetrul lui?</p>`,
        answer: 4 * l,
        unit: 'cm',
        mistakes: distinct(4 * l, [
          { value: 2 * l, msg: 'Aduni toate cele patru laturi, nu doar două.' },
          { value: l * l, msg: 'Perimetrul este suma laturilor, nu produsul a două laturi.' },
        ]),
        hints: ['Perimetrul este suma celor patru laturi.', 'La romb toate laturile sunt egale.', `4 · ${l} = ?`],
        help: { words: `Rombul are patru laturi egale. Perimetrul e suma lor.`, life: `Pui gard în jurul unui teren în formă de romb. Toate laturile au aceeași lungime.`, steps: [`AB = ${l} cm, iar celelalte laturi la fel.`, `P = 4 · AB.`, `4 · ${l} = ${4 * l}.`, `Perimetrul este ${4 * l} cm.`] },
        explain: `<p>${calc(`P = 4 · ${l} = ${4 * l} cm`)}</p>`,
      };
    },
  },
  {
    id: 'ro-in-unghi',
    make(rng) {
      const a = slanted(rng);
      const b = 180 - a;
      return {
        type: 'numeric',
        prompt: `<p>Rombul <i>ABCD</i> are ∢<i>A</i> = ${a}°. Cât are ∢<i>B</i>?</p>`,
        answer: b,
        unit: '°',
        mistakes: distinct(b, [
          { value: a, msg: '∢A și ∢B nu sunt opuse, ci alăturate laturii AB. Ele sunt suplementare.' },
          { value: 360 - a, msg: '360° este suma tuturor unghiurilor. ∢A și ∢B fac împreună 180°.' },
        ]),
        hints: ['Rombul este un paralelogram.', '∢A și ∢B sunt alăturate laturii AB, deci suplementare.', `∢B = 180° − ${a}°.`],
        help: { words: `Rombul e un paralelogram. Unghiurile alăturate unei laturi fac 180°.`, life: `O linie dreaptă traversează două șine paralele. Unghiurile de aceeași parte a ei fac împreună 180°.`, steps: [`∢A și ∢B sunt alăturate laturii AB.`, `∢A + ∢B = 180°.`, `∢B = 180° − ${a}°.`, `∢B = ${b}°.`] },
        explain: `<p>${calc(`∢B = 180° − ${a}° = ${b}°`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'ro-in-q-care',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Care figură este <b>sigur</b> romb?</p>',
      options: rng.shuffle([
        { text: 'un paralelogram cu două laturi alăturate egale', correct: true },
        { text: 'un paralelogram cu două laturi opuse egale', why: 'Orice paralelogram are laturile opuse egale.' },
        { text: 'un patrulater oarecare cu două laturi alăturate egale', why: 'Dacă nu e paralelogram, celelalte două laturi pot avea altă lungime.' },
        { text: 'un dreptunghi oarecare', why: 'Laturile alăturate ale dreptunghiului pot fi diferite.' },
      ]),
      explain: 'Dacă un paralelogram are două laturi alăturate egale, toate cele patru laturi sunt egale.',
    }),
  },
  {
    id: 'ro-in-q-opus',
    make(rng) {
      const a = slanted(rng);
      return {
        type: 'numeric',
        prompt: `<p>Rombul <i>ABCD</i> are ∢<i>A</i> = ${a}°. Cât are ∢<i>C</i>?</p>`,
        answer: a,
        unit: '°',
        mistakes: distinct(a, [{ value: 180 - a, msg: '∢A și ∢C sunt opuse, deci egale.' }]),
        explain: `<p>Unghiurile opuse sunt egale: ∢<i>C</i> = ${a}°.</p>`,
      };
    },
  },
  {
    id: 'ro-in-q-adevarat',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Care afirmație este adevărată?</p>',
      options: rng.shuffle([
        { text: 'orice pătrat este romb', correct: true },
        { text: 'orice romb este pătrat', why: 'Rombul poate avea unghiuri care nu sunt drepte.' },
        { text: 'orice paralelogram este romb', why: 'Laturile alăturate ale paralelogramului pot fi diferite.' },
      ]),
      explain: 'Pătratul are toate laturile egale și este paralelogram, deci este romb.',
    }),
  },
  {
    id: 'ro-in-q-patrat',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Un romb are un unghi de 90°. Ce figură este?</p>',
      options: rng.shuffle([
        { text: 'un pătrat', correct: true },
        { text: 'un dreptunghi cu laturi diferite', why: 'Rombul are toate laturile egale.' },
        { text: 'un trapez dreptunghic', why: 'Rombul are ambele perechi de laturi paralele.' },
      ]),
      explain: 'Dacă un paralelogram are un unghi drept, toate unghiurile lui sunt drepte. Laturile sunt deja egale.',
    }),
  },
];

export const introRomb: LessonDef = {
  id: 'ce-este-rombul',
  title: 'Ce este un romb',
  short: 'paralelogram cu toate laturile egale',
  kind: 'intro',
  statement: `
    <p>Un <b>romb</b> e un paralelogram care are <b>două laturi alăturate egale</b>. Cum laturile opuse sunt și ele egale, rezultă că <b>toate cele patru laturi sunt egale</b>.</p>
    <p>Rombul are tot ce are un paralelogram: laturile opuse paralele, unghiurile opuse egale, diagonalele care se înjumătățesc.</p>
    <p>Un romb cu un unghi drept e un pătrat.</p>`,
  margin: { statement: 'Perimetrul rombului: P = 4 · a.', explore: 'Oricum ai trage, cele patru laturi rămân egale.' },
  explore: {
    title: 'Încearcă pe orice romb',
    intro: 'Trage de <i>A</i> sau de <i>D</i>.',
    mount(host) {
      const fig = dragFig({
        start: RHOMB_START,
        movable: ['A', 'D'],
        drag: dragRhomb,
        shape: ['A', 'B', 'C', 'D'],
        noLabel: ['O'],
        overlays: [ticksOv('A', 'B'), ticksOv('B', 'C'), ticksOv('C', 'D'), ticksOv('D', 'A')],
        readout: (p) => [
          { label: 'AB = BC = CD = DA', value: cmText(lenCm(p.A, p.B)), em: true },
          { label: 'perimetrul', value: cmText(4 * lenCm(p.A, p.B)) },
        ],
        check: (p) =>
          Math.abs(p.O.x - p.A.x - (p.O.y - p.D.y)) < 1e-9 ? 'Diagonalele sunt acum egale: rombul tău e <b>pătrat</b>.' : 'Un <b>romb</b>: laturi egale, dar unghiurile nu sunt drepte.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Într-un romb toate laturile sunt egale',
      ipoteza: 'paralelogramul <i>ABCD</i>, <i>AB</i> = <i>AD</i>.',
      concluzie: '<i>AB</i> = <i>BC</i> = <i>CD</i> = <i>DA</i>.',
      pasi: [
        '<i>CD</i> = <i>AB</i> și <i>BC</i> = <i>AD</i> (laturi opuse ale paralelogramului).',
        '<i>AB</i> = <i>AD</i> (din ipoteză).',
        'Din cele două rezultă <i>AB</i> = <i>BC</i> = <i>CD</i> = <i>DA</i>.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'Un patrulater cu două laturi alăturate egale este romb.',
      why: 'Definiția cere să fie deja paralelogram.',
      right: 'Un patrulater are laturile 3 cm, 3 cm, 5 cm, 5 cm, în ordine. Are laturi alăturate egale, dar nu e romb.',
    },
    {
      wrong: 'Rombul cu latura de 7 cm are perimetrul 2 · 7 = 14 cm.',
      why: 'Perimetrul adună toate cele patru laturi.',
      right: 'P = 4 · 7 = 28 cm.',
    },
    {
      wrong: 'Rombul are laturile egale, deci și ∢A = ∢B = 60°.',
      why: 'Laturile egale nu fac unghiurile egale între ele. ∢A și ∢B sunt suplementare.',
      right: 'Dacă ∢A = 60°, atunci ∢B = 180° − 60° = 120°.',
    },
  ],
  exercises,
  quiz,
};
