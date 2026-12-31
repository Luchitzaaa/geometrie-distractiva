import { explainable } from '../../../core/explain';
import { popLaturaPoligon } from '../popups';
import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { PolyScene, pivotAt, rot } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { board } from '../../../core/board';
import { h } from '../../../core/dom';
import { s, polygon, line, text } from '../../../core/svg';
import { whenVisible } from '../../../core/motion';
import { introFigure, prepareIntro } from '../../../core/choreo';
import { pt, dist, type Pt } from '../../../core/geometry';
import { UNIT_PER_CM, num } from '../../../core/format';
import { arcPath, bisectorPoint } from '../../../core/svg';
import { calc } from '../../common';
import { unghiCentralPoligon, unghiInteriorPoligon } from '../formulas';
import { circFig } from '../kit';

/** Vârfurile poligonului regulat cu n laturi, înscris în cercul (o, r); primul vârf jos-stânga. */
export function regularPolygon(o: Pt, r: number, n: number, start = 90 + 180 / n): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((start + (360 * i) / n) * Math.PI) / 180;
    return pt(o.x + r * Math.cos(a), o.y + r * Math.sin(a));
  });
}

const NAMES: Record<number, string> = { 3: 'triunghi echilateral', 4: 'pătrat', 5: 'pentagon regulat', 6: 'hexagon regulat', 8: 'octogon regulat' };

const proof: ProofDef = {
  intro: 'Arătăm că latura hexagonului regulat e egală cu raza cercului în care e înscris.',
  hypothesis: 'Hexagon regulat înscris într-un cerc cu centrul {pt:O} și raza <i>R</i>.',
  conclusion: 'Latura hexagonului este egală cu raza: <i>a</i>₆ = <i>R</i>.',
  academic: [
    {
      title: 'Latura hexagonului regulat',
      teorema: 'Latura hexagonului regulat înscris într-un cerc de rază R este congruentă cu raza: a₆ = R.',
      ipoteza: 'Hexagon regulat ABCDEF înscris în 𝒞({pt:O}, R).',
      concluzie: '{seg:AB} = R.',
      pasi: [
        'Cele 6 laturi sunt coarde congruente. Din teorema despre coardele congruente (prima lecție), cele 6 unghiuri la centru sunt congruente.',
        'Împreună formează un unghi complet, deci fiecare are 360° : 6 = 60°. Așadar m({ang:AOB}) = 60°.',
        '{seg:OA} = {seg:OB} = R, deci {tri:AOB} este isoscel și m({ang:OAB}) = m({ang:OBA}) = (180° − 60°) : 2 = 60°.',
        '{tri:AOB} are toate unghiurile de 60°, deci este echilateral.',
        'Rezultă {seg:AB} = {seg:OA} = R. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt hexagon',
  build(variant) {
    const r = [100, 90, 110, 95][variant % 4];
    const O = pt(200, 140);
    const V = regularPolygon(O, r, 6, 120 + variant * 7);
    const [A, B] = V;
    const P = new PolyScene({ O, A, B }, { circle: { c: 'O', r }, label: 'latura hexagonului regulat', center: O });
    P.poly('hex', V, 'ink-line no-fill');
    V.forEach((v, i) => P.seg(`r${i}`, O, v, 'aux', 'aux'));
    P.point('O', O, 'O', pt(O.x - 30, O.y - 30), 14).point('A', A, 'A', O, 16).point('B', B, 'B', O, 16);
    P.arc('u', O, A, B, 24, 'arc em');
    P.label('l60', bisectorPoint(O, A, B, 44), '60°', 'lbl val small em');
    P.tag({ u: 'ang:AOB' });
    for (const n of ['O', 'A', 'B']) P.tag({ [`${n}-dot`]: `pt:${n}`, [`${n}-lbl`]: `pt:${n}` });
    P.fill('t', [O, A, B], 'fill-piece blue');
    P.tag({ t: 'tri:AOB' });
    P.ticks('tOA', O, A, 1).ticks('tOB', O, B, 1).ticks('tAB', A, B, 1, 'mark em');
    P.arc('bA', A, O, B, 22, 'arc').arc('bB', B, A, O, 22, 'arc');
    P.fill('mv', [O, A, B], 'fill-piece blue');
    pivotAt(P.sc.get('mv'), O);
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Hexagonul regulat are 6 laturi egale și e înscris în cercul cu centrul {pt:O} și raza <i>R</i>. Razele duse spre vârfuri îl împart în 6 triunghiuri.',
          because: 'ipoteza e punctul de plecare: scriem ce se dă',
          apply: (sc, an) => sc.show(['hex', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'O-dot', 'O-lbl', 'A-dot', 'A-lbl', 'B-dot', 'B-lbl'], an),
        },
        {
          text: 'Laturile egale cuprind arce egale, deci și unghiurile la centru sunt egale: {ang:AOB} = 360° : 6 = <b>60°</b>.',
          because: 'într-un cerc, coardele egale cuprind arce egale; cele 6 unghiuri la centru formează 360°',
          apply: (sc, an) => sc.show(['u', 'l60'], an),
        },
        {
          text: '{tri:AOB} are {seg:OA} = {seg:OB} = <i>R</i>, deci e isoscel. Unghiurile de la bază au împreună 180° − 60° = 120°, deci câte 60° fiecare.',
          because: 'un triunghi cu două laturi egale e isoscel; suma unghiurilor unui triunghi e 180°',
          apply: (sc, an) => sc.show(['t', 'tOA', 'tOB', 'bA', 'bB'], an),
        },
        {
          text: 'Un triunghi cu toate unghiurile de 60° e echilateral. Deci <b>{seg:AB} = <i>R</i></b>.',
          because: 'un triunghi cu trei unghiuri egale are și laturile egale',
          apply: (sc, an) => sc.show(['tAB'], an),
        },
        {
          text: 'Rotit în jurul lui {pt:O}, triunghiul {tri:AOB} acoperă pe rând toate cele 6 felii. Deci toate laturile hexagonului sunt egale cu <i>R</i>: <b><i>a</i>₆ = <i>R</i></b>, iar perimetrul e 6<i>R</i>.',
          because: 'cele 6 triunghiuri sunt congruente',
          apply: async (sc, an) => {
            await sc.show(['mv'], an);
            await sc.move('mv', rot(-300), an, 1800);
            sc.hide(['mv']);
          },
        },
      ],
    };
  },
};

