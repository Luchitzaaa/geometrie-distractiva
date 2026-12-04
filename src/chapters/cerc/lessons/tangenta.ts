import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, pathOv, textOv } from '../../../core/dragfig';
import { PolyScene, pivotAt } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, add, scale, sub, unit, perp } from '../../../core/geometry';
import { rightAnglePath } from '../../../core/svg';
import { calc, scaledTriple } from '../../common';
import { CO, at, dragOnCircle, circFig } from '../kit';

const DISTS = [200, 240, 170, 220];

/** Punctele de tangență din P la cercul (O, r), cu P pe orizontala lui O, la dreapta. */
export function tangentPoints(o: { x: number; y: number }, r: number, d: number) {
  const th = Math.acos(r / d);
  return { A: pt(o.x + r * Math.cos(th), o.y - r * Math.sin(th)), B: pt(o.x + r * Math.cos(th), o.y + r * Math.sin(th)) };
}

const proof: ProofDef = {
  intro: 'Folosim proprietatea că tangenta e perpendiculară pe raza dusă în punctul de contact, apoi o congruență de triunghiuri dreptunghice.',
  hypothesis: '{pt:P} e în afara cercului cu centrul {pt:O}; {seg:PA} și {seg:PB} sunt tangente, cu {pt:A}, {pt:B} pe cerc.',
  conclusion: '{seg:PA} = {seg:PB}, iar {seg:PO} e bisectoarea unghiului {ang:APB}.',
  academic: [
    {
      title: 'Tangentele duse dintr-un punct exterior',
      teorema: 'Segmentele tangente duse dintr-un punct exterior la un cerc sunt congruente. Semidreapta spre centru e bisectoarea unghiului lor.',
      ipoteza: '𝒞({pt:O}, r); {pt:P} exterior cercului; {seg:PA} și {seg:PB} tangente, {pt:A}, {pt:B} ∈ 𝒞 (puncte de contact).',
      concluzie: '{seg:PA} = {seg:PB} și {ang:APO} ≡ {ang:BPO}.',
      pasi: [
        'Tangenta este perpendiculară pe raza dusă în punctul de contact: {seg:OA} ⊥ {seg:PA} și {seg:OB} ⊥ {seg:PB}.',
        '{tri:OAP} și {tri:OBP} sunt dreptunghice: unul în {pt:A}, celălalt în {pt:B}. Au [{seg:OP}] ipotenuză comună și {seg:OA} = {seg:OB} = r.',
        'Rezultă {tri:OAP} ≡ {tri:OBP} (I.C.).',
        'Deci {seg:PA} = {seg:PB} și {ang:APO} ≡ {ang:BPO}. Adică [{seg:PO} este bisectoarea {ang:APB}. ∎',
      ],
    },
  ],
  otherLabel: 'cu alt punct P',
  build(variant) {
    const d = DISTS[variant % DISTS.length];
    const r = 80;
    const O = pt(130, 140);
    const P = pt(O.x + d, O.y);
    const { A, B } = tangentPoints(O, r, d);
    const S = new PolyScene({ O, P, A, B }, { circle: { c: 'O', r }, label: 'tangentele duse dintr-un punct exterior', center: O });
    S.point('O', O, 'O', pt(O.x - 20, O.y + 20), 14).point('P', P, 'P', O, 16).point('A', A, 'A', O, 16).point('B', B, 'B', O, 16);
    S.seg('PA', P, A, 'ink-line').seg('PB', P, B, 'ink-line');
    S.seg('OA', O, A, 'ink-line').seg('OB', O, B, 'ink-line');
    S.right('rA', A, O, P).right('rB', B, O, P);
    S.seg('OP', O, P, 'aux dashed', 'aux');
    S.ticks('tOA', O, A, 1).ticks('tOB', O, B, 1);
    S.tag({ PA: 'seg:AP', PB: 'seg:BP', OA: 'seg:OA', OB: 'seg:OB', OP: 'seg:OP' });
    for (const n of ['O', 'P', 'A', 'B']) S.tag({ [`${n}-dot`]: `pt:${n}`, [`${n}-lbl`]: `pt:${n}` });
    S.fill('f1', [O, A, P], 'fill-piece blue');
    S.fill('f2', [O, B, P], 'fill-piece');
    S.tag({ f1: 'tri:OAP', f2: 'tri:OBP' });
    S.fill('mv', [O, A, P], 'fill-piece blue');
    S.ticks('tPA', P, A, 2, 'mark em').ticks('tPB', P, B, 2, 'mark em');
    S.arc('a1', P, A, O, 40, 'arc em').arc('a2', P, O, B, 40, 'arc em');
    pivotAt(S.sc.get('mv'), O);
    return {
      scene: S.sc,
      steps: [
        {
          text: 'Din punctul {pt:P}, aflat în afara cercului, ducem cele două tangente. Ele ating cercul în {pt:A} și în {pt:B}.',
          because: 'ipoteza e punctul de plecare: scriem ce se dă',
          focus: ['PA', 'PB'],
          apply: (s, an) => s.show(['O-dot', 'O-lbl', 'P-dot', 'P-lbl', 'A-dot', 'A-lbl', 'B-dot', 'B-lbl', 'PA', 'PB'], an),
        },
        {
          text: 'Ducem razele {seg:OA} și {seg:OB}. Atunci {ang:OAP} = {ang:OBP} = 90°.',
          because: 'tangenta e perpendiculară pe raza din punctul de contact',
          focus: ['OA', 'OB'],
          apply: (s, an) => s.show(['OA', 'OB', 'rA', 'rB', 'tOA', 'tOB'], an),
        },
        {
          text: 'Triunghiurile {tri:OAP} și {tri:OBP} sunt dreptunghice. Au ipotenuza {seg:OP} comună și catetele {seg:OA} = {seg:OB} (raze). Deci {tri:OAP} ≡ {tri:OBP} (cazul IC).',
          because: 'două triunghiuri dreptunghice cu ipotenuza comună și o catetă egală sunt congruente (cazul IC)',
          focus: ['OP', 'OA', 'OB'],
          apply: (s, an) => s.show(['OP', 'f1', 'f2'], an),
        },
        {
          text: 'Oglindit față de dreapta {seg:OP}, primul triunghi cade exact peste al doilea.',
          because: 'triunghiurile congruente se pot suprapune prin mișcare',
          apply: async (s, an) => {
            await s.show(['mv'], an);
            await s.move('mv', [{ transform: 'scale(1, 1)' }, { transform: 'scale(1, -1)' }], an, 1200);
            s.hide(['mv']);
          },
        },
        {
          text: 'Din congruență: <b>{seg:PA} = {seg:PB}</b> și {ang:APO} = {ang:BPO}. Deci dreapta {seg:PO} e bisectoarea unghiului dintre tangente.',
          because: 'în triunghiuri congruente, laturile și unghiurile corespunzătoare sunt egale',
          focus: ['PA', 'PB', 'OP'],
          apply: (s, an) => s.show(['tPA', 'tPB', 'a1', 'a2'], an),
        },
      ],
    };
  },
};

