import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { distinct } from '../../mistakes';
import { dragFig, segOv, dotOv, pathOv, rightOv, ticksOv } from '../../../core/dragfig';
import { PolyScene, pivotAt } from '../../../core/polyscene';
import { sketchFig, type SideLabel } from '../../../core/sketchfig';
import { mid, pt, snap } from '../../../core/geometry';
import { arcPath, rightAnglePath } from '../../../core/svg';
import { approx, SQUARE, num, cuNumar } from '../../../core/format';
import { calc, lenCm, cmText } from '../../common';
import { squareFrom, SQ_A } from '../kit';
import { ariaPatrat, perimetruPatrat, ariaPatratDinDiagonala } from '../formulas';

const SIZES = [95, 105, 85, 110];

const proof: ProofDef = {
  intro: 'Pătratul e dreptunghi cu toate laturile egale. Arătăm ce mai au în plus diagonalele lui.',
  hypothesis: 'pătratul <i>ABCD</i> (laturi egale, unghiuri drepte); <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
  conclusion: '<i>AC</i> = <i>BD</i>, <i>AC</i> ⊥ <i>BD</i>, ∢<i>OAB</i> = ∢<i>OAD</i> = 45° și aria = <i>d</i>² : 2 (<i>d</i> = <i>AC</i>).',
  academic: [
    {
      title: 'Diagonalele și aria pătratului',
      teorema: 'Diagonalele pătratului sunt congruente, perpendiculare, bisectoare ale unghiurilor pătratului, iar aria lui este <i>d</i>² : 2 (<i>d</i> = lungimea diagonalei).',
      ipoteza: '<i>ABCD</i> pătrat; <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}; <i>d</i> = <i>AC</i>.',
      concluzie: '<i>AC</i> = <i>BD</i>; <i>AC</i> ⊥ <i>BD</i>; m(∢<i>OAB</i>) = m(∢<i>OAD</i>) = 45°; 𝒜(<i>ABCD</i>) = <i>d</i>² : 2.',
      pasi: [
        'Pătratul este dreptunghi, deci <i>AC</i> = <i>BD</i> și [<i>AC</i>], [<i>BD</i>] se înjumătățesc în <i>O</i> (lecția 1).',
        'În Δ<i>AOB</i> și Δ<i>AOD</i>: <i>AB</i> = <i>AD</i>, <i>OB</i> = <i>OD</i>, [<i>AO</i>] comună. Rezultă Δ<i>AOB</i> ≡ Δ<i>AOD</i> (L.L.L.).',
        'Deci ∢<i>AOB</i> ≡ ∢<i>AOD</i>. Cum <i>O</i> ∈ (<i>BD</i>), unghiurile sunt adiacente suplementare: m(∢<i>AOB</i>) + m(∢<i>AOD</i>) = 180°, deci fiecare are 90°: <i>AC</i> ⊥ <i>BD</i>.',
        'Tot din congruență, ∢<i>OAB</i> ≡ ∢<i>OAD</i>. [<i>AC</i>] se află în interiorul ∢<i>A</i>, deci m(∢<i>OAB</i>) + m(∢<i>OAD</i>) = m(∢<i>A</i>) = 90°. Rezultă m(∢<i>OAB</i>) = 45°. La fel pentru celelalte unghiuri.',
        '<i>OA</i> = <i>OB</i> = <i>d</i> : 2 (pasul 1), iar ∢<i>AOB</i> = 90°: 𝒜(<i>AOB</i>) = (<i>d</i> : 2) · (<i>d</i> : 2) : 2 = <i>d</i>² : 8. Cele patru triunghiuri <i>AOB</i>, <i>BOC</i>, <i>COD</i>, <i>DOA</i> sunt congruente (același raționament), deci 𝒜(<i>ABCD</i>) = 4 · <i>d</i>² : 8 = <i>d</i>² : 2. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt pătrat',
  build(variant) {
    const r = SIZES[variant % SIZES.length];
    const O = pt(200, 145);
    // pătratul așezat „pe colț”, ca diagonala AC să fie orizontală
    const A = pt(O.x - r, O.y);
    const B = pt(O.x, O.y + r);
    const C = pt(O.x + r, O.y);
    const D = pt(O.x, O.y - r);
    const P = new PolyScene({ A, B, C, D }, { shape: ['A', 'B', 'C', 'D'], label: 'diagonalele pătratului' });
    P.ticks('tAB', A, B, 1).ticks('tBC', B, C, 1).ticks('tCD', C, D, 1).ticks('tDA', D, A, 1);
    P.right('rA', A, B, D).right('rB', B, C, A).right('rC', C, D, B).right('rD', D, A, C);
    P.seg('AC', A, C, 'ink-line').seg('BD', B, D, 'ink-line');
    P.point('O', O, 'O', pt(O.x + 40, O.y + 40), 14);
    P.fill('t1', [A, O, B], 'fill-piece blue');
    P.fill('t2', [A, O, D], 'fill-piece');
    P.fill('mv', [A, O, B], 'fill-piece blue');
    P.right('rO', O, C, B);
    P.arc('a1', A, B, C, 38, 'arc em');
    P.arc('a2', A, C, D, 44, 'arc em');
    P.label('l45a', pt(A.x + 52, A.y + 22), '45°', 'lbl val small em');
    P.label('l45b', pt(A.x + 52, A.y - 14), '45°', 'lbl val small em');
    pivotAt(P.sc.get('mv'), O);
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Pătratul are toate laturile egale și toate unghiurile drepte. E și dreptunghi, și romb.',
          because: 'așa e definit; laturile egale îl fac romb, unghiurile drepte îl fac dreptunghi',
          focus: ['tAB', 'tBC', 'tCD', 'tDA', 'rA', 'rB', 'rC', 'rD'],
          apply: (s, a) => s.show(['tAB', 'tBC', 'tCD', 'tDA', 'rA', 'rB', 'rC', 'rD'], a),
        },
        {
          text: 'Fiind dreptunghi, diagonalele lui sunt <b>egale</b> și se înjumătățesc în <i>O</i>.',
          because: 'aceasta e proprietatea diagonalelor dreptunghiului (lecția 1)',
          focus: ['AC', 'BD', 'O-dot'],
          apply: (s, a) => s.show(['AC', 'BD', 'O-dot', 'O-lbl'], a),
        },
        {
          text: 'Δ<i>AOB</i> ≡ Δ<i>AOD</i> (cazul L.L.L.): <i>AB</i> = <i>AD</i>, <i>OB</i> = <i>OD</i>, <i>AO</i> comună. Oglindit față de <i>AC</i>, primul triunghi cade peste al doilea.',
          because: '<i>AB</i> = <i>AD</i> (laturi ale pătratului), <i>OB</i> = <i>OD</i> (diagonalele se înjumătățesc), <i>AO</i> comună; oglindirea e doar ilustrare',
          focus: ['t1', 't2'],
          apply: async (s, a) => {
            await s.show(['t1', 't2', 'mv'], a);
            await s.move('mv', [{ transform: 'scale(1, 1)' }, { transform: 'scale(1, -1)' }], a, 1200);
            s.hide(['mv']);
          },
        },
        {
          text: 'Deci ∢<i>AOB</i> = ∢<i>AOD</i>. Împreună fac 180°, așa că fiecare are 90°: diagonalele sunt <b>perpendiculare</b>.',
          because: '∢<i>AOB</i> și ∢<i>AOD</i> sunt adiacente: <i>B</i>, <i>O</i>, <i>D</i> sunt coliniare, cu <i>O</i> între <i>B</i> și <i>D</i>',
          focus: ['rO'],
          apply: (s, a) => s.show(['rO'], a),
        },
        {
          text: 'Tot din congruență, ∢<i>OAB</i> = ∢<i>OAD</i> = 90° : 2 = <b>45°</b>: diagonala e bisectoarea unghiului.',
          because: '∢<i>OAB</i> ≡ ∢<i>OAD</i> (unghiuri corespunzătoare), iar [<i>AC</i>] e în interiorul unghiului <i>A</i> (pătratul e convex), deci suma lor e 90°',
          focus: ['a1', 'a2', 'l45a', 'l45b'],
          apply: (s, a) => s.show(['a1', 'a2', 'l45a', 'l45b'], a),
        },
        {
          text: 'Pătratul e făcut din 4 triunghiuri ca <i>AOB</i>, deci aria = 4 · ((<i>d</i> : 2) · (<i>d</i> : 2) : 2) = <b><i>d</i>² : 2</b>.',
          because: '<i>OA</i> = <i>OB</i> = <i>d</i> : 2 (diagonale egale, înjumătățite), deci Δ<i>AOB</i> e dreptunghic în <i>O</i>, cu ambele catete <i>d</i> : 2; aria lui e (<i>d</i> : 2) · (<i>d</i> : 2) : 2, iar cele 4 triunghiuri sunt congruente (același raționament)',
          focus: ['t1', 't2'],
          apply: () => undefined,
        },
      ],
    };
  },
};