const ex = {
  problem: '<p>Un hexagon regulat e înscris într-un cerc cu raza de 4 cm. Află latura, perimetrul, unghiul la centru și unghiul hexagonului.</p>',
  figure: () => {
    const V = regularPolygon(pt(0, 0), 4, 6, 0);
    return sketchFig({
      pts: { O: pt(0, 0), A: V[0], B: V[1], C: V[2], D: V[3], E: V[4], F: V[5] },
      circle: { c: 'O', r: 4 },
      shape: ['A', 'B', 'C', 'D', 'E', 'F'],
      segs: [
        { a: 'O', b: 'A', cls: 'aux' },
        { a: 'O', b: 'B', cls: 'aux' },
      ],
      dots: ['O'],
      w: 260,
    });
  },
  steps: [
    `Latura hexagonului regulat e egală cu raza: ${calc('a = 4 cm')} ${calc('P = 6 · 4 = 24 cm')}`,
    `Unghiul la centru: ${calc(`360° : 6 = ${unghiCentralPoligon(6)}°`)}`,
    `Unghiul hexagonului: ${calc(`180° · (6 − 2) : 6 = ${unghiInteriorPoligon(6)}°`)}`,
  ],
  answer: 'Răspuns: <span class="mono">4 cm, 24 cm, 60°, 120°</span>.',
};

const NS = [3, 4, 5, 6, 8, 9, 10, 12];

/** Poligon regulat cu n laturi înscris în cerc; opțional unghiul la centru al primei laturi și mărimi pe latură/rază. */
const polyFig = (n: number, o: { central?: string; interior?: string; side?: string; radius?: string; emSide?: boolean; emRadius?: boolean; emCentral?: boolean } = {}) => {
  const names = 'ABCDEFGHIJKL'.slice(0, n).split('');
  const on: Record<string, number> = {};
  names.forEach((nm, i) => (on[nm] = 90 + (i * 360) / n));
  const segs = names.map((nm, i) => [nm, names[(i + 1) % n]] as [string, string]);
  const radii: [string, string][] = o.central || o.radius ? [['O', 'A'], ['O', 'B']] : [];
  return circFig({
    on,
    segs: [...segs, ...radii],
    sides: [
      ...(o.side ? [{ a: 'A', b: 'B', t: o.side, em: o.emSide }] : []),
      ...(o.radius ? [{ a: 'O', b: 'A', t: o.radius, em: o.emRadius }] : []),
    ],
    angles: [
      ...(o.central ? [{ v: 'O', a: 'B', b: 'A', t: o.central, em: o.emCentral }] : []),
      ...(o.interior ? [{ v: 'B', a: 'C', b: 'A', t: o.interior, em: true }] : []),
    ],
  });
};