const tanSketch = (r: number, d: number, labels: { r?: string; OP?: string; PA?: string; em?: 'PA' | 'OP' }) => {
  const { A, B } = tangentPoints(pt(0, 0), r, d);
  // în schițe y e în sus: A și B se oglindesc, dar figura rămâne aceeași
  return sketchFig({
    pts: { O: pt(0, 0), P: pt(d, 0), A, B },
    circle: { c: 'O', r },
    segs: [
      { a: 'P', b: 'A', cls: 'ink-line' },
      { a: 'P', b: 'B', cls: 'ink-line' },
      { a: 'O', b: 'A', cls: 'ink-line' },
      { a: 'O', b: 'P', cls: 'aux dashed' },
    ],
    rights: [['A', 'O', 'P']],
    dots: ['O', 'P', 'A', 'B'],
    sides: [
      ...(labels.r ? [{ a: 'O', b: 'A', t: labels.r, d: 10 }] : []),
      ...(labels.PA ? [{ a: 'A', b: 'P', t: labels.PA, em: labels.em === 'PA', d: 12 }] : []),
      ...(labels.OP ? [{ a: 'O', b: 'P', t: labels.OP, em: labels.em === 'OP', flip: true, at: 0.7, d: 12 }] : []),
    ],
    w: 300,
  });
};

