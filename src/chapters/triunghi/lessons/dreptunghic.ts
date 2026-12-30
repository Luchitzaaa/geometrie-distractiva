import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, dotOv, rightOv, pathOv, BOUNDS } from '../../../core/dragfig';
import { ticksPath } from '../../../core/svg';
import { PolyScene, pivotAt, rot } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, mid, snap, clamp } from '../../../core/geometry';
import { SQUARE, num } from '../../../core/format';
import { calc, lenCm, cmText } from '../../common';
import { medianaIpotenuza, cateta30 } from '../formulas';
import { figDr30, figDrAscutit, figDrMediana, figDrMedianaIsoscel, figDrQ30 } from '../figs';

const SHAPES: [number, number][] = [
  [330, 65],
  [360, 95],
  [280, 45],
  [340, 120],
];

const proof: ProofDef = {
  intro: 'Prelungim mediana și folosim de două ori congruența triunghiurilor.',
  hypothesis: 'Δ<i>ABC</i> cu ∢<i>A</i> = 90°; <i>M</i> este mijlocul ipotenuzei <i>BC</i>.',
  conclusion: '<i>AM</i> = <i>BC</i> : 2.',
  academic: [
    {
      title: 'Mediana din unghiul drept',
      teorema: 'Într-un triunghi dreptunghic, mediana corespunzătoare ipotenuzei este jumătate din ipotenuză.',
      ipoteza: 'Δ<i>ABC</i>, m(∢<i>A</i>) = 90°; <i>M</i> mijlocul lui [<i>BC</i>].',
      concluzie: '<i>AM</i> = ½ · <i>BC</i>.',
      pasi: [
        'Fie <i>D</i> pe semidreapta [<i>AM</i>, cu <i>M</i> între <i>A</i> și <i>D</i> și <i>MD</i> = <i>AM</i>.',
        'În Δ<i>AMB</i> și Δ<i>DMC</i>: <i>AM</i> = <i>DM</i> (construcție), <i>BM</i> = <i>CM</i> (<i>M</i> mijlocul lui [<i>BC</i>]), ∢<i>AMB</i> ≡ ∢<i>DMC</i> (opuse la vârf). Rezultă Δ<i>AMB</i> ≡ Δ<i>DMC</i> (L.U.L.).',
        'Deci <i>DC</i> = <i>AB</i> și ∢<i>MDC</i> ≡ ∢<i>MAB</i>. <i>B</i> și <i>C</i> sunt de părți diferite ale dreptei <i>AD</i> (<i>M</i> ∈ <i>AD</i>, între <i>B</i> și <i>C</i>), deci aceste unghiuri sunt alterne interne pentru dreptele <i>AB</i> și <i>DC</i> cu secanta <i>AD</i>. Rezultă <i>AB</i> ∥ <i>DC</i>.',
        '<i>AB</i> ⊥ <i>AC</i> și <i>AB</i> ∥ <i>DC</i>, deci <i>DC</i> ⊥ <i>AC</i>: m(∢<i>ACD</i>) = 90°.',
        'În Δ<i>BAC</i> și Δ<i>DCA</i>: <i>AB</i> = <i>DC</i>, [<i>AC</i>] comună, m(∢<i>BAC</i>) = m(∢<i>DCA</i>) = 90°. Rezultă Δ<i>BAC</i> ≡ Δ<i>DCA</i> (L.U.L.), deci <i>BC</i> = <i>DA</i>.',
        '<i>AD</i> = <i>AM</i> + <i>MD</i> = 2 · <i>AM</i>, deci <i>AM</i> = ½ · <i>BC</i>. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt triunghi dreptunghic',
  build(variant) {
    const [bx, cy] = SHAPES[variant % SHAPES.length];
    const A = pt(70, 235);
    const B = pt(bx, 235);
    const C = pt(70, cy);
    const M = mid(B, C);
    const D = pt(2 * M.x - A.x, 2 * M.y - A.y);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'mediana dusă pe ipotenuză' });
    P.right('rA', A, B, C);
    P.point('M', M, 'M', A, 16);
    P.seg('AM', A, M, 'em-line');
    P.ticks('tBM', B, M, 1).ticks('tMC', M, C, 1);
    P.seg('MD', M, D, 'aux dashed', 'aux');
    P.point('D', D, 'D', M, 16);
    P.ticks('tAM', A, M, 2).ticks('tMD', M, D, 2);
    P.fill('f1', [A, M, B], 'fill-piece blue');
    P.fill('mv', [A, M, B], 'fill-piece blue');
    P.fill('f2', [D, M, C], 'fill-piece blue');
    P.seg('DC', D, C, 'ink-line');
    P.right('rC', C, A, D);
    P.seg('AD', A, D, 'em-line');
    pivotAt(P.sc.get('mv'), M);
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Triunghiul <i>ABC</i> are ∢<i>A</i> = 90°. <i>M</i> e mijlocul ipotenuzei <i>BC</i>, iar <i>AM</i> e mediana. Vrem să arătăm că <i>AM</i> = <i>BC</i> : 2.',
          because: "ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm",
          focus: ['AM'],
          apply: (s, a) => s.show(['rA', 'M-dot', 'M-lbl', 'AM', 'tBM', 'tMC'], a),
        },
        {
          text: 'Prelungim mediana dincolo de <i>M</i> cu un segment <i>MD</i> = <i>AM</i>.',
          because: "e o construcție ajutătoare: ne dă un triunghi congruent cu ΔAMB",
          focus: ['MD'],
          apply: (s, a) => s.show(['MD', 'D-dot', 'D-lbl', 'tAM', 'tMD'], a),
        },
        {
          text: 'Δ<i>AMB</i> ≡ Δ<i>DMC</i> (cazul LUL): <i>AM</i> = <i>MD</i>, <i>BM</i> = <i>MC</i>, iar ∢<i>AMB</i> = ∢<i>DMC</i> (unghiuri opuse la vârf). Rotit cu 180° în jurul lui <i>M</i>, primul triunghi cade peste al doilea.',
          because: "două laturi egale și unghiul dintre ele egal înseamnă triunghiuri congruente (cazul LUL); unghiurile opuse la vârf sunt egale",
          focus: ['f1','f2'],
          apply: async (s, a) => {
            await s.show(['f1', 'mv'], a);
            await s.move('mv', rot(180), a, 1200);
            s.hide(['mv']);
            await s.show(['f2'], false);
          },
        },
        {
          text: 'Din congruență, <i>DC</i> = <i>AB</i> și ∢<i>MDC</i> = ∢<i>MAB</i>. Acestea sunt alterne interne, deci <i>DC</i> ∥ <i>AB</i>. Cum <i>AB</i> ⊥ <i>AC</i>, avem și <i>DC</i> ⊥ <i>AC</i>: ∢<i>ACD</i> = 90°.',
          because: "unghiurile alterne interne egale dau drepte paralele; o dreaptă perpendiculară pe una din două paralele e perpendiculară și pe cealaltă",
          focus: ['DC','rC'],
          apply: (s, a) => {
            s.hide(['f1', 'f2']);
            return s.show(['DC', 'rC'], a);
          },
        },
        {
          text: 'Δ<i>BAC</i> ≡ Δ<i>DCA</i> (cazul LUL: <i>AB</i> = <i>DC</i>, ∢<i>BAC</i> = ∢<i>DCA</i> = 90°, <i>AC</i> comună). Deci <i>BC</i> = <i>AD</i>. Dar <i>AD</i> = 2 · <i>AM</i>, așa că <b><i>AM</i> = <i>BC</i> : 2</b>.',
          because: "două laturi egale și unghiul dintre ele egal înseamnă triunghiuri congruente (cazul LUL); aici unghiul dintre laturi e de 90° în ambele triunghiuri",
          focus: ['AD','AM'],
          apply: (s, a) => s.show(['AD'], a),
        },
      ],
    };
  },
};