const exercises: ExerciseGen[] = [
  {
    id: 'pol-central',
    make(rng) {
      const n = rng.pick(NS);
      return {
        type: 'numeric',
        prompt: `<p>Un poligon regulat cu ${n} laturi e înscris într-un cerc. Cât are unghiul la centru care cuprinde o latură?</p>`,
        figure: () => polyFig(n, { central: '?', emCentral: true }),
        answer: unghiCentralPoligon(n),
        unit: '°',
        mistakes: [
          { value: 180 / n, msg: 'Unghiurile la centru umplu tot cercul: 360°, nu 180°.' },
          { value: unghiInteriorPoligon(n), msg: 'Acesta e unghiul poligonului (din vârf). Unghiul la centru are vârful în O.' },
        ],
        help: { words: `Poligonul regulat are laturile egale, deci cuprinde ${n} arce egale. Unghiul la centru stă între două raze duse la capetele unei laturi.`, life: `O pizza cu ${n} felii egale. Fiecare felie are același unghi la vârf.`, steps: [`Cele ${n} unghiuri la centru umplu tot cercul: 360°.`, `Sunt toate egale.`, `360° : ${n} = ${unghiCentralPoligon(n)}°.`] },
        hints: ['Laturile egale cuprind arce egale.', `Cele ${n} unghiuri la centru sunt egale și umplu cercul.`, `360° : ${n}.`],
        explain: `<p>${calc(`360° : ${n} = ${unghiCentralPoligon(n)}°`)}</p>`,
      };
    },
  },
  {
    id: 'pol-interior',
    make(rng) {
      const n = rng.pick(NS);
      return {
        type: 'numeric',
        prompt: `<p>Cât are fiecare unghi al unui poligon regulat cu ${n} laturi?</p>`,
        figure: () => polyFig(Math.max(n, 3), { interior: '?' }),
        answer: unghiInteriorPoligon(n),
        unit: '°',
        mistakes: [
          { value: unghiCentralPoligon(n), msg: 'Acesta e unghiul la centru. Unghiul poligonului e 180° minus el.' },
          { value: (180 * n) / n, msg: 'Suma unghiurilor unui poligon cu n laturi e 180° · (n − 2), nu 180° · n.' },
        ],
        help: { words: `Unghiul poligonului e cel din vârf, între două laturi alăturate. Poligonul regulat are toate unghiurile egale. Căutăm un singur unghi.`, life: `Un colț de cameră are 90°. ${n < 4 ? 'Un triunghi echilateral are colțurile mai ascuțite.' : n === 4 ? 'Un pătrat are toate colțurile la fel ca el.' : 'Un poligon regulat cu mai multe laturi decât pătratul are colțurile mai deschise.'}`, steps: [`Suma unghiurilor: 180° · (${n} − 2) = ${180 * (n - 2)}°.`, `Cele ${n} unghiuri sunt egale.`, `${180 * (n - 2)}° : ${n} = ${unghiInteriorPoligon(n)}°.`] },
        hints: [
          'Suma unghiurilor unui poligon convex cu n laturi e 180° · (n − 2).',
          `Pentru n = ${n}: 180° · ${n - 2} = ${180 * (n - 2)}°.`,
          `Unghiurile sunt egale: ${180 * (n - 2)}° : ${n}.`,
        ],
        explain: `<p>${calc(`180° · (${n} − 2) : ${n} = ${unghiInteriorPoligon(n)}°`)} Sau: 180° − 360° : ${n}.</p>`,
      };
    },
  },
  {
    id: 'pol-hexagon',
    make(rng) {
      const R = rng.int(2, 20);
      const fromR = rng.next() < 0.5;
      return {
        type: 'numeric',
        prompt: fromR
          ? `<p>Un hexagon regulat e înscris într-un cerc cu raza de ${R} cm. Cât e perimetrul hexagonului?</p>`
          : `<p>Un hexagon regulat are perimetrul de ${6 * R} cm. Cât e raza cercului în care e înscris?</p>`,
        figure: () => polyFig(6, fromR ? { radius: `${R} cm` } : { radius: '?', emRadius: true }),
        answer: fromR ? 6 * R : R,
        unit: 'cm',
        mistakes: fromR
          ? [
              { value: 2 * Math.PI * R, msg: 'Aceasta e lungimea cercului. Hexagonul are 6 laturi, fiecare egală cu raza.' },
              { value: R, msg: `O singură latură are ${R} cm.` },
            ]
          : [{ value: 6 * R * 6, msg: 'Latura e perimetrul : 6, iar raza e egală cu latura.' }],
        help: { words: `${fromR ? 'Hexagonul regulat are 6 laturi egale. Perimetrul e suma lor. La hexagonul regulat, latura e egală cu raza cercului.' : 'Hexagonul regulat are 6 laturi egale. Perimetrul e suma lor. Știm perimetrul, căutăm raza, care e egală cu latura.'}`, life: `${fromR ? 'Pui gard în jurul unui teren cu 6 laturi egale. De cât gard ai nevoie? Atât e perimetrul.' : 'Împarți gardul din jurul terenului în 6 bucăți egale. O bucată e o latură.'}`, steps: [`${fromR ? `La hexagonul regulat, latura e egală cu raza: ${R} cm.` : `Perimetrul e ${6 * R} cm, cu 6 laturi egale.`}`, `${fromR ? 'Are 6 laturi egale.' : `Latura: ${6 * R} : 6 = ${R} cm.`}`, `${fromR ? `P = 6 · ${R} = ${6 * R} cm.` : `La hexagonul regulat, latura e egală cu raza: ${R} cm.`}`] },
        hints: ['La hexagonul regulat, latura e egală cu raza cercului.', fromR ? `Latura = ${R} cm.` : `Latura = ${6 * R} : 6.`, fromR ? `P = 6 · ${R}.` : 'Raza = latura.'],
        explain: fromR ? `<p>${calc(`P = 6 · ${R} = ${6 * R} cm`)}</p>` : `<p>${calc(`a = ${6 * R} : 6 = ${R} cm = R`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'pol-q-hexagon',
    make(rng) {
      const R = rng.int(2, 15);
      return {
        type: 'numeric',
        prompt: `<p>Un hexagon regulat e înscris într-un cerc cu raza de ${R} cm. Cât are latura lui?</p>`,
        figure: () => polyFig(6, { radius: `${R} cm`, side: '?', emSide: true }),
        answer: R,
        unit: 'cm',
        mistakes: [{ value: 2 * R, msg: 'Latura hexagonului regulat e egală cu raza, nu cu diametrul.' }],
        explain: '<p>Fiecare triunghi format cu centrul e echilateral, deci latura = raza.</p>',
      };
    },
  },
  {
    id: 'pol-q-unghi6',
    make: () => ({
      type: 'numeric',
      figure: () => polyFig(6, { interior: '?' }),
      prompt: '<p>Cât are fiecare unghi al hexagonului regulat?</p>',
      answer: 120,
      unit: '°',
      mistakes: [
        { value: 60, msg: 'Unghiul la centru are 60°. Unghiul din vârful hexagonului e 2 · 60° = 120°.' },
        { value: 720, msg: '720° e suma tuturor unghiurilor; fiecare are 720° : 6.' },
      ],
      explain: '<p>180° · (6 − 2) : 6 = 120°.</p>',
    }),
  },
  {
    id: 'pol-q-central',
    make(rng) {
      const n = rng.pick([3, 4, 5, 6, 8, 10, 12]);
      return {
        type: 'numeric',
        prompt: `<p>Cât are unghiul la centru al unui poligon regulat cu ${n} laturi?</p>`,
        figure: () => polyFig(n, { central: '?', emCentral: true }),
        answer: 360 / n,
        unit: '°',
        mistakes: [{ value: 180 / n, msg: 'Tot cercul are 360°.' }],
        explain: `<p>${calc(`360° : ${n} = ${360 / n}°`)}</p>`,
      };
    },
  },
  {
    id: 'pol-q-patrat',
    make: () => ({
      type: 'choice',
      figure: () => polyFig(4, { radius: 'R' }),
      prompt: '<p>Un pătrat e înscris într-un cerc cu raza <i>R</i>. Cât are latura pătratului?</p>',
      options: [
        { text: 'R√2', correct: true },
        { text: 'R', why: 'Latura egală cu raza o are hexagonul regulat.' },
        { text: '2R', why: '2R e diametrul, adică diagonala pătratului.' },
        { text: 'R√3', why: 'R√3 e latura triunghiului echilateral înscris.' },
      ],
      explain: 'Diagonalele pătratului sunt diametre (2R) și sunt perpendiculare: a² = R² + R² = 2R², a = R√2.',
    }),
  },
];

export const poligoaneLesson: LessonDef = {
  id: 'poligoane-regulate',
  title: 'Poligoane regulate',
  short: 'unghi la centru 360° : n, a₆ = R',
  kind: 'full',
  scope: 'poligoanele regulate înscrise în cerc',
  statement: `
    <p>Un <b>poligon regulat</b> are toate laturile egale și toate unghiurile egale. Orice poligon regulat se poate înscrie într-un cerc.</p>
    <p>Pentru un poligon regulat cu <i>n</i> laturi: <b>unghiul la centru = 360° : n</b>, iar <b>unghiul poligonului = 180° · (n − 2) : n</b>.</p>
    <p>În cercul cu raza <i>R</i>: hexagonul are latura <b>a₆ = R</b>, pătratul <b>a₄ = R√2</b>, triunghiul echilateral <b>a₃ = R√3</b>.</p>`,
  formula: 'u = 360° : n<br>a₆ = R, a₄ = R√2, a₃ = R√3',
  margin: {
    statement: 'Triunghiul echilateral și pătratul sunt și ele poligoane regulate.',
    explore: 'Cu cât are mai multe laturi, cu atât poligonul seamănă mai mult cu cercul.',
    pitfalls: 'Unghiul la centru și unghiul poligonului sunt diferite.',
  },
  explore: {
    title: 'Alege câte laturi',
    intro: 'Alege numărul de laturi. Poligonul e înscris în același cerc, cu raza de 2,5 cm. Apasă pe latura dintre cele două raze ca să afli ce e.',
    mount(host) {
      const O = pt(200, 140);
      const r = 100;
      const bd = board(400, 280, { label: 'poligon regulat înscris în cerc', cls: 'trap-fig' });
      const readout = h('dl', { class: 'readout' });
      const sw = h('div', { class: 'kind-switch', role: 'group', 'aria-label': 'numărul de laturi' });
      const draw = (n: number) => {
        for (const k of ['fill', 'aux', 'main', 'marks', 'labels'] as const) bd.layer(k).replaceChildren();
        const V = regularPolygon(O, r, n);
        bd.layer('main').append(s('circle', { cx: O.x, cy: O.y, r, class: 'ink-line no-fill' }), polygon(V, 'trap'));
        bd.layer('aux').append(line(O, V[0], 'aux'), line(O, V[1], 'aux'));
        bd.layer('marks').append(s('path', { d: arcPath(O, V[0], V[1], 22), class: 'arc em' }), s('circle', { cx: O.x, cy: O.y, r: 3, class: 'pt' }));
        bd.layer('labels').append(text(bisectorPoint(O, V[0], V[1], 42), `${num(360 / n, 1)}°`, 'lbl val small em'), text(pt(O.x - 12, O.y - 8), 'O', 'lbl small'));
        const l = dist(V[0], V[1]) / UNIT_PER_CM;
        readout.replaceChildren(
          ...[
            ['figura', NAMES[n] ?? `poligon regulat cu ${n} laturi`],
            ['unghiul la centru', `360° : ${n} = ${num(360 / n, 1)}°`],
            ['unghiul poligonului', `${num(unghiInteriorPoligon(n), 1)}°`],
            ['latura', `${n === 6 ? '' : '≈ '}${num(l)} cm`],
          ].flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]),
        );
        const hit = line(V[0], V[1], 'hitline');
        bd.layer('labels').appendChild(hit);
        explainable(hit, 'latura poligonului', () => popLaturaPoligon(n, l, r / UNIT_PER_CM));
        introFigure(bd.svg);
      };
      [3, 4, 5, 6, 8, 12].forEach((n, i) => {
        const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(i === 3) }, `${n} laturi`);
        b.addEventListener('click', () => {
          sw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          draw(n);
        });
        sw.appendChild(b);
      });
      const fig = h('figure', { class: 'figure' }, sw, h('div', { class: 'fig-wrap' }, bd.svg), h('figcaption', {}, readout, h('p', { class: 'check' }, 'La 6 laturi, latura e exact cât raza: 2,5 cm.')));
      host.appendChild(fig);
      prepareIntro(bd.svg);
      whenVisible(fig, () => draw(6));
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'Unghiul hexagonului regulat este de 60°.',
      why: 'Unghiul la centru are 60°. În vârful hexagonului se alătură două unghiuri de 60°.',
      right: '180° · (6 − 2) : 6 = 120°.',
    },
    {
      wrong: 'Hexagonul regulat înscris într-un cerc cu raza de 4 cm are latura 2 · 4 = 8 cm.',
      why: '8 cm este diametrul. Triunghiurile din hexagon sunt echilaterale, cu latura cât raza.',
      right: 'Latura este egală cu raza: 4 cm.',
    },
    {
      wrong: 'Suma unghiurilor unui pentagon este 180° · 5 = 900°.',
      why: 'Un poligon cu n laturi se împarte în n − 2 triunghiuri.',
      right: '180° · (5 − 2) = 540°.',
    },
  ],
  exercises,
  quiz,
};