const ex = {
  problem: '<p>Cercul cu centrul {pt:O} are raza de 5 cm. Din punctul {pt:P}, cu {seg:OP} = 13 cm, se duc tangentele {seg:PA} și {seg:PB}. Află {seg:PA} și {seg:PB}.</p>',
  figure: () => tanSketch(5, 13, { r: '5', OP: '13 cm', PA: '?', em: 'PA' }),
  steps: [
    'Raza dusă în punctul de contact e perpendiculară pe tangentă: {tri:OAP} e dreptunghic în {pt:A}.',
    `Ipotenuza e {seg:OP}: ${calc('PA² = 13² − 5² = 169 − 25 = 144, PA = 12 cm')}`,
    'Tangentele duse din același punct sunt egale: {seg:PB} = {seg:PA} = 12 cm.',
  ],
  answer: 'Răspuns: <span class="mono">PA = PB = 12 cm</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'tan-lungime',
    make(rng) {
      const [x, y, d] = scaledTriple(rng, 30);
      const [r, t] = rng.next() < 0.5 ? [x, y] : [y, x];
      return {
        type: 'numeric',
        prompt: `<p>Un cerc are raza de ${r} cm. Punctul {pt:P} e la ${d} cm de centru. Cât are tangenta {seg:PA} dusă din {pt:P} ({pt:A} pe cerc)?</p>`,
        figure: () => tanSketch(r, d, { r: `${r}`, OP: `${d} cm`, PA: '?', em: 'PA' }),
        answer: t,
        unit: 'cm',
        mistakes: [
          { value: d - r, msg: 'Asta e distanța de la P până la cerc, pe dreapta OP. Tangenta e altă latură: folosește Pitagora.' },
          { value: Math.hypot(d, r), msg: 'OP e ipotenuza, deci se scade: PA² = OP² − r².' },
        ],
        help: { words: `Tangenta atinge cercul într-un singur punct, A. Raza OA, dusă în A, e perpendiculară pe tangentă. Ni se dau raza și distanța OP.`, life: `O roată pe drum: drumul atinge roata într-un singur punct. Spița care ajunge în acel punct face 90° cu drumul.`, steps: [`Raza OA și tangenta PA fac 90°.`, `Triunghiul OAP e dreptunghic în A, cu ipotenuza OP = ${d} cm.`, `PA² = OP² − OA² = ${d}² − ${r}² = ${d * d} − ${r * r} = ${t * t}.`, `PA = ${t} cm.`] },
        hints: ['Ducem raza OA. Ce unghi face cu tangenta?', 'Triunghiul OAP e dreptunghic în A, cu ipotenuza OP.', `PA² = ${d}² − ${r}².`],
        explain: `<p>${calc(`PA² = ${d * d} − ${r * r} = ${t * t}, PA = ${t} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tan-op',
    make(rng) {
      const [x, y, d] = scaledTriple(rng, 30);
      const [r, t] = rng.next() < 0.5 ? [x, y] : [y, x];
      return {
        type: 'numeric',
        prompt: `<p>Din punctul {pt:P} se duce tangenta {seg:PA} = ${t} cm la un cerc cu raza de ${r} cm. La ce distanță e {pt:P} de centrul {pt:O}?</p>`,
        figure: () => tanSketch(r, d, { r: `${r}`, PA: `${t} cm`, OP: '?', em: 'OP' }),
        answer: d,
        unit: 'cm',
        mistakes: [
          { value: t + r, msg: 'Se adună pătratele, nu lungimile: OP² = PA² + r².' },
          ...(t !== r ? [{ value: Math.sqrt(Math.abs(t * t - r * r)), msg: 'OP e ipotenuza, deci aici se adună pătratele.' }] : []),
        ],
        help: { words: `Tangenta atinge cercul în A. Raza OA e perpendiculară pe tangenta PA. Ni se dau PA și raza, cerem distanța OP.`, life: `O roată pe drum: drumul atinge roata într-un singur punct. Spița care ajunge în acel punct face 90° cu drumul.`, steps: [`Raza OA și tangenta PA fac 90°.`, `Triunghiul OAP e dreptunghic în A. OP e ipotenuza.`, `OP² = PA² + OA² = ${t}² + ${r}² = ${t * t} + ${r * r} = ${d * d}.`, `OP = ${d} cm.`] },
        hints: ['Raza OA e perpendiculară pe tangentă.', 'Triunghiul OAP e dreptunghic în A; OP e ipotenuza.', `OP² = ${t}² + ${r}².`],
        explain: `<p>${calc(`OP² = ${t * t} + ${r * r} = ${d * d}, OP = ${d} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tan-unghi',
    make(rng) {
      const x = rng.int(20, 150);
      return {
        type: 'numeric',
        prompt: `<p>Din punctul {pt:P} se duc tangentele {seg:PA} și {seg:PB} la cercul cu centrul {pt:O}. Dacă {ang:APB} = ${x}°, cât are {ang:AOB}?</p>`,
        figure: () =>
          circFig({
            on: { A: 53.13, B: -53.13 },
            extra: { P: pt(5 / 3, 0) },
            segs: [['P', 'A'], ['P', 'B'], ['O', 'A'], ['O', 'B']],
            rights: [['A', 'O', 'P'], ['B', 'O', 'P']],
            angles: [
              { v: 'P', a: 'A', b: 'B', t: `${x}°` },
              { v: 'O', a: 'B', b: 'A', t: '?', em: true },
            ],
            w: 300,
          }),
        answer: 180 - x,
        unit: '°',
        mistakes: [
          { value: x, msg: 'Unghiurile din P și din O nu sunt egale; în patrulaterul OAPB, cu două unghiuri drepte, ele au împreună 180°.' },
          { value: 360 - x, msg: 'Ai uitat cele două unghiuri drepte din A și B.' },
          { value: 2 * x, msg: 'Nu e un unghi înscris. Folosește suma unghiurilor patrulaterului OAPB.' },
        ],
        help: { words: `Din P duci tangentele PA și PB. Razele OA și OB sunt perpendiculare pe ele. Ni se dă ∢APB, cerem ∢AOB.`, life: `O roată stă între două drumuri care se întâlnesc într-un colț. Fiecare drum atinge roata într-un punct. Spițele care ajung în aceste puncte fac 90° cu drumurile.`, steps: [`În A și în B, raza face 90° cu tangenta.`, `Patrulaterul OAPB are suma unghiurilor 360°.`, `∢AOB = 360° − 90° − 90° − ${x}°.`, `∢AOB = ${180 - x}°.`] },
        hints: ['Ce unghiuri sunt în A și în B? (rază și tangentă)', 'Patrulaterul OAPB are suma unghiurilor 360°, iar în A și B are câte 90°.', `∢AOB = 360° − 90° − 90° − ${x}°.`],
        explain: `<p>${calc(`∢AOB = 360° − 90° − 90° − ${x}° = ${180 - x}°`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'tan-q-unghi',
    make: () => ({
      type: 'numeric',
      figure: () =>
        circFig({
          on: { T: 270 },
          extra: { L: pt(-1.5, -1), R: pt(1.5, -1) },
          segs: [['L', 'R']],
          dashed: [['O', 'T']],
          rights: [['T', 'O', 'R']],
        }),
      prompt: '<p>Dreapta <i>d</i> e tangentă în {pt:T} la cercul cu centrul {pt:O}. Cât are unghiul dintre raza {seg:OT} și dreapta <i>d</i>? (în grade)</p>',
      answer: 90,
      unit: '°',
      mistakes: [
        { value: 180, msg: 'Raza și tangenta se întâlnesc în unghi drept.' },
        { value: 45, msg: 'Raza e perpendiculară pe tangentă.' },
      ],
      explain: '<p>Tangenta e perpendiculară pe raza dusă în punctul de contact: 90°.</p>',
    }),
  },
  {
    id: 'tan-q-egale',
    make(rng) {
      const t = rng.int(3, 20);
      return {
        type: 'numeric',
        prompt: `<p>Din {pt:P} se duc tangentele {seg:PA} și {seg:PB} la un cerc. {seg:PA} = ${t} cm. Cât are {seg:PB}?</p>`,
        figure: () =>
          circFig({
            on: { A: 53.13, B: -53.13 },
            extra: { P: pt(5 / 3, 0) },
            segs: [['P', 'A'], ['P', 'B'], ['O', 'A'], ['O', 'B']],
            sides: [
              { a: 'P', b: 'A', t: `${t} cm` },
              { a: 'P', b: 'B', t: '?', em: true },
            ],
            w: 300,
          }),
        answer: t,
        unit: 'cm',
        mistakes: [{ value: 2 * t, msg: 'Tangentele duse din același punct sunt egale.' }],
        explain: `<p>Tangentele dintr-un punct exterior sunt egale: {seg:PB} = ${t} cm.</p>`,
      };
    },
  },
  {
    id: 'tan-q-lungime',
    make(rng) {
      const [x, y, d] = scaledTriple(rng, 20);
      // raza e cateta mai mică, ca P să stea destul de departe de cerc și desenul să se citească
      const [r, t] = [Math.min(x, y), Math.max(x, y)];
      return {
        type: 'numeric',
        prompt: `<p>Raza cercului e ${r} cm, iar {seg:OP} = ${d} cm. Cât are tangenta {seg:PA}?</p>`,
        figure: () => tanSketch(r, d, { r: `${r}`, OP: `${d} cm`, PA: '?', em: 'PA' }),
        answer: t,
        unit: 'cm',
        mistakes: [{ value: d - r, msg: 'Folosește Pitagora în triunghiul OAP, dreptunghic în A.' }],
        explain: `<p>${calc(`PA² = ${d * d} − ${r * r} = ${t * t}, PA = ${t} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tan-q-pozitii',
    make: () => ({
      type: 'choice',
      figure: () =>
        circFig({
          on: { T: 270 },
          extra: { L: pt(-1.5, -1), R: pt(1.5, -1) },
          segs: [['L', 'R']],
          dashed: [['O', 'T']],
          sides: [{ a: 'O', b: 'T', t: 'd' }],
        }),
      prompt: '<p>O dreaptă e la distanța <i>d</i> de centrul unui cerc cu raza <i>r</i>. Când e dreapta tangentă la cerc?</p>',
      options: [
        { text: 'când d = r', correct: true },
        { text: 'când d < r', why: 'Atunci dreapta taie cercul în două puncte: e secantă.' },
        { text: 'când d > r', why: 'Atunci dreapta nu atinge cercul: e exterioară.' },
        { text: 'când d = 2r', why: 'Dreapta ar fi departe de cerc, fără niciun punct comun.' },
      ],
      explain: 'Tangenta are un singur punct comun cu cercul: distanța de la centru la ea e exact raza.',
    }),
  },
];

export const tangentaLesson: LessonDef = {
  id: 'tangenta-la-cerc',
  title: 'Tangenta la cerc',
  short: 'perpendiculară pe rază, tangente egale',
  kind: 'full',
  scope: 'orice cerc',
  statement: `
    <p>O dreaptă poate avea cu un cerc două puncte comune (<b>secantă</b>), unul singur (<b>tangentă</b>) sau niciunul (<b>exterioară</b>). Tangenta e la distanța exact <i>r</i> de centru.</p>
    <p>Tangenta e <b>perpendiculară pe raza</b> dusă în punctul de contact.</p>
    <p>Dintr-un punct {pt:P} exterior se pot duce două tangente, {seg:PA} și {seg:PB}. Ele sunt <b>egale</b>, iar {seg:PO} e bisectoarea unghiului dintre ele.</p>`,
  formula: 'OT ⊥ d<br>PA = PB',
  margin: {
    statement: 'Perpendicularitatea pe rază o luăm ca proprietate. Ea se poate demonstra prin reducere la absurd.',
    explore: 'Oriunde ar fi T, unghiul dintre rază și tangentă rămâne drept.',
    pitfalls: 'În triunghiul OAP, ipotenuza e OP.',
  },
  explore: {
    title: 'Încearcă pe cerc',
    intro: 'Trage de punctul {pt:T} pe cerc. Dreapta roșie e tangenta în {pt:T}.',
    mount(host) {
      const dir = (p: Record<string, { x: number; y: number }>) => perp(unit(sub(p.T, p.O)));
      const fig = dragFig({
        start: { O: CO, T: at(60) },
        movable: ['T'],
        drag: dragOnCircle,
        circle: ['O', 'T'],
        overlays: [
          segOv((p) => [add(p.T, scale(dir(p), -160)), add(p.T, scale(dir(p), 160))], 'em-line'),
          segOv((p) => [p.O, p.T], 'ink-line', 'main', 'seg:OT'),
          pathOv((p) => rightAnglePath(p.T, p.O, add(p.T, scale(dir(p), 50)), 9)),
          textOv((p) => ({ at: add(add(p.T, scale(dir(p), 120)), scale(unit(sub(p.T, p.O)), 14)), t: 'd' }), 'lbl val em'),
        ],
        readout: () => [
          { label: 'raza OT', value: '2,5 cm' },
          { label: 'distanța de la O la d', value: '2,5 cm', em: true },
          { label: 'unghiul dintre OT și d', value: '90°' },
        ],
        check: () => 'Tangenta atinge cercul într-un singur punct și e perpendiculară pe rază.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'r = 5 cm și OP = 13 cm, deci PA² = 13² + 5².',
      why: 'OP este ipotenuza triunghiului OAP, iar PA este o catetă.',
      right: 'PA² = 13² − 5² = 144, deci PA = 12 cm.',
    },
    {
      wrong: 'r = 5 cm și OP = 13 cm, deci PA = 13 − 5 = 8 cm.',
      why: '8 cm este distanța de la P la cerc pe dreapta OP, nu lungimea tangentei.',
      right: 'PA = 12 cm, pentru că 5² + 12² = 13².',
    },
    {
      wrong: 'PA = 12 cm, dar cealaltă tangentă, PB, poate avea altă lungime.',
      why: 'Triunghiurile OAP și OBP sunt congruente.',
      right: 'PB = PA = 12 cm.',
    },
  ],
  exercises,
  quiz,
};
