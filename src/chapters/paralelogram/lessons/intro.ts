import type { LessonDef, ProofDef, ExerciseGen, QuestionGen, Mistake } from '../../../core/types';
import { dragFig } from '../../../core/dragfig';
import { PolyScene } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt } from '../../../core/geometry';
import { s } from '../../../core/svg';
import { calc, dragParallelogram, lenCm, cmText } from '../../common';
import { PAR_START, parFromAngle } from '../kit';
import { figDreptunghiDistanta, figPatrulater3, figPatrulaterAB } from '../figs';

// ——— De ce orice dreptunghi e paralelogram ———

/** «AB» devine <i>AB</i>. */
const it = (s: string): string => s.replace(/«([^»]+)»/g, '<i>$1</i>');

export const INTRO_PAR_STEPS = [
  'Luăm un dreptunghi <i>ABCD</i>: toate cele patru unghiuri ale lui sunt drepte.',
  'Laturile <i>AD</i> și <i>BC</i> sunt amândouă perpendiculare pe <i>AB</i>.',
  'Două drepte perpendiculare pe aceeași dreaptă sunt paralele, deci <i>AD</i> ∥ <i>BC</i>.',
  'La fel, <i>AB</i> și <i>DC</i> sunt amândouă perpendiculare pe <i>AD</i>, deci <i>AB</i> ∥ <i>DC</i>.',
  'Laturile opuse sunt paralele două câte două, deci <b>dreptunghiul <i>ABCD</i> este paralelogram</b>.',
];

/** Dreptunghiuri pentru demonstrație: colțul din stânga jos, lățimea și înălțimea (coordonate SVG). */
const RECTS: [number, number, number, number][] = [
  [90, 215, 220, 130],
  [125, 230, 150, 170],
  [65, 195, 270, 100],
];

