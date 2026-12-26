import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, pathOv, dotOv } from '../../../core/dragfig';
import { PolyScene, pivotAt } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, mid } from '../../../core/geometry';
import { rightAnglePath, ticksPath } from '../../../core/svg';
import { calc, lenCm, cmText, scaledTriple } from '../../common';
import { CO, CR, at, dragOnCircle } from '../kit';
import { distantaCoarda } from '../formulas';
import { num } from '../../../core/format';

const PHIS = [30, 20, 45, 15];

const proof: ProofDef = {
  intro: 'Folosim triunghiul isoscel format de două raze și o congruență de triunghiuri dreptunghice.',
  hypothesis: '{seg:AB} e o coardă a cercului cu centrul {pt:O}; {seg:OM} ⊥ {seg:AB}, cu {pt:M} pe {seg:AB}.',
  conclusion: '{seg:AM} = {seg:MB}, adică {pt:M} e mijlocul coardei; și <i>d</i>² + (<i>c</i> : 2)² = <i>r</i>², unde <i>d</i> = {seg:OM}, <i>c</i> = {seg:AB}, <i>r</i> = raza cercului.',
  academic: [
    {
      title: 'Perpendiculara din centru pe o coardă',
      teorema: 'Perpendiculara dusă din centrul cercului pe o coardă trece prin mijlocul coardei, deci este mediatoarea coardei.',
      ipoteza: '𝒞({pt:O}, r); [{seg:AB}] coardă; {pt:M} piciorul perpendicularei din {pt:O} pe dreapta {seg:AB} ({seg:OM} ⊥ {seg:AB}, {pt:M} ∈ {seg:AB}).',
      concluzie: '{pt:M} este mijlocul lui [{seg:AB}], adică {seg:AM} = {seg:MB}. Mai mult, {seg:OM}² + {seg:AM}² = r².',
      pasi: [
        'Dacă [{seg:AB}] este diametru, {pt:O} ∈ {seg:AB}, deci {pt:M} = {pt:O} și {seg:AM} = {seg:MB} = r. Afirmația e evidentă.',
        'Dacă [{seg:AB}] nu este diametru, {tri:OMA} și {tri:OMB} sunt dreptunghice în {pt:M}.',
        '{seg:OA} = {seg:OB} = r (ipotenuze congruente) și [{seg:OM}] este catetă comună.',
        'Rezultă {tri:OMA} ≡ {tri:OMB} (I.C.), deci {seg:AM} = {seg:MB}. Așadar {pt:M} este mijlocul lui [{seg:AB}], și în particular {pt:M} ∈ [{seg:AB}].',
        'Dreapta {seg:OM} este perpendiculară pe {seg:AB} și trece prin mijlocul lui [{seg:AB}]. Deci este mediatoarea lui [{seg:AB}].',
        'În {tri:OMA}, dreptunghic în {pt:M}, teorema lui Pitagora dă {seg:OM}² + {seg:AM}² = {seg:OA}² = r². ∎',
      ],
    },
  ],
  otherLabel: 'cu altă coardă',
  build(variant) {
    const phi = PHIS[variant % PHIS.length];
    const O = CO;
    const A = at(180 + phi);
    const B = at(360 - phi);
    const M = mid(A, B);
    const P = new PolyScene({ O, A, B }, { circle: { c: 'O', r: CR }, label: 'perpendiculara din centru pe o coardă', center: O });
    P.point('A', A, 'A', O, 16).point('B', B, 'B', O, 16).point('O', O, 'O', pt(O.x + 30, O.y - 30), 14);
    P.seg('AB', A, B, 'ink-line');
    P.seg('OM', O, M, 'aux dashed', 'aux');
    P.point('M', M, 'M', O, 16);
    P.right('rM', M, O, B);
    P.seg('OA', O, A, 'ink-line').seg('OB', O, B, 'ink-line');
    P.ticks('tOA', O, A, 2).ticks('tOB', O, B, 2);
    P.tag({ AB: 'seg:AB', OM: 'seg:OM', OA: 'seg:OA', OB: 'seg:OB' });
    for (const n of ['O', 'A', 'B', 'M']) P.tag({ [`${n}-dot`]: `pt:${n}`, [`${n}-lbl`]: `pt:${n}` });
    P.fill('f1', [O, M, A], 'fill-piece blue');
    P.fill('f2', [O, M, B], 'fill-piece');
    P.fill('mv', [O, M, A], 'fill-piece blue');
    P.ticks('tAM', A, M, 1, 'mark em').ticks('tMB', M, B, 1, 'mark em');
    P.label('ld', pt(M.x + 8, (O.y + M.y) / 2), 'd', 'lbl val start');
    P.label('lr', pt((O.x + A.x) / 2 - 14, (O.y + A.y) / 2), 'r', 'lbl val');
    P.label('lh', pt((A.x + M.x) / 2, M.y + 18), 'c : 2', 'lbl val');
    P.label('form', pt(200, 272), 'd² + (c : 2)² = r²', 'lbl hand-lbl em');
    pivotAt(P.sc.get('mv'), M);
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Se dă coarda {seg:AB} și perpendiculara {seg:OM} din centru pe ea. Vrem să arătăm că {seg:AM} = {seg:MB}.',
          because: 'ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm',
          focus: ['AB', 'OM'],
          apply: (s, an) => s.show(['A-dot', 'A-lbl', 'B-dot', 'B-lbl', 'O-dot', 'O-lbl', 'AB', 'OM', 'M-dot', 'M-lbl', 'rM'], an),
        },
        {
          text: 'Ducem razele {seg:OA} și {seg:OB}. Sunt egale.',
          because: 'razele aceluiași cerc sunt egale',
          focus: ['OA', 'OB'],
          apply: (s, an) => s.show(['OA', 'OB', 'tOA', 'tOB'], an),
        },
        {
          text: '{tri:OMA} și {tri:OMB} sunt dreptunghice în {pt:M}. Au ipotenuzele egale ({seg:OA} = {seg:OB}) și cateta {seg:OM} comună. Deci sunt congruente (cazul IC).',
          because: 'două triunghiuri dreptunghice cu ipotenuza egală și o catetă egală sunt congruente (cazul IC)',
          focus: ['OA', 'OB', 'OM'],
          apply: (s, an) => s.show(['f1', 'f2'], an),
        },
        {
          text: 'Oglindit față de {seg:OM}, primul triunghi cade peste al doilea.',
          because: 'triunghiurile congruente se pot suprapune prin mișcare',
          apply: async (s, an) => {
            await s.show(['mv'], an);
            await s.move('mv', [{ transform: 'scale(1, 1)' }, { transform: 'scale(-1, 1)' }], an, 1200);
            s.hide(['mv']);
          },
        },
        {
          text: 'Deci <b>{seg:AM} = {seg:MB}</b>: perpendiculara din centru împarte coarda în două părți egale.',
          because: 'în triunghiuri congruente, laturile corespunzătoare sunt egale',
          apply: (s, an) => s.show(['tAM', 'tMB'], an),
        },
        {
          text: 'În {tri:OMA}, dreptunghic în {pt:M}, teorema lui Pitagora dă {seg:OM}² + {seg:AM}² = {seg:OA}². Cu <i>d</i> = {seg:OM}, <i>c</i> = {seg:AB}, <i>r</i> = {seg:OA} și {seg:AM} = <i>c</i> : 2, obținem <b><i>d</i>² + (<i>c</i> : 2)² = <i>r</i>²</b>.',
          because: 'teorema lui Pitagora se aplică în triunghiul dreptunghic {tri:OMA}',
          focus: ['OA', 'OM'],
          apply: (s, an) => s.show(['ld', 'lr', 'lh', 'form'], an),
        },
        {
          text: 'Dacă {seg:AB} e diametru, atunci {pt:M} = {pt:O} și <i>d</i> = 0. Formula rămâne adevărată: (<i>c</i> : 2)² = <i>r</i>².',
          because: 'diametrul trece prin centru, deci distanța de la centru la el e 0',
          apply: () => undefined,
        },
      ],
    };
  },
};