const ex = (() => {
  const BC = 12;
  const AB = cateta30(BC);
  const AC = Math.sqrt(BC * BC - AB * AB);
  return {
    problem: `<p>În triunghiul <i>ABC</i>, ∢<i>A</i> = 90°, ∢<i>C</i> = 30° și <i>BC</i> = ${BC} cm. <i>M</i> e mijlocul lui <i>BC</i>. Află <i>AM</i>, <i>AB</i> și ∢<i>B</i>.</p>`,
    figure: () =>
      sketchFig({
        pts: { A: pt(0, 0), B: pt(AB, 0), C: pt(0, AC), M: pt(AB / 2, AC / 2) },
        shape: ['A', 'B', 'C'],
        segs: [{ a: 'A', b: 'M', cls: 'aux dashed' }],
        rights: [['A', 'B', 'C']],
        angles: [{ v: 'C', a: 'A', b: 'B', t: '30°' }],
        dots: ['M'],
        sides: [{ a: 'B', b: 'C', t: `${BC} cm`, at: 0.25 }, { a: 'A', b: 'B', t: '?', em: true }],
      }),
    steps: [
      `<i>AM</i> e mediana dusă pe ipotenuză: ${calc(`AM = BC : 2 = ${BC} : 2 = ${medianaIpotenuza(BC)} cm`)}`,
      `<i>AB</i> e cateta opusă unghiului de 30° (∢<i>C</i>), deci e jumătate din ipotenuză: ${calc(`AB = ${BC} : 2 = ${AB} cm`)}`,
      `Unghiurile ascuțite au împreună 90°: ${calc('∢B = 90° − 30° = 60°')}`,
    ],
    answer: `Răspuns: <span class="mono">AM = ${medianaIpotenuza(BC)} cm, AB = ${AB} cm, ∢B = 60°</span>.`,
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'tr-dr-ascutit',
    make(rng) {
      const x = rng.int(15, 75);
      return {
        type: 'numeric',
        prompt: `<p>Triunghiul <i>ABC</i> are ∢<i>A</i> = 90° și ∢<i>B</i> = ${x}°. Cât are ∢<i>C</i>?</p>`,
        figure: () => figDrAscutit(x),
        answer: 90 - x,
        unit: '°',
        mistakes: [
          { value: 180 - x, msg: 'Ai uitat unghiul drept. Din 180° se scad și 90°, și ' + x + '°.' },
          { value: x, msg: 'Unghiurile ascuțite sunt egale doar dacă triunghiul e și isoscel (45° și 45°).' },
        ],
        hints: ['Suma unghiurilor e 180°, iar unul dintre ele are 90°.', 'Cele două unghiuri ascuțite au împreună 90°.', `∢C = 90° − ${x}°.`],
        help: { words: `Triunghiul are un unghi drept, de 90°. Celelalte două sunt ascuțite.`, life: `Colțul unei cărți are 90°. Restul până la 180° se împarte între celelalte două.`, steps: [`Suma unghiurilor e 180°. Scazi 90°: rămân 90°.`, `Cele două unghiuri ascuțite fac 90°.`, `∢C = 90° − ${x}°.`, `∢C = ${90 - x}°.`] },
        explain: `<p>${calc(`∢C = 180° − 90° − ${x}° = ${90 - x}°`)}</p>`,
      };
    },
  },
  {
    id: 'tr-dr-mediana',
    make(rng) {
      const BC = rng.int(6, 30);
      const fromHyp = rng.next() < 0.5;
      const AM = medianaIpotenuza(BC);
      return {
        type: 'numeric',
        prompt: fromHyp
          ? `<p>Δ<i>ABC</i> are ∢<i>A</i> = 90° și ipotenuza <i>BC</i> = ${BC} cm. Cât are mediana <i>AM</i>?</p>`
          : `<p>Δ<i>ABC</i> are ∢<i>A</i> = 90°, iar mediana <i>AM</i> are ${num(AM)} cm. Cât are ipotenuza <i>BC</i>?</p>`,
        figure: () => figDrMediana(fromHyp ? `${BC} cm` : '?', fromHyp ? '?' : `${num(AM)} cm`, fromHyp),
        answer: fromHyp ? AM : BC,
        unit: 'cm',
        mistakes: fromHyp
          ? [
              { value: BC, msg: 'Mediana nu e cât ipotenuza, ci jumătate din ea.' },
              { value: 2 * BC, msg: 'Invers: mediana e jumătate din ipotenuză, nu dublul ei.' },
            ]
          : [
              { value: AM, msg: 'Mediana e jumătate din ipotenuză, deci ipotenuza e dublul medianei.' },
              { value: AM / 2, msg: 'Ai împărțit. Ipotenuza e mai lungă decât mediana: e dublul ei.' },
            ],
        hints: ['M e mijlocul ipotenuzei.', 'În triunghiul dreptunghic, mediana dusă din unghiul drept e jumătate din ipotenuză.', fromHyp ? `AM = ${BC} : 2.` : `BC = 2 · ${num(AM)}.`],
        help: { words: `Mediana din unghiul drept merge la mijlocul ipotenuzei. Ea e cât jumătate din ipotenuză.`, life: `O scară sprijinită de perete. Mijlocul scării e la aceeași distanță de ambele capete. Aceeași distanță o are și față de colțul dintre perete și podea.`, steps: [`M e mijlocul ipotenuzei BC.`, `${fromHyp ? `AM = BC : 2.` : `AM = BC : 2, deci BC = 2 · AM.`}`, `${fromHyp ? `AM = ${BC} : 2.` : `BC = 2 · ${num(AM)}.`}`, `${fromHyp ? `AM = ${num(AM)} cm.` : `BC = ${BC} cm.`}`] },
        explain: fromHyp ? `<p>${calc(`AM = ${BC} : 2 = ${num(AM)} cm`)}</p>` : `<p>${calc(`BC = 2 · ${num(AM)} = ${BC} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tr-dr-30',
    make(rng) {
      const BC = 2 * rng.int(3, 15);
      const AB = cateta30(BC);
      const ask = rng.next() < 0.5 ? 'AB' : 'BC';
      return {
        type: 'numeric',
        prompt:
          ask === 'AB'
            ? `<p>Δ<i>ABC</i> are ∢<i>A</i> = 90°, ∢<i>B</i> = 60° și <i>BC</i> = ${BC} cm. Cât are <i>AB</i>?</p>`
            : `<p>Δ<i>ABC</i> are ∢<i>A</i> = 90°, ∢<i>B</i> = 60° și <i>AB</i> = ${AB} cm. Cât are <i>BC</i>?</p>`,
        figure: () => figDr30(ask === 'AB' ? '?' : `${AB} cm`, ask === 'AB' ? `${BC} cm` : '?', ask),
        answer: ask === 'AB' ? AB : BC,
        unit: 'cm',
        mistakes:
          ask === 'AB'
            ? [
                { value: BC, msg: 'AB e o catetă, deci e mai scurtă decât ipotenuza BC.' },
                { value: 2 * BC, msg: 'Cateta opusă unghiului de 30° e jumătate din ipotenuză, nu dublul ei.' },
              ]
            : [
                { value: AB / 2, msg: 'Ipotenuza e cea mai lungă latură: e dublul catetei AB.' },
                { value: AB, msg: 'AB e jumătate din BC, nu egală cu ea.' },
              ],
        hints: ['Cât are ∢C? Unghiurile ascuțite au împreună 90°.', '∢C = 30°. Cateta opusă lui ∢C este AB.', 'Cateta opusă unghiului de 30° e jumătate din ipotenuză.'],
        help: { words: `Într-un triunghi dreptunghic, cateta opusă unghiului de 30° e jumătate din ipotenuză. Mai întâi afli ∢C.`, life: `O scară sprijinită de un perete face 30° cu pământul. Vârful ei ajunge la o înălțime egală cu jumătate din lungimea scării.`, steps: [`∢C = 90° − 60° = 30°. AB e opusă lui ∢C.`, `AB = BC : 2.`, `${ask === 'AB' ? `AB = ${BC} : 2.` : `BC = 2 · ${AB}.`}`, `${ask === 'AB' ? `AB = ${AB} cm.` : `BC = ${BC} cm.`}`] },
        explain: `<p>∢<i>C</i> = 90° − 60° = 30°, iar <i>AB</i> e opusă lui ∢<i>C</i>, deci ${calc(`AB = BC : 2`)} ${ask === 'AB' ? calc(`AB = ${BC} : 2 = ${AB} cm`) : calc(`BC = 2 · ${AB} = ${BC} cm`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'tr-dr-q-ascutit',
    make(rng) {
      const x = rng.int(20, 70);
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi dreptunghic are un unghi ascuțit de ${x}°. Cât are celălalt unghi ascuțit?</p>`,
        figure: () => figDrAscutit(x),
        answer: 90 - x,
        unit: '°',
        mistakes: [{ value: 180 - x, msg: 'Nu uita unghiul drept: cele două unghiuri ascuțite au împreună doar 90°.' }],
        idea: ['Cele două unghiuri ascuțite fac împreună 90°.', 'Din 180° scazi unghiul drept. Restul e suma celor două unghiuri ascuțite.'],
        explain: `<p>${calc(`90° − ${x}° = ${90 - x}°`)}</p>`,
      };
    },
  },
  {
    id: 'tr-dr-q-mediana',
    make(rng) {
      const BC = 2 * rng.int(3, 14);
      return {
        type: 'numeric',
        prompt: `<p>Δ<i>ABC</i>, ∢<i>A</i> = 90°, <i>BC</i> = ${BC} cm, <i>M</i> mijlocul lui <i>BC</i>. Cât are <i>AM</i>?</p>`,
        figure: () => figDrMediana(`${BC} cm`, '?', true),
        answer: BC / 2,
        unit: 'cm',
        mistakes: [{ value: BC, msg: 'AM e jumătate din ipotenuză.' }],
        idea: ['Mediana din unghiul drept e jumătate din ipotenuză.', 'Mijlocul ipotenuzei e la fel de departe de toate cele trei vârfuri.'],
        explain: `<p>${calc(`AM = ${BC} : 2 = ${BC / 2} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tr-dr-q-30',
    make: () => ({
      type: 'choice',
      prompt: '<p>Δ<i>ABC</i> are ∢<i>A</i> = 90° și ∢<i>B</i> = 30°. Care latură e jumătate din ipotenuză?</p>',
      figure: () => figDrQ30(),
      options: [
        { text: 'AC', correct: true },
        { text: 'AB', why: 'AB e opusă lui ∢C, care are 60°. Jumătate din ipotenuză e cateta opusă unghiului de 30°.' },
        { text: 'BC', why: 'BC e chiar ipotenuza (e opusă unghiului drept).' },
        { text: 'niciuna', why: 'Cateta opusă unghiului de 30° e mereu jumătate din ipotenuză.' },
      ],
      idea: ['Cateta din fața unghiului de 30° e jumătate din ipotenuză.', 'Lipește două astfel de triunghiuri pe cateta mare, în oglindă. Iese un triunghi echilateral, cu latura cât ipotenuza.'],
      explain: 'În fața unghiului de 30° (∢B) stă latura AC. Ea e jumătate din ipotenuza BC.',
    }),
  },
  {
    id: 'tr-dr-q-isoscel',
    make(rng) {
      const x = rng.int(20, 70);
      return {
        type: 'numeric',
        prompt: `<p>Δ<i>ABC</i> are ∢<i>A</i> = 90° și ∢<i>B</i> = ${x}°. <i>M</i> e mijlocul ipotenuzei. Cât are ∢<i>MAB</i>?</p>`,
        figure: () => figDrMedianaIsoscel(x),
        answer: x,
        unit: '°',
        mistakes: [
          { value: 90 - x, msg: `Acesta e ∢MAC. Uită-te la triunghiul MAB: MA = MB, deci e isoscel.` },
          { value: 180 - 2 * x, msg: 'Acesta e ∢AMB, unghiul din vârful M.' },
        ],
        idea: ['Mediana din unghiul drept e jumătate din ipotenuză, deci AM = MB.', 'AM și MB sunt egale, deci unghiurile din fața lor sunt egale.'],
        explain: `<p><i>MA</i> = <i>MB</i> (amândouă sunt jumătate din <i>BC</i>), deci Δ<i>MAB</i> e isoscel și ∢<i>MAB</i> = ∢<i>B</i> = ${x}°.</p>`,
      };
    },
  },
];

export const dreptunghicLesson: LessonDef = {
  id: 'triunghiul-dreptunghic',
  title: 'Triunghiul dreptunghic',
  short: 'mediana pe ipotenuză, cateta opusă lui 30°',
  kind: 'full',
  scope: 'doar la triunghiul dreptunghic',
  statement: `
    <p>Un triunghi e <b>dreptunghic</b> dacă are un unghi de 90°. Laturile unghiului drept sunt <b>catetele</b>, iar latura opusă lui e <b>ipotenuza</b>, cea mai lungă latură.</p>
    <p>Cele două unghiuri ascuțite au împreună <b>90°</b>.</p>
    <p><b>Mediana</b> dusă din vârful unghiului drept e <b>jumătate din ipotenuză</b>.</p>
    <p>Dacă un unghi ascuțit are 30°, <b>cateta opusă lui e jumătate din ipotenuză</b>.</p>`,
  formula: 'AM = BC : 2',
  margin: {
    statement: 'Deci M e la aceeași distanță de A, B și C.',
    explore: 'Oricât ai trage, AM rămâne exact jumătate din BC.',
    pitfalls: 'Cateta opusă lui 30°, nu cea alăturată.',
  },
  explore: {
    title: 'Încearcă pe orice triunghi dreptunghic',
    intro: 'Unghiul drept e în <i>A</i>. Trage de <i>B</i> sau de <i>C</i> și compară mediana roșie cu ipotenuza.',
    mount(host) {
      const fig = dragFig({
        start: { A: pt(80, 230), B: pt(340, 230), C: pt(80, 70) },
        movable: ['B', 'C'],
        drag(p, name, to) {
          if (name === 'B') return { ...p, B: pt(clamp(snap(to.x, SQUARE), 160, BOUNDS.maxX), 230) };
          return { ...p, C: pt(80, clamp(snap(to.y, SQUARE), BOUNDS.minY, 170)) };
        },
        shape: ['A', 'B', 'C'],
        overlays: [
          rightOv('A', 'B', 'C'),
          segOv((p) => [p.A, mid(p.B, p.C)], 'em-line'),
          dotOv((p) => mid(p.B, p.C), 'M', pt(10, -10)),
          pathOv((p) => ticksPath(p.B, mid(p.B, p.C), 1) + ' ' + ticksPath(mid(p.B, p.C), p.C, 1)),
        ],
        readout: (p) => [
          { label: 'ipotenuza BC', value: cmText(lenCm(p.B, p.C)) },
          { label: 'mediana AM', value: cmText(lenCm(p.A, mid(p.B, p.C))), em: true },
          { label: 'BC : 2', value: cmText(lenCm(p.B, p.C) / 2) },
        ],
        check: () => 'Mediana <i>AM</i> e mereu jumătate din ipotenuză. Valorile cu ≈ sunt rotunjite.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Cateta opusă unghiului de 30°',
      ipoteza: 'Δ<i>ABC</i>, ∢<i>A</i> = 90°, ∢<i>C</i> = 30°',
      concluzie: '<i>AB</i> = <i>BC</i> : 2',
      pasi: [
        'Fie <i>M</i> mijlocul ipotenuzei <i>BC</i>. Mediana pe ipotenuză: <i>AM</i> = <i>BM</i> = <i>MC</i> = <i>BC</i> : 2.',
        '∢<i>B</i> = 90° − 30° = 60°.',
        'Δ<i>ABM</i> are <i>MA</i> = <i>MB</i>, deci e isoscel, cu un unghi de 60°. Un triunghi isoscel cu un unghi de 60° e echilateral.',
        'Așadar <i>AB</i> = <i>BM</i> = <i>BC</i> : 2.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: '∢A = 90° și ∢B = 35°, deci ∢C = 180° − 35° = 145°.',
      why: 'Unghiul drept ia și el 90° din cele 180°.',
      right: '∢C = 90° − 35° = 55°.',
    },
    {
      wrong: '∢A = 90°, ∢C = 30° și BC = 10 cm, deci AC = 5 cm.',
      why: 'Jumătate din ipotenuză e cateta din fața unghiului de 30°. AC e lângă unghiul din C, nu în fața lui.',
      right: 'AB = 10 : 2 = 5 cm.',
    },
    {
      wrong: 'BN e mediană pe cateta AC = 8 cm, deci BN = 4 cm.',
      why: 'Proprietatea e doar a medianei din unghiul drept, dusă pe ipotenuză.',
      right: 'Dacă BC = 10 cm, mediana AM = 10 : 2 = 5 cm.',
    },
  ],
  exercises,
  quiz,
};