const proof: ProofDef = {
  intro: 'Verificăm, pe baza definiției, că un dreptunghi este și el paralelogram.',
  hypothesis: 'dreptunghiul <i>ABCD</i>.',
  conclusion: '<i>ABCD</i> este paralelogram (<i>AB</i> ∥ <i>CD</i> și <i>AD</i> ∥ <i>BC</i>).',
  academic: [
    {
      title: 'Orice dreptunghi este paralelogram',
      teorema: 'Orice dreptunghi este paralelogram.',
      ipoteza: '<i>ABCD</i> dreptunghi: m(∢<i>A</i>) = m(∢<i>B</i>) = m(∢<i>C</i>) = m(∢<i>D</i>) = 90°.',
      concluzie: '<i>AB</i> ∥ <i>CD</i> și <i>AD</i> ∥ <i>BC</i>.',
      pasi: [
        'Cu secanta <i>AB</i>: ∢<i>A</i> și ∢<i>B</i> sunt unghiuri interne de aceeași parte a secantei (<i>D</i> și <i>C</i> sunt de aceeași parte a dreptei <i>AB</i>), iar m(∢<i>A</i>) + m(∢<i>B</i>) = 90° + 90° = 180°. Rezultă <i>AD</i> ∥ <i>BC</i>.',
        'Cu secanta <i>AD</i>: ∢<i>A</i> și ∢<i>D</i> sunt unghiuri interne de aceeași parte a secantei (<i>B</i> și <i>C</i> sunt de aceeași parte a dreptei <i>AD</i>), iar m(∢<i>A</i>) + m(∢<i>D</i>) = 180°. Rezultă <i>AB</i> ∥ <i>DC</i>.',
        'Laturile opuse ale lui <i>ABCD</i> sunt paralele două câte două, deci, prin definiție, <i>ABCD</i> este paralelogram. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt dreptunghi',
  build(variant) {
    const [x, y, w, ht] = RECTS[variant % RECTS.length];
    const [A, B, C, D] = [pt(x, y), pt(x + w, y), pt(x + w, y - ht), pt(x, y - ht)];
    const P = new PolyScene({ A, B, C, D }, { shape: ['A', 'B', 'C', 'D'], label: 'dreptunghiul este paralelogram' });
    P.right('rA', A, B, D).right('rB', B, A, C).right('rC', C, B, D).right('rD', D, A, C);
    P.seg('ab', A, B, 'em-line').seg('ad2', A, D, 'em-line');
    // semnele de paralelism din caiet: vârfuri de săgeată la mijlocul laturilor
    const upright = (X: number, m: number) => `M ${X - 5} ${m + 5} L ${X} ${m - 1} L ${X + 5} ${m + 5}`;
    const flat = (m: number, Y: number) => `M ${m - 7} ${Y - 5} L ${m - 1} ${Y} L ${m - 7} ${Y + 5} M ${m + 1} ${Y - 5} L ${m + 7} ${Y} L ${m + 1} ${Y + 5}`;
    const midY = (A.y + D.y) / 2;
    const midX = (A.x + B.x) / 2;
    P.sc.add('par1', s('path', { d: `${upright(A.x, midY)} ${upright(B.x, midY)}`, class: 'mark em' }), 'marks');
    P.sc.add('par2', s('path', { d: `${flat(midX, A.y)} ${flat(midX, D.y)}`, class: 'mark em' }), 'marks');
    P.label('p1', pt((A.x + B.x) / 2, (A.y + D.y) / 2 - 8), 'AD ∥ BC', 'lbl hand-lbl em');
    P.label('p2', pt((A.x + B.x) / 2, (A.y + D.y) / 2 + 20), 'AB ∥ DC', 'lbl hand-lbl em');
    const apply: ((s: typeof P.sc, an: boolean) => Promise<void> | void)[] = [
      (s, an) => s.show(['rA', 'rB', 'rC', 'rD'], an),
      (s, an) => s.show(['ab'], an),
      (s, an) => s.show(['par1', 'p1'], an),
      (s, an) => {
        s.hide(['ab']);
        return s.show(['ad2', 'par2', 'p2'], an);
      },
      () => undefined,
    ];
    const because = [
      'ipoteza ne spune ce figură avem și ce vrem să arătăm',
      'toate unghiurile dreptunghiului sunt drepte (90°)',
      'două drepte perpendiculare pe aceeași dreaptă fac cu ea unghiuri corespondente egale (drepte), deci sunt paralele',
      'aceleași unghiuri drepte, acum cu «AD» ca secantă',
      'asta înseamnă, prin definiție, că «ABCD» este paralelogram',
    ].map(it);
    const focus: string[][] = [['rA', 'rB', 'rC', 'rD'], ['ab', 'ad2'], ['par1', 'p1'], ['par2', 'p2'], ['par1', 'par2']];
    return { scene: P.sc, steps: INTRO_PAR_STEPS.map((text, i) => ({ text, because: because[i], focus: focus[i], apply: apply[i] })) };
  },
};

// ——— Problema rezolvată ———

const ex = (() => {
  const a = 70;
  const b = 180 - a;
  return {
    problem: `<p>Patrulaterul <i>ABCD</i> are ∢<i>A</i> = ${a}°, ∢<i>B</i> = ${b}° și ∢<i>C</i> = ${a}°. Este paralelogram? Cât are ∢<i>D</i>?</p>`,
    figure: () =>
      sketchFig({
        pts: parFromAngle(8, 5, a),
        shape: ['A', 'B', 'C', 'D'],
        angles: [
          { v: 'A', a: 'B', b: 'D', t: `${a}°` },
          { v: 'B', a: 'C', b: 'A', t: `${b}°` },
          { v: 'C', a: 'D', b: 'B', t: `${a}°` },
          { v: 'D', a: 'A', b: 'C', t: '?', em: true },
        ],
      }),
    steps: [
      `${calc(`∢A + ∢B = ${a}° + ${b}° = 180°`)}. Sunt unghiuri interne de aceeași parte a secantei <i>AB</i>, deci <i>AD</i> ∥ <i>BC</i>.`,
      `${calc(`∢B + ∢C = ${b}° + ${a}° = 180°`)}. Cu secanta <i>BC</i> obținem <i>AB</i> ∥ <i>CD</i>.`,
      'Ambele perechi de laturi opuse sunt paralele, deci <i>ABCD</i> este paralelogram.',
      `Suma unghiurilor unui patrulater este 360°: ${calc(`∢D = 360° − ${a}° − ${b}° − ${a}° = ${b}°`)}`,
    ],
    answer: `Răspuns: este paralelogram, <span class="mono">∢D = ${b}°</span>.`,
  };
})();

// ——— Exerciții și quiz ———

const keep = (answer: number, list: Mistake[]): Mistake[] => list.filter((m, i) => m.value !== answer && m.value > 0 && list.findIndex((x) => x.value === m.value) === i);

/** Un unghi între 35° și 145°, diferit de 90°, ca greșelile să dea alt număr decât răspunsul. */
const slanted = (rng: { int(a: number, b: number): number }): number => {
  const a = rng.int(35, 144);
  return a >= 90 ? a + 1 : a;
};

const exercises: ExerciseGen[] = [
  {
    id: 'par-in-paralele',
    make(rng) {
      const a = slanted(rng);
      const ans = 180 - a;
      return {
        type: 'numeric',
        prompt: `<p>Patrulaterul <i>ABCD</i> are ∢<i>A</i> = ${a}°. Cât trebuie să aibă ∢<i>B</i> ca să avem <i>AD</i> ∥ <i>BC</i>?</p>`,
        figure: () => figPatrulaterAB(a),
        answer: ans,
        unit: '°',
        mistakes: keep(ans, [
          { value: a, msg: 'Unghiurile interne de aceeași parte a secantei nu trebuie să fie egale, ci suplementare.' },
          { value: 360 - a, msg: '360° este suma tuturor celor patru unghiuri. Aici contează doar ∢A și ∢B.' },
          { value: 90 - a, msg: 'Suma lor trebuie să fie 180°, nu 90°.' },
        ]),
        hints: ['AB taie dreptele AD și BC.', '∢A și ∢B sunt interne de aceeași parte a secantei AB: dreptele sunt paralele când cele două fac 180°.', `∢B = 180° − ${a}°.`],
        help: { words: `AB taie dreptele AD și BC. Ele sunt paralele dacă ∢A + ∢B = 180°.`, life: `O potecă traversează două șine de tren paralele. Unghiurile dintre potecă și șine, de aceeași parte a potecii, fac împreună 180°.`, steps: [`Dreapta AB e secanta dreptelor AD și BC.`, `Unghiurile de aceeași parte, ∢A și ∢B, fac 180°.`, `∢B = 180° − ${a}°.`, `∢B = ${ans}°.`] },
        explain: `<p>${calc(`∢B = 180° − ${a}° = ${ans}°`)}</p>`,
      };
    },
  },
  {
    id: 'par-in-al-patrulea',
    make(rng) {
      const a = slanted(rng);
      const b = 180 - a;
      return {
        type: 'numeric',
        prompt: `<p>Un patrulater <i>ABCD</i> are ∢<i>A</i> = ${a}°, ∢<i>B</i> = ${b}° și ∢<i>C</i> = ${a}°. Cât are ∢<i>D</i>?</p>`,
        figure: () => figPatrulater3(a, b),
        answer: b,
        unit: '°',
        mistakes: keep(b, [
          { value: a, msg: '∢D nu este egal cu ∢A: opusul lui ∢D este ∢B.' },
          { value: 360 - a - b, msg: 'Ai scăzut doar ∢A și ∢B din 360°. Scade și ∢C.' },
        ]),
        hints: ['Cât este suma unghiurilor unui patrulater?', `∢A + ∢B + ∢C + ∢D = 360°.`, `∢D = 360° − ${a}° − ${b}° − ${a}°.`],
        help: { words: `Unghiurile unui patrulater au suma 360°. Trei dintre ele sunt date.`, life: `Colțurile unei camere sunt patru unghiuri drepte, adică 360° în total.`, steps: [`Suma celor patru unghiuri este 360°.`, `Cele trei date fac ${a}° + ${b}° + ${a}° = ${2 * a + b}°.`, `∢D = 360° − ${2 * a + b}°.`, `∢D = ${b}°.`] },
        explain: `<p>${calc(`∢D = 360° − ${a}° − ${b}° − ${a}° = ${b}°`)}</p>`,
      };
    },
  },
  {
    id: 'par-in-inaltime',
    make(rng) {
      const ab = rng.int(6, 20);
      const bc = rng.int(3, ab - 1);
      return {
        type: 'numeric',
        prompt: `<p>Dreptunghiul <i>ABCD</i> are <i>AB</i> = ${ab} cm și <i>BC</i> = ${bc} cm. Cât este distanța dintre laturile opuse <i>AB</i> și <i>CD</i>?</p>`,
        figure: () => figDreptunghiDistanta(ab, bc),
        answer: bc,
        unit: 'cm',
        mistakes: keep(bc, [
          { value: ab, msg: 'Aceasta este lungimea laturii AB. Distanța se măsoară perpendicular pe AB.' },
          { value: ab + bc, msg: 'Distanța este un singur segment, perpendicular pe cele două laturi, nu o sumă.' },
        ]),
        hints: ['Distanța dintre două drepte paralele se măsoară perpendicular pe ele.', 'Care latură a dreptunghiului este perpendiculară și pe AB, și pe CD?', 'Latura BC.'],
        help: { words: `Distanța dintre două drepte paralele se măsoară pe perpendiculară. În dreptunghi, BC e perpendiculară pe AB și pe CD.`, life: `Distanța dintre două șine paralele. O măsori drept, nu pieziș.`, steps: [`AB și CD sunt paralele.`, `BC e perpendiculară pe amândouă.`, `Distanța e lungimea lui BC.`, `Distanța este ${bc} cm.`] },
        explain: `<p><i>BC</i> este perpendiculară pe <i>AB</i> și pe <i>CD</i>, deci distanța este ${calc(`BC = ${bc} cm`)}.</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'par-in-q-care',
    make(rng) {
      const a = rng.int(50, 80);
      const b = a + rng.int(5, 15);
      const list = (v: number[]) => v.map((x, i) => `∢${'ABCD'[i]} = ${x}°`).join(', ');
      return {
        type: 'choice',
        prompt: '<p>Care patrulater <i>ABCD</i> este sigur paralelogram?</p>',
        options: rng.shuffle([
          { text: list([a, 180 - a, a, 180 - a]), correct: true },
          { text: list([a, 180 - a, b, 180 - b]), why: 'Aici AD ∥ BC, dar ∢B + ∢C nu face 180°, deci AB nu e paralelă cu CD: e un trapez.' },
          { text: list([a, a, 180 - a, 180 - a]), why: 'Aici ∢A + ∢B nu face 180°, deci AD nu e paralelă cu BC. Doar o pereche de laturi e paralelă.' },
        ]),
        explain: 'Oricare două unghiuri alăturate trebuie să facă împreună 180°. Atunci ambele perechi de laturi opuse sunt paralele.',
      };
    },
  },
  {
    id: 'par-in-q-diagonale',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Care sunt diagonalele paralelogramului <i>ABCD</i>?</p>',
      options: rng.shuffle([
        { text: 'AC și BD', correct: true },
        { text: 'AB și CD', why: 'AB și CD sunt laturi: A și B sunt vârfuri vecine.' },
        { text: 'AD și BC', why: 'Și acestea sunt laturi.' },
      ]),
      explain: 'Diagonalele unesc vârfurile care nu sunt vecine.',
    }),
  },
  {
    id: 'par-in-q-trapez',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Un trapez are o singură pereche de laturi paralele. Este paralelogram?</p>',
      options: rng.shuffle([
        { text: 'nu, îi trebuie și a doua pereche de laturi paralele', correct: true },
        { text: 'da, orice patrulater cu laturi paralele e paralelogram', why: 'Definiția cere ambele perechi de laturi opuse paralele.' },
        { text: 'da, dacă are un unghi drept', why: 'Un unghi drept nu face paralele celelalte două laturi.' },
      ]),
      explain: 'La paralelogram, AB ∥ CD și AD ∥ BC.',
    }),
  },
  {
    id: 'par-in-q-special',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Care dintre figuri este <b>sigur</b> paralelogram?</p>',
      options: rng.shuffle([
        { text: 'orice pătrat', correct: true },
        { text: 'orice trapez', why: 'Trapezul are o singură pereche de laturi paralele.' },
        { text: 'orice patrulater cu un unghi drept', why: 'Un singur unghi drept nu face din patrulater un paralelogram: laturile pot să nu fie paralele.' },
        { text: 'orice patrulater cu două laturi egale', why: 'Egalitatea a două laturi nu ajunge.' },
      ]),
      explain: 'Pătratul are toate unghiurile drepte, deci laturile opuse sunt paralele.',
    }),
  },
];

export const introPar: LessonDef = {
  id: 'ce-este-paralelogramul',
  title: 'Ce este un paralelogram',
  short: 'două perechi de laturi paralele',
  kind: 'intro',
  statement: `
    <p>Un <b>paralelogram</b> e un patrulater cu <b>laturile opuse paralele</b>: <i>AB</i> ∥ <i>CD</i> și <i>AD</i> ∥ <i>BC</i>.</p>
    <p>Îl notăm <i>ABCD</i>, cu vârfurile luate pe rând, în jurul figurii. <b>Diagonalele</b> sunt <i>AC</i> și <i>BD</i>. <b>Înălțimea</b> e distanța dintre două laturi opuse.</p>
    <p>Dreptunghiul, rombul și pătratul sunt paralelograme speciale. Tot ce afli în capitolul acesta e adevărat și pentru ele.</p>`,
  margin: {
    statement: 'Trapezul are o singură pereche de laturi paralele, deci nu e paralelogram.',
    explore: 'Colțul C se mută singur, ca laturile opuse să rămână paralele.',
  },
  explore: {
    title: 'Încearcă pe orice paralelogram',
    intro: 'Trage de <i>A</i>, <i>B</i> sau <i>D</i>. Vârful <i>C</i> se așază singur.',
    mount(host) {
      const fig = dragFig({
        start: PAR_START,
        movable: ['A', 'B', 'D'],
        drag: dragParallelogram,
        shape: ['A', 'B', 'C', 'D'],
        readout: (p) => [
          { label: 'AB și CD', value: `${cmText(lenCm(p.A, p.B))} și ${cmText(lenCm(p.D, p.C))}` },
          { label: 'AD și BC', value: `${cmText(lenCm(p.A, p.D))} și ${cmText(lenCm(p.B, p.C))}` },
        ],
        check: () => '<i>AB</i> ∥ <i>CD</i> și <i>AD</i> ∥ <i>BC</i>, oricum ai trage. Lecția următoare arată de ce laturile opuse ies și egale.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Orice dreptunghi este paralelogram',
      ipoteza: 'dreptunghiul <i>ABCD</i>.',
      concluzie: '<i>ABCD</i> este paralelogram.',
      pasi: [
        '<i>AD</i> ⊥ <i>AB</i> și <i>BC</i> ⊥ <i>AB</i>, pentru că ∢<i>A</i> = ∢<i>B</i> = 90°.',
        'Două drepte perpendiculare pe aceeași dreaptă sunt paralele, deci <i>AD</i> ∥ <i>BC</i>.',
        '<i>AB</i> ⊥ <i>AD</i> și <i>DC</i> ⊥ <i>AD</i>, deci <i>AB</i> ∥ <i>DC</i>.',
        'Laturile opuse sunt paralele, deci <i>ABCD</i> este paralelogram.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'ABCD are AB ∥ CD, deci este paralelogram.',
      why: 'O singură pereche de laturi paralele poate însemna și trapez.',
      right: 'Trebuie să fie paralele și AD cu BC. De exemplu, dacă ∢A = 70° și ∢B = 110°, atunci AD ∥ BC.',
    },
    {
      wrong: 'Paralelogramul ABCD are diagonalele AB și CD.',
      why: 'A și B sunt vârfuri vecine, deci AB este o latură.',
      right: 'Diagonalele sunt AC și BD: unesc vârfurile care nu sunt vecine.',
    },
    {
      wrong: 'Dreptunghiul cu laturile de 6 cm și 4 cm nu e paralelogram, că are unghiuri drepte.',
      why: 'Definiția cere doar laturi opuse paralele. Nu interzice unghiurile drepte.',
      right: 'Dreptunghiul are AB ∥ CD și AD ∥ BC, deci este un paralelogram special.',
    },
  ],
  exercises,
  quiz,
};