const chordSketch = (r: number, half: number, d: number, labels: { d?: string; AB?: string; r?: string }) => {
  const A = pt(-half, -d);
  const B = pt(half, -d);
  return sketchFig({
    pts: { O: pt(0, 0), A, B, M: pt(0, -d) },
    circle: { c: 'O', r },
    segs: [
      { a: 'A', b: 'B', cls: 'ink-line' },
      { a: 'O', b: 'M', cls: 'aux dashed' },
      { a: 'O', b: 'A', cls: 'ink-line' },
    ],
    rights: [['M', 'O', 'B']],
    dots: ['O', 'M'],
    // etichetele stau în interiorul cercului, ca să nu se suprapună cu literele punctelor
    notes: [
      ...(labels.d ? [{ at: pt(0.18 * r, -d / 2), t: labels.d, cls: labels.d === '?' ? 'lbl val em' : 'lbl val' }] : []),
      ...(labels.AB ? [{ at: pt(half * 0.55, -d + 0.12 * r), t: labels.AB }] : []),
      ...(labels.r ? [{ at: pt(-half / 2 - 0.12 * r, -d / 2 + 0.1 * r), t: labels.r }] : []),
    ],
    w: 260,
  });
};

const ex = {
  problem: '<p>Cercul cu centrul {pt:O} are raza de 10 cm. Coarda {seg:AB} are 16 cm. Află distanța de la {pt:O} la coardă.</p>',
  figure: () => chordSketch(10, 8, 6, { r: '10', AB: '16 cm' }),
  steps: [
    `Ducem {seg:OM} ⊥ {seg:AB}. {pt:M} e mijlocul coardei: ${calc('AM = 16 : 2 = 8 cm')}`,
    `În {tri:OMA}, dreptunghic în {pt:M}, ipotenuza e raza {seg:OA} = 10 cm.`,
    `${calc(`OM² = 10² − 8² = 36, OM = ${distantaCoarda(10, 16)} cm`)}`,
  ],
  answer: 'Răspuns: <span class="mono">6 cm</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'coarda-dist',
    make(rng) {
      const [x, y, r] = scaledTriple(rng, 25);
      const [d, h] = rng.next() < 0.5 ? [x, y] : [y, x];
      return {
        type: 'numeric',
        prompt: `<p>Un cerc are raza de ${r} cm, iar o coardă are ${2 * h} cm. La ce distanță e coarda de centru?</p>`,
        figure: () => chordSketch(r, h, d, { r: `${r}`, AB: `${2 * h} cm`, d: '?' }),
        answer: d,
        unit: 'cm',
        mistakes: [
          ...(r > 2 * h ? [{ value: Math.sqrt(r * r - 4 * h * h), msg: 'În triunghiul dreptunghic intră jumătatea coardei, nu toată coarda.' }] : []),
          { value: r - h, msg: 'Nu se scad lungimile, ci pătratele lor (Pitagora).' },
        ],
        help: { words: `Coarda e un segment cu capetele pe cerc. Distanța de la centru la coardă se măsoară pe perpendiculara din centru. Ni se dau raza și coarda.`, life: `Tai un tort rotund cu un cuțit drept: tăietura e coarda. Distanța de la mijlocul tortului la tăietură e distanța la centru.`, steps: [`Perpendiculara din centru taie coarda în două: ${h} cm și ${h} cm.`, `Se formează un triunghi dreptunghic. Ipotenuza e raza ${r}, o catetă e ${h}, cealaltă e distanța d.`, `d² = ${r}² − ${h}² = ${r * r} − ${h * h} = ${d * d}.`, `d = ${d} cm.`] },
        hints: ['Perpendiculara din centru taie coarda în două jumătăți egale.', `Jumătatea coardei: ${h} cm. Raza e ipotenuza.`, `d² = ${r}² − ${h}².`],
        explain: `<p>${calc(`d² = ${r * r} − ${h * h} = ${d * d}, d = ${d} cm`)}</p>`,
      };
    },
  },
  {
    id: 'coarda-lungime',
    make(rng) {
      const [x, y, r] = scaledTriple(rng, 25);
      const [d, h] = rng.next() < 0.5 ? [x, y] : [y, x];
      return {
        type: 'numeric',
        prompt: `<p>Un cerc are raza de ${r} cm. O coardă e la ${d} cm de centru. Cât e de lungă coarda?</p>`,
        figure: () => chordSketch(r, h, d, { r: `${r}`, AB: '?', d: `${d}` }),
        answer: 2 * h,
        unit: 'cm',
        mistakes: [
          { value: h, msg: `Ai aflat doar jumătatea coardei, ${h} cm. Dubleaz-o ca să afli toată coarda.` },
          { value: 2 * (r - d), msg: 'Se scad pătratele, nu lungimile.' },
        ],
        help: { words: `Coarda are capetele pe cerc. Distanța la centru se măsoară pe perpendiculara din centru pe coardă. Știm raza și distanța, căutăm lungimea coardei.`, life: `Tai un tort rotund cu un cuțit drept. Știi cât de departe de mijloc ai tăiat. Din asta afli cât de lungă e tăietura.`, steps: [`Perpendiculara din centru taie coarda în două părți egale.`, `Se formează un triunghi dreptunghic. Ipotenuza e raza ${r}, o catetă e distanța ${d}.`, `(jumătatea coardei)² = ${r}² − ${d}² = ${r * r} − ${d * d} = ${h * h}.`, `Jumătatea coardei e ${h} cm.`, `Coarda întreagă: 2 · ${h} = ${2 * h} cm.`] },
        hints: ['Desenează perpendiculara din centru pe coardă.', `Jumătatea coardei e o catetă: (c : 2)² = ${r}² − ${d}².`, 'Nu uita să dublezi la final.'],
        explain: `<p>${calc(`(c : 2)² = ${r * r} − ${d * d} = ${h * h}, c : 2 = ${h}`)}${calc(`c = ${2 * h} cm`)}</p>`,
      };
    },
  },
  {
    id: 'coarda-raza',
    make(rng) {
      const [x, y, r] = scaledTriple(rng, 25);
      const [d, h] = rng.next() < 0.5 ? [x, y] : [y, x];
      return {
        type: 'numeric',
        prompt: `<p>O coardă de ${2 * h} cm se află la ${d} cm de centrul cercului. Cât are raza?</p>`,
        figure: () => chordSketch(r, h, d, { r: '?', AB: `${2 * h} cm`, d: `${d}` }),
        answer: r,
        unit: 'cm',
        mistakes: [
          { value: Math.hypot(2 * h, d), msg: 'Folosește jumătatea coardei, nu toată coarda.' },
          { value: h + d, msg: 'Se adună pătratele, nu lungimile.' },
        ],
        help: { words: `Știm coarda și distanța ei până la centru. Căutăm raza. Raza spre capătul coardei e ipotenuza unui triunghi dreptunghic.`, life: `Tai un tort rotund cu un cuțit drept. Știi cât e tăietura și cât de departe e de mijloc. Din ele afli raza tortului.`, steps: [`Jumătatea coardei: ${2 * h} : 2 = ${h} cm.`, `Raza e ipotenuza triunghiului cu catetele ${d} și ${h}.`, `r² = ${d}² + ${h}² = ${d * d} + ${h * h} = ${d * d + h * h}.`, `r = ${r} cm.`] },
        hints: ['Raza spre capătul coardei e ipotenuza.', `Catetele: ${d} cm și jumătatea coardei, ${h} cm.`, `r² = ${d}² + ${h}².`],
        explain: `<p>${calc(`r² = ${d * d} + ${h * h} = ${r * r}, r = ${r} cm`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'coarda-q-dist',
    make(rng) {
      const [x, y, r] = scaledTriple(rng, 20);
      const [d, h] = rng.next() < 0.5 ? [x, y] : [y, x];
      return {
        type: 'numeric',
        prompt: `<p>Raza cercului e ${r} cm, iar coarda {seg:AB} = ${2 * h} cm. Cât e {seg:OM}, distanța de la centru la coardă?</p>`,
        figure: () => chordSketch(r, h, d, { r: `${r}`, AB: `${2 * h} cm`, d: '?' }),
        answer: d,
        unit: 'cm',
        mistakes: [{ value: r - h, msg: 'Folosește teorema lui Pitagora.' }],
        explain: `<p>${calc(`OM² = ${r * r} − ${h * h} = ${d * d}, OM = ${d} cm`)}</p>`,
      };
    },
  },
  {
    id: 'coarda-q-am',
    make(rng) {
      const ab = rng.int(4, 30);
      return {
        type: 'numeric',
        prompt: `<p>Coarda {seg:AB} are ${ab} cm, iar {seg:OM} ⊥ {seg:AB}, cu {pt:M} pe coardă și {pt:O} centrul cercului. Cât are {seg:AM}?</p>`,
        figure: () => chordSketch(Math.hypot(ab / 2, ab / 3), ab / 2, ab / 3, { AB: `${ab} cm` }),
        answer: ab / 2,
        unit: 'cm',
        mistakes: [{ value: ab, msg: 'M e mijlocul coardei.' }],
        explain: `<p>Perpendiculara din centru împarte coarda în două: ${calc(`AM = ${ab} : 2 = ${num(ab / 2)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'coarda-q-afirmatie',
    make: () => ({
      type: 'choice',
      prompt: '<p>Ce face perpendiculara dusă din centrul cercului pe o coardă?</p>',
      figure: () => chordSketch(5, 4, 3, {}),
      options: [
        { text: 'împarte coarda în două părți egale', correct: true },
        { text: 'are lungimea razei', why: 'E mai scurtă decât raza (e o catetă, raza e ipotenuza).' },
        { text: 'împarte coarda în raportul 1 : 2', why: 'Cele două părți sunt egale, din congruența triunghiurilor OMA și OMB.' },
        { text: 'trece mereu printr-un capăt al coardei', why: 'Cade în mijlocul coardei.' },
      ],
      explain: 'Triunghiurile OMA și OMB sunt congruente, deci AM = MB.',
    }),
  },
];

export const coardeLesson: LessonDef = {
  id: 'coardele',
  title: 'Coarde și distanța la centru',
  short: 'd² + (c : 2)² = r²',
  kind: 'full',
  scope: 'orice cerc',
  statement: `
    <p>Perpendiculara dusă din centrul cercului pe o coardă trece prin <b>mijlocul coardei</b>.</p>
    <p>Distanța <i>d</i> de la centru la coardă, jumătatea coardei și raza formează un triunghi dreptunghic, cu raza ca ipotenuză.</p>`,
  formula: 'd² + (c : 2)² = r²',
  margin: {
    statement: 'Cu cât coarda e mai aproape de centru, cu atât e mai lungă.',
    explore: 'Cea mai lungă coardă trece prin centru: atunci d = 0 și coarda e diametrul.',
    pitfalls: 'În Pitagora intră jumătatea coardei.',
  },
  explore: {
    title: 'Încearcă pe cerc',
    intro: 'Trage de {pt:A} sau de {pt:B}. Linia punctată e perpendiculara din centru pe coardă.',
    mount(host) {
      const M = (p: Record<string, { x: number; y: number }>) => mid(p.A, p.B);
      const fig = dragFig({
        start: { O: CO, A: at(210), B: at(330) },
        movable: ['A', 'B'],
        drag: dragOnCircle,
        circle: ['O', 'A'],
        overlays: [
          segOv((p) => [p.A, p.B], 'ink-line', 'main', 'seg:AB'),
          segOv((p) => [p.O, M(p)], 'aux dashed', 'aux', 'seg:OM'),
          segOv((p) => [p.O, p.A], 'aux', 'aux', 'seg:OA'),
          dotOv(M, 'M', pt(12, 14)),
          pathOv((p) => (lenCm(p.O, M(p)) < 0.05 ? '' : rightAnglePath(M(p), p.O, p.B, 8))),
          pathOv((p) => ticksPath(p.A, M(p), 1) + ' ' + ticksPath(M(p), p.B, 1), 'mark em'),
        ],
        readout: (p) => [
          { label: 'coarda AB', value: cmText(lenCm(p.A, p.B)) },
          { label: 'AM = MB', value: cmText(lenCm(p.A, M(p))), em: true },
          { label: 'distanța OM', value: cmText(lenCm(p.O, M(p))) },
          { label: 'raza', value: '2,5 cm' },
        ],
        check: () => 'Mijlocul coardei e mereu piciorul perpendicularei din centru. Valorile cu ≈ sunt rotunjite.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'r = 10 cm și coarda are 16 cm, deci d² = 10² − 16².',
      why: 'În triunghiul dreptunghic intră doar jumătate din coardă, adică 8 cm.',
      right: 'd² = 10² − 8² = 36, deci d = 6 cm.',
    },
    {
      wrong: 'r = 10 cm și coarda are 16 cm, deci d = 10 − 8 = 2 cm.',
      why: 'Teorema lui Pitagora leagă pătratele lungimilor, nu lungimile.',
      right: 'd = 6 cm, pentru că 6² + 8² = 10².',
    },
    {
      wrong: 'r = 10 cm și d = 6 cm, deci coarda are 8 cm.',
      why: '8 cm este doar jumătatea coardei, de la mijloc până la un capăt.',
      right: 'AM = 8 cm, deci AB = 2 · 8 = 16 cm.',
    },
  ],
  exercises,
  quiz,
};