const sqSketch = (l: number, sides: SideLabel[], diag = false) =>
  sketchFig({
    pts: { A: pt(0, 0), B: pt(l, 0), C: pt(l, l), D: pt(0, l) },
    shape: ['A', 'B', 'C', 'D'],
    segs: diag ? [{ a: 'A', b: 'C', cls: 'em-line' }] : [],
    rights: [['A', 'B', 'D']],
    ticks: [
      ['A', 'B', 1],
      ['B', 'C', 1],
      ['C', 'D', 1],
      ['D', 'A', 1],
    ],
    // eticheta stă lângă liniuța de la mijlocul laturii, nu peste ea
    sides: sides.map((s) => ({ at: 0.3, ...s })),
    w: 260,
  });

const ex = {
  problem: '<p>Pătratul <i>ABCD</i> are latura de 6 cm. Află perimetrul, aria și diagonala lui.</p>',
  figure: () => sqSketch(6, [{ a: 'A', b: 'B', t: '6 cm' }, { a: 'A', b: 'C', t: '?', em: true, flip: true }], true),
  steps: [
    `${calc(`P = 4 · 6 = ${perimetruPatrat(6)} cm`)} ${calc(`aria = 6² = ${ariaPatrat(6)} cm²`)}`,
    `În Δ<i>ABC</i>, dreptunghic în <i>B</i>: ${calc('AC² = 6² + 6² = 72')}`,
    `${calc('AC = √72 = 6√2 cm ≈ 8,49 cm')} Verificare cu formula ariei din diagonală: ${calc(`72 : 2 = ${num(ariaPatratDinDiagonala(Math.sqrt(72)))} cm²`)}`,
  ],
  answer: 'Răspuns: <span class="mono">P = 24 cm, aria = 36 cm², AC = 6√2 cm</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'pat-aria',
    make(rng) {
      const l = rng.int(2, 20);
      return {
        type: 'numeric',
        prompt: `<p>Un pătrat are latura de ${l} cm. Cât e aria lui?</p>`,
        answer: ariaPatrat(l),
        unit: 'cm²',
        mistakes: distinct(ariaPatrat(l), [
          { value: 4 * l, msg: 'Acesta e perimetrul. Aria e latura înmulțită cu ea însăși.' },
          { value: 2 * l, msg: 'a² înseamnă a · a, nu 2 · a.' },
        ]),
        hints: ['Aria pătratului = latura · latura.', `${l} · ${l}.`],
        help: { words: `Aria pătratului = latura · latura. Aria măsoară suprafața.`, life: `O podea pătrată e acoperită cu plăci de 1 cm pe 1 cm: ${l} pe fiecare rând, în ${cuNumar(l, 'rânduri')}.`, steps: [`Latura are ${l} cm.`, `Aria = a · a.`, `${l} · ${l} = ${l * l}.`, `Aria este ${l * l} cm².`] },
        explain: `<p>${calc(`${l}² = ${l * l} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'pat-aria-p',
    make(rng) {
      const l = rng.int(2, 15);
      const P = 4 * l;
      return {
        type: 'numeric',
        prompt: `<p>Un pătrat are perimetrul de ${P} cm. Cât e aria lui?</p>`,
        answer: l * l,
        unit: 'cm²',
        mistakes: distinct(l * l, [
          { value: P * P, msg: 'Întâi afli latura (perimetrul : 4), apoi o ridici la pătrat.' },
          { value: (P / 2) ** 2, msg: 'Pătratul are 4 laturi, deci latura = perimetrul : 4.' },
          { value: l, msg: `${l} cm e latura. Aria e latura la pătrat.` },
        ]),
        hints: ['Din perimetru afli latura.', `a = ${P} : 4 = ${l} cm.`, `aria = ${l}².`],
        help: { words: `Întâi afli latura din perimetru. Apoi calculezi aria.`, life: `Știi lungimea gardului din jurul unei grădini pătrate. Din ea afli latura, apoi suprafața.`, steps: [`Perimetrul = 4 · a, deci a = ${P} : 4 = ${l} cm.`, `Aria = a · a.`, `${l} · ${l} = ${l * l}.`, `Aria este ${l * l} cm².`] },
        explain: `<p>${calc(`a = ${P} : 4 = ${l} cm`)}${calc(`aria = ${l}² = ${l * l} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'pat-aria-d',
    make(rng) {
      const d = 2 * rng.int(2, 10);
      return {
        type: 'numeric',
        prompt: `<p>Diagonala unui pătrat are ${d} cm. Cât e aria pătratului?</p>`,
        answer: ariaPatratDinDiagonala(d),
        unit: 'cm²',
        mistakes: [
          { value: d * d, msg: 'Ai luat diagonala drept latură și ai ridicat-o la pătrat.' },
          { value: (d * d) / 4, msg: 'Ai luat jumătatea diagonalei drept latură. Ea e doar o catetă a triunghiului dreptunghic.' },
        ],
        hints: ['Diagonalele pătratului sunt egale și perpendiculare.', 'Pătratul e făcut din 4 triunghiuri dreptunghice cu catetele d : 2.', `aria = ${d}² : 2.`],
        help: { words: `Diagonalele pătratului sunt egale. Aria = produsul diagonalelor : 2, adică d · d : 2.`, life: `Un zmeu pătrat are două bețe prinse în cruce: ele sunt diagonalele.`, steps: [`Diagonala are ${d} cm.`, `Aria = d · d : 2.`, `${d} · ${d} : 2 = ${d * d} : 2.`, `Aria este ${(d * d) / 2} cm².`] },
        explain: `<p>${calc(`aria = ${d}² : 2 = ${d * d} : 2 = ${(d * d) / 2} cm²`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'pat-q-aria',
    make(rng) {
      const l = rng.int(2, 15);
      return {
        type: 'numeric',
        prompt: `<p>Pătratul <i>ABCD</i> are <i>AB</i> = ${l} cm. Cât e aria?</p>`,
        figure: () => sqSketch(l, [{ a: 'A', b: 'B', t: `${l} cm` }]),
        answer: l * l,
        unit: 'cm²',
        mistakes: distinct(l * l, [{ value: 4 * l, msg: 'Ai calculat perimetrul, nu aria.' }, { value: 2 * l, msg: 'Ai înmulțit latura cu 2, nu cu ea însăși.' }]),
        explain: `<p>${calc(`${l}² = ${l * l} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'pat-q-latura',
    make(rng) {
      const l = rng.int(2, 15);
      return {
        type: 'numeric',
        prompt: `<p>Un pătrat are aria de ${l * l} cm². Cât are latura?</p>`,
        answer: l,
        unit: 'cm',
        mistakes: distinct(l, [
          { value: (l * l) / 4, msg: 'Latura nu e aria împărțită la 4. Cauți numărul care, înmulțit cu el însuși, dă aria.' },
          { value: (l * l) / 2, msg: 'Cauți un număr care, înmulțit cu el însuși, dă aria.' },
        ]),
        explain: `<p>${calc(`${l} · ${l} = ${l * l}`)}, deci latura are ${l} cm.</p>`,
      };
    },
  },
  {
    id: 'pat-q-unghi',
    make: () => ({
      type: 'numeric',
      prompt: '<p>În pătratul <i>ABCD</i>, cât are unghiul dintre latura <i>AB</i> și diagonala <i>AC</i>?</p>',
      answer: 45,
      unit: '°',
      mistakes: [
        { value: 90, msg: 'Unghiul A întreg are 90°. Diagonala îl împarte în două.' },
        { value: 30, msg: 'Diagonala e bisectoare: împarte 90° în două părți egale.' },
        { value: 60, msg: 'Diagonala e bisectoare: împarte 90° în două părți egale.' },
      ],
      explain: '<p>Diagonala pătratului e bisectoare: 90° : 2 = 45°.</p>',
    }),
  },
  {
    id: 'pat-q-diag',
    make: () => ({
      type: 'choice',
      prompt: '<p>Ce unghi fac între ele diagonalele unui pătrat?</p>',
      options: [
        { text: '90°', correct: true },
        { text: '45°', why: '45° e unghiul dintre o diagonală și o latură.' },
        { text: '60°', why: 'Diagonalele pătratului sunt perpendiculare.' },
        { text: 'depinde de latură', why: 'La orice pătrat, oricât de mare, diagonalele sunt perpendiculare.' },
      ],
      explain: 'Diagonalele pătratului sunt egale, se înjumătățesc și sunt perpendiculare.',
    }),
  },
];

export const patratLesson: LessonDef = {
  id: 'patratul',
  title: 'Pătratul',
  short: 'diagonale perpendiculare, aria a² = d² : 2',
  kind: 'full',
  scope: 'doar la pătrat',
  statement: `
    <p>Un <b>pătrat</b> e un dreptunghi cu toate laturile egale.</p>
    <p>Diagonalele pătratului sunt <b>egale</b>, se <b>înjumătățesc</b>, sunt <b>perpendiculare</b> și sunt <b>bisectoare</b>: fac cu laturile unghiuri de 45°.</p>
    <p>Aria e <b>a²</b>. Din diagonală: <b>aria = d² : 2</b>, iar <b>d² = 2 · a²</b>, adică d = a√2.</p>`,
  formula: 'A = a² = d² : 2<br>P = 4 · a',
  margin: {
    statement: 'Pătratul are toate proprietățile dreptunghiului și ale rombului.',
    explore: 'Oricât de mare ar fi pătratul, diagonala e de aproximativ 1,41 ori latura.',
    pitfalls: 'Diagonala nu e latura: e mai lungă.',
  },
  explore: {
    title: 'Încearcă pe orice pătrat',
    intro: 'Trage de colțul <i>B</i> spre stânga sau spre dreapta.',
    mount(host) {
      const O = (p: Record<string, { x: number; y: number }>) => mid(p.A, p.C);
      const fig = dragFig({
        start: squareFrom(160),
        movable: ['B'],
        drag: (_p, _n, to) => squareFrom(snap(to.x, SQUARE) - SQ_A.x),
        shape: ['A', 'B', 'C', 'D'],
        overlays: [
          ticksOv('A', 'B'),
          ticksOv('B', 'C'),
          ticksOv('C', 'D'),
          ticksOv('D', 'A'),
          segOv((p) => [p.A, p.C], 'em-line'),
          segOv((p) => [p.B, p.D], 'ink-line'),
          dotOv(O, 'O', pt(16, 4)),
          pathOv((p) => rightAnglePath(O(p), p.C, p.B, 8)),
          pathOv((p) => arcPath(p.A, p.B, p.C, 26), 'arc em'),
          rightOv('A', 'B', 'D'),
        ],
        readout: (p) => {
          const l = lenCm(p.A, p.B);
          const d = lenCm(p.A, p.C);
          return [
            { label: 'latura', value: `${approx(l)} cm` },
            { label: 'aria', value: `${num(l * l, 4)} cm²` },
            { label: 'diagonala', value: cmText(d), em: true },
            { label: 'd² = 2 · a²', value: `${num(d * d, 4)} = 2 · ${num(l * l, 4)}` },
          ];
        },
        check: () => 'Unghiul roșu are mereu 45°, iar diagonalele se taie în unghi drept.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Diagonalele și aria pătratului',
      ipoteza: 'pătratul <i>ABCD</i>, <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
      concluzie: '<i>AC</i> = <i>BD</i>, <i>AC</i> ⊥ <i>BD</i>, ∢<i>OAB</i> = 45°, aria = <i>d</i>² : 2.',
      pasi: [
        'Pătratul e dreptunghi: <i>AC</i> = <i>BD</i> și se înjumătățesc în <i>O</i>.',
        'Δ<i>AOB</i> ≡ Δ<i>AOD</i> (L.L.L.): <i>AB</i> = <i>AD</i>, <i>OB</i> = <i>OD</i>, <i>AO</i> comună.',
        '∢<i>AOB</i> = ∢<i>AOD</i> și ∢<i>AOB</i> + ∢<i>AOD</i> = 180°, deci fiecare e 90°: <i>AC</i> ⊥ <i>BD</i>.',
        '∢<i>OAB</i> = ∢<i>OAD</i> și ∢<i>OAB</i> + ∢<i>OAD</i> = 90°, deci ∢<i>OAB</i> = 45°.',
        '<i>OA</i> = <i>OB</i> = <i>d</i> : 2, Δ<i>AOB</i> dreptunghic. 𝒜(<i>ABCD</i>) = 4 · (<i>d</i> : 2) · (<i>d</i> : 2) : 2 = <i>d</i>² : 2.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'Latura pătratului este 6 cm, deci aria = 4 · 6 = 24 cm².',
      why: '4 · 6 este perimetrul. Aria este latura înmulțită cu ea însăși.',
      right: 'Aria = 6 · 6 = 36 cm².',
    },
    {
      wrong: 'Diagonala pătratului este 8 cm, deci aria = 8² = 64 cm².',
      why: 'Pătratul construit pe diagonală are aria de două ori mai mare decât pătratul inițial.',
      right: 'Aria = 8² : 2 = 32 cm².',
    },
    {
      wrong: 'Latura este 5 cm, deci diagonala = 2 · 5 = 10 cm.',
      why: 'Diagonala este mai scurtă decât două laturi puse cap la cap.',
      right: 'd² = 5² + 5² = 50, deci d = 5√2 ≈ 7,07 cm.',
    },
  ],
  exercises,
  quiz,
};
