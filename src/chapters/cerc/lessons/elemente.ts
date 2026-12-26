import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, pathOv, textOv } from '../../../core/dragfig';
import { PolyScene, pivotAt, rot } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt } from '../../../core/geometry';
import { arcPath, bisectorPoint, labelBeside } from '../../../core/svg';
import { calc, minorArcD, minorArc } from '../../common';
import { CO, CR, at, dragOnCircle, circFig } from '../kit';
import { arcMare } from '../formulas';

/** Punct pe cerc pentru schițe (cm, cu y în sus). */
export const cpt = (deg: number, r: number) => pt(r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180));

const VARIANTS: [number, number, number][] = [
  [150, 70, -10],
  [170, 50, 40],
  [130, 80, -40],
  [200, 60, 20],
];

const proof: ProofDef = {
  intro: 'Arătăm că două coarde egale „văd” din centru unghiuri egale, deci taie arce egale.',
  hypothesis: 'Coardele {seg:AB} și {seg:CD} ale aceluiași cerc sunt egale; {pt:O} e centrul.',
  conclusion: 'Unghiurile la centru sunt egale, {ang:AOB} = {ang:COD}, iar arcele sunt egale, arc {arc:AB} = arc {arc:CD}.',
  academic: [
    {
      title: 'Coarde congruente, unghiuri la centru congruente, arce congruente',
      teorema: 'În același cerc, coardelor congruente le corespund unghiuri la centru congruente și arce mici congruente.',
      ipoteza: '𝒞({pt:O}, r); [{seg:AB}] și [{seg:CD}] coarde; [{seg:AB}] ≡ [{seg:CD}].',
      concluzie: '{ang:AOB} ≡ {ang:COD} și ⌒{arc:AB} ≡ ⌒{arc:CD} (arcele mici).',
      pasi: [
        '[{seg:OA}] ≡ [{seg:OB}] ≡ [{seg:OC}] ≡ [{seg:OD}] (raze ale aceluiași cerc).',
        'Dacă [{seg:AB}] este diametru, atunci {seg:AB} = 2r. Cum {seg:CD} = {seg:AB}, și [{seg:CD}] este diametru. Ambele unghiuri la centru au 180°, iar arcele sunt semicercuri, deci concluzia e adevărată.',
        'Dacă [{seg:AB}] nu este diametru, atunci {pt:O} ∉ {seg:AB}, iar {tri:AOB} și {tri:COD} există ({pt:O} ∉ {seg:CD}, pentru că {seg:CD} = {seg:AB} < 2r).',
        'În {tri:AOB} și {tri:COD}: [{seg:OA}] ≡ [{seg:OC}], [{seg:OB}] ≡ [{seg:OD}], [{seg:AB}] ≡ [{seg:CD}] (ipoteză). Rezultă {tri:AOB} ≡ {tri:COD} (L.L.L.).',
        'Din congruență, {ang:AOB} ≡ {ang:COD} (sunt unghiurile opuse laturilor congruente [{seg:AB}] și [{seg:CD}]).',
        'Măsura unui arc mic este egală cu măsura unghiului la centru care cuprinde arcul. Deci ⌒{arc:AB} ≡ ⌒{arc:CD}. ∎',
      ],
    },
  ],
  otherLabel: 'cu alte coarde',
  build(variant) {
    const [a, span, c] = VARIANTS[variant % VARIANTS.length];
    const O = CO;
    const A = at(a);
    const B = at(a - span);
    const C = at(c);
    const D = at(c - span);
    const P = new PolyScene({ O, A, B, C, D }, { circle: { c: 'O', r: CR }, label: 'coarde egale, unghiuri la centru egale', center: O });
    P.point('O', O, 'O', pt(O.x - 30, O.y + 30), 14);
    for (const [n, q] of [['A', A], ['B', B], ['C', C], ['D', D]] as const) P.point(n, q, n, O, 16);
    P.seg('AB', A, B, 'ink-line').seg('CD', C, D, 'ink-line');
    P.ticks('tAB', A, B, 1).ticks('tCD', C, D, 1);
    P.seg('OA', O, A, 'aux').seg('OB', O, B, 'aux').seg('OC', O, C, 'aux').seg('OD', O, D, 'aux');
    P.ticks('t1', O, A, 2).ticks('t2', O, B, 2).ticks('t3', O, C, 2).ticks('t4', O, D, 2);
    P.fill('f1', [O, A, B], 'fill-piece blue');
    P.fill('f2', [O, C, D], 'fill-piece');
    P.fill('mv', [O, A, B], 'fill-piece blue');
    P.arc('u1', O, A, B, 26, 'arc em');
    P.arc('u2', O, C, D, 26, 'arc em');
    P.path('arc1', minorArcD(O, CR, B, A), 'em-line no-fill');
    P.path('arc2', minorArcD(O, CR, D, C), 'em-line no-fill');
    pivotAt(P.sc.get('mv'), O);
    P.tag({ AB: 'seg:AB', CD: 'seg:CD', OA: 'seg:OA', OB: 'seg:OB', OC: 'seg:OC', OD: 'seg:OD', f1: 'tri:AOB', f2: 'tri:COD', u1: 'ang:AOB', u2: 'ang:COD', arc1: 'arc:AB', arc2: 'arc:CD' });
    for (const n of ['O', 'A', 'B', 'C', 'D']) P.tag({ [`${n}-dot`]: `pt:${n}`, [`${n}-lbl`]: `pt:${n}` });
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Se dă cercul cu centrul {pt:O} și două coarde egale: {seg:AB} = {seg:CD}.',
          because: 'ipoteza e punctul de plecare: ce se dă e tot ce avem voie să folosim la început',
          focus: ['AB', 'CD'],
          apply: (s, an) => s.show(['O-dot', 'O-lbl', 'A-dot', 'A-lbl', 'B-dot', 'B-lbl', 'C-dot', 'C-lbl', 'D-dot', 'D-lbl', 'AB', 'CD', 'tAB', 'tCD'], an),
        },
        {
          text: 'Ducem razele {seg:OA}, {seg:OB}, {seg:OC}, {seg:OD}. Toate au aceeași lungime.',
          because: 'toate razele aceluiași cerc sunt egale',
          focus: ['OA', 'OB', 'OC', 'OD'],
          apply: (s, an) => s.show(['OA', 'OB', 'OC', 'OD', 't1', 't2', 't3', 't4'], an),
        },
        {
          text: 'Triunghiurile {tri:AOB} și {tri:COD} au câte trei laturi egale: {seg:OA} = {seg:OC}, {seg:OB} = {seg:OD}, {seg:AB} = {seg:CD}. Deci {tri:AOB} ≡ {tri:COD} (cazul LLL).',
          because: 'trei perechi de laturi egale înseamnă triunghiuri congruente (cazul LLL)',
          focus: ['OA', 'OB', 'OC', 'OD', 'AB', 'CD'],
          apply: (s, an) => s.show(['f1', 'f2'], an),
        },
        {
          text: 'Triunghiul {tri:AOB} se poate muta peste {tri:COD} printr-o rotație sau o oglindire.',
          because: 'triunghiurile congruente se pot suprapune prin mișcare',
          apply: async (s, an) => {
            await s.show(['mv'], an);
            await s.move('mv', rot(a - c), an, 1300);
            s.hide(['mv']);
          },
        },
        {
          text: 'Din congruență, {ang:AOB} = {ang:COD}.',
          because: 'în triunghiuri congruente, unghiurile opuse laturilor egale sunt egale',
          focus: ['u1', 'u2'],
          apply: (s, an) => s.show(['u1', 'u2'], an),
        },
        {
          text: 'Unghiul la centru are măsura arcului dintre laturile lui. Deci <b>arc {arc:AB} = arc {arc:CD}</b>.',
          because: 'unghiul la centru are măsura arcului dintre laturile lui',
          focus: ['arc1', 'arc2'],
          apply: (s, an) => s.show(['arc1', 'arc2'], an),
        },
      ],
    };
  },
};

/** Schița cu unghi la centru. Raza OA e marcată cu r; Eticheta e doar „r”: cât e raza spune enunțul. */
const circSketch = (deg: number) => {
  const r = 3;
  return sketchFig({
    pts: { O: pt(0, 0), A: cpt(200, r), B: cpt(200 - deg, r) },
    circle: { c: 'O', r },
    segs: [
      { a: 'O', b: 'A', cls: 'ink-line' },
      { a: 'O', b: 'B', cls: 'ink-line' },
    ],
    angles: [{ v: 'O', a: 'B', b: 'A', t: `${deg}°` }],
    // sub raza OA, ca să nu se lovească de unghi și de numele punctelor
    notes: [{ at: pt(cpt(200, r).x / 2 + 0.1, cpt(200, r).y / 2 - 0.62), t: 'r', cls: 'lbl vlbl' }],
    dots: ['O', 'A', 'B'],
    w: 240,
  });
};

const ex = {
  problem: '<p>Cercul cu centrul {pt:O} are raza de 5 cm. Punctele {pt:A} și {pt:B} sunt pe cerc, iar {ang:AOB} = 70°. Află diametrul, arcul mic {arc:AB} și arcul mare {arc:AB}.</p>',
  figure: () => circSketch(70),
  steps: [
    `Diametrul e dublul razei: ${calc('d = 2 · 5 = 10 cm')}`,
    `Arcul mic are măsura unghiului la centru: ${calc('arcul mic AB = 70°')}`,
    `Tot cercul are 360°: ${calc(`arcul mare AB = 360° − 70° = ${arcMare(70)}°`)}`,
  ],
  answer: 'Răspuns: <span class="mono">10 cm, 70°, 290°</span>.',
};

const RATIOS: [number, number, number][] = [
  [1, 2, 3],
  [2, 3, 4],
  [1, 3, 5],
  [3, 4, 5],
  [1, 2, 5],
  [4, 5, 6],
  [1, 1, 2],
];

const exercises: ExerciseGen[] = [
  {
    id: 'cerc-arc-mare',
    make(rng) {
      const u = rng.int(20, 170);
      return {
        type: 'numeric',
        prompt: `<p>Punctele {pt:A} și {pt:B} sunt pe cercul cu centrul {pt:O}, iar {ang:AOB} = ${u}°. Cât are arcul mare {arc:AB}?</p>`,
        figure: () => circSketch(u),
        answer: arcMare(u),
        unit: '°',
        mistakes: [
          { value: u, msg: `Arcul mic are ${u}°. Arcul mare e restul cercului.` },
          { value: 180 - u, msg: 'Tot cercul are 360°, nu 180°.' },
        ],
        help: { words: `A și B împart cercul în două arce. Unul e mic, unul e mare. Unghiul la centru AOB are tot atâtea grade cât arcul mic. Căutăm arcul mare, adică restul cercului.`, life: `Tai o pizza în două bucăți. Felia mică are ${u}°, cât unghiul din centru. Cealaltă bucată e tot restul pizzei.`, steps: [`Tot cercul are 360°.`, `Arcul mic AB are ${u}°, ca unghiul la centru.`, `Arcul mare e restul cercului: 360° − ${u}°.`, `360° − ${u}° = ${360 - u}°. Arcul mare AB are ${360 - u}°.`] },
        hints: ['Arcul mic are măsura unghiului la centru.', 'Arcul mic și arcul mare formează tot cercul.', `360° − ${u}°.`],
        explain: `<p>${calc(`360° − ${u}° = ${360 - u}°`)}</p>`,
      };
    },
  },
  {
    id: 'cerc-diametru',
    make(rng) {
      const r = rng.int(2, 30);
      const fromR = rng.next() < 0.5;
      return {
        type: 'numeric',
        prompt: fromR ? `<p>Un cerc are raza de ${r} cm. Cât are diametrul?</p>` : `<p>Un cerc are diametrul de ${2 * r} cm. Cât are raza?</p>`,
        answer: fromR ? 2 * r : r,
        figure: () =>
          circFig({
            on: { A: 180, B: 0 },
            segs: [['A', 'B']],
            sides: fromR ? [{ a: 'O', b: 'B', t: `${r} cm` }, { a: 'A', b: 'B', t: '?', em: true, at: 0.2 }] : [{ a: 'A', b: 'B', t: `${2 * r} cm`, at: 0.2 }, { a: 'O', b: 'B', t: '?', em: true }],
            dashed: [['O', 'B']],
          }),
        unit: 'cm',
        mistakes: fromR ? [{ value: r / 2, msg: 'Diametrul e dublul razei, nu jumătatea.' }] : [{ value: 4 * r, msg: 'Raza e jumătate din diametru.' }],
        help: { words: `${fromR ? 'Raza merge din centru până la marginea cercului. Diametrul trece prin centru și unește două margini opuse. Știm raza, căutăm diametrul.' : 'Diametrul trece prin centru și unește două margini opuse. Raza e jumătate din el. Știm diametrul, căutăm raza.'}`, life: `${fromR ? 'La o roată de bicicletă, o spiță merge din mijloc la margine. Ea e raza. Două spițe opuse, puse cap la cap, fac diametrul.' : 'La o roată de bicicletă, linia peste toată roata e diametrul. O spiță, din mijloc până la margine, e jumătate din ea. Ea e raza.'}`, steps: [`${fromR ? `Raza e ${r} cm.` : `Diametrul e ${2 * r} cm.`}`, `${fromR ? 'Diametrul e format din două raze: d = 2 · r.' : 'Raza e jumătate din diametru: r = d : 2.'}`, `${fromR ? `d = 2 · ${r} = ${2 * r} cm.` : `r = ${2 * r} : 2 = ${r} cm.`}`] },
        hints: ['Diametrul trece prin centru, de la o margine la alta.', 'Diametrul e format din două raze.', fromR ? `d = 2 · ${r}.` : `r = ${2 * r} : 2.`],
        explain: fromR ? `<p>${calc(`d = 2 · ${r} = ${2 * r} cm`)}</p>` : `<p>${calc(`r = ${2 * r} : 2 = ${r} cm`)}</p>`,
      };
    },
  },
  {
    id: 'cerc-arce-raport',
    make(rng) {
      const [p, q, s] = rng.pick(RATIOS);
      const part = 360 / (p + q + s);
      return {
        type: 'numeric',
        prompt: `<p>Trei puncte împart cercul în trei arce, în raportul ${p} : ${q} : ${s}. Cât are cel mai mare arc?</p>`,
        figure: () => {
          const a1 = 90;
          const a2 = a1 + p * part;
          const a3 = a2 + q * part;
          return circFig({
            on: { A: a1, B: a2, C: a3 },
            segs: [['A', 'B'], ['B', 'C'], ['C', 'A']],
            arcs: [
              { from: a1, to: a2, t: `${p}` },
              { from: a2, to: a3, t: `${q}` },
              { from: a3, to: a1 + 360, t: `${s}` },
            ],
          });
        },
        answer: s * part,
        unit: '°',
        mistakes: [
          { value: (180 / (p + q + s)) * s, msg: 'Tot cercul are 360°, nu 180°.' },
          { value: part, msg: `${part}° e doar o parte. Cel mai mare arc are mai multe părți.` },
        ],
        help: { words: `Raportul ${p} : ${q} : ${s} arată câte părți egale are fiecare arc. O parte are aceeași măsură la toate arcele. Căutăm arcul cu cele mai multe părți.`, life: `Pizza are ${p + q + s} felii egale. Un copil ia ${p === 1 ? 'o felie' : `${p} felii`}, altul ${q}, altul ${s}. Cel cu cele mai multe felii are cel mai mare arc.`, steps: [`Adunăm părțile: ${p} + ${q} + ${s} = ${p + q + s}.`, `Cele ${p + q + s} părți umplu tot cercul: 360°.`, `O parte are 360° : ${p + q + s} = ${part}°.`, `Cel mai mare arc are ${s} părți.`, `${s} · ${part}° = ${s * part}°.`] },
        hints: [`Arcele au ${p}, ${q} și ${s} părți egale.`, `În total ${p + q + s} părți = 360°.`, `O parte = ${part}°; cel mai mare arc are ${s} părți.`],
        explain: `<p>${calc(`360° : ${p + q + s} = ${part}°`)}${calc(`${s} · ${part}° = ${s * part}°`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'cerc-q-arc',
    make(rng) {
      const u = 10 * rng.int(3, 16);
      return {
        type: 'numeric',
        prompt: `<p>{ang:AOB} = ${u}°, unde {pt:O} e centrul cercului. Cât are arcul mic {arc:AB}?</p>`,
        figure: () => circSketch(u),
        answer: u,
        unit: '°',
        mistakes: [
          { value: u / 2, msg: 'Unghiul înscris are jumătate din arc. Unghiul la centru e cât arcul.' },
          { value: 360 - u, msg: 'Acesta e arcul mare.' },
        ],
        explain: `<p>Unghiul la centru are aceeași măsură ca arcul: ${u}°.</p>`,
      };
    },
  },
  {
    id: 'cerc-q-coarda',
    make: () => ({
      type: 'choice',
      prompt: '<p>Care e cea mai lungă coardă a unui cerc?</p>',
      figure: () =>
        circFig({
          on: { A: 200, B: 20, C: 110, D: 250, E: 340, F: 290 },
          segs: [['A', 'B'], ['C', 'D'], ['E', 'F']],
        }),
      options: [
        { text: 'diametrul', correct: true },
        { text: 'raza', why: 'Raza nu e coardă: un capăt al ei e centrul, nu un punct de pe cerc.' },
        { text: 'oricare, toate sunt egale', why: 'Coardele pot avea lungimi diferite. Cu cât sunt mai aproape de centru, cu atât sunt mai lungi.' },
        { text: 'arcul', why: 'Arcul e o bucată din cerc, nu un segment.' },
      ],
      explain: 'Coarda care trece prin centru e diametrul: are 2r și e cea mai lungă.',
    }),
  },
  {
    id: 'cerc-q-isoscel',
    make(rng) {
      const u = 2 * rng.int(10, 80);
      return {
        type: 'numeric',
        prompt: `<p>{pt:A} și {pt:B} sunt pe cercul cu centrul {pt:O}, iar {ang:AOB} = ${u}°. Cât are {ang:OAB}?</p>`,
        figure: () =>
          circFig({
            on: { A: 270 - u / 2, B: 270 + u / 2 },
            segs: [['O', 'A'], ['O', 'B'], ['A', 'B']],
            angles: [
              { v: 'O', a: 'A', b: 'B', t: `${u}°` },
              { v: 'A', a: 'O', b: 'B', t: '?', em: true },
            ],
          }),
        answer: (180 - u) / 2,
        unit: '°',
        mistakes: [
          { value: 180 - u, msg: 'Triunghiul AOB e isoscel (OA = OB). Cele două unghiuri egale au împreună ' + (180 - u) + '°.' },
          { value: u / 2, msg: 'OA și OB sunt raze, deci triunghiul AOB e isoscel. Folosește suma unghiurilor.' },
        ],
        explain: `<p>{seg:OA} = {seg:OB} (raze), deci ${calc(`∢OAB = (180° − ${u}°) : 2 = ${(180 - u) / 2}°`)}</p>`,
      };
    },
  },
];

export const elementeLesson: LessonDef = {
  id: 'elementele-cercului',
  title: 'Elementele cercului și unghiul la centru',
  short: 'rază, coardă, diametru, arc',
  kind: 'full',
  scope: 'orice cerc',
  statement: `
    <p>Un <b>cerc</b> cu centrul {pt:O} și raza <i>r</i> e format din toate punctele aflate la distanța <i>r</i> de {pt:O}. Raza e segmentul {seg:OA}, de la centru la un punct {pt:A} de pe cerc: <i>r</i> = {seg:OA}.</p>
    <p>O <b>coardă</b> unește două puncte de pe cerc. Coarda care trece prin centru e <b>diametrul</b>: d = 2r. O bucată de cerc dintre două puncte e un <b>arc</b>. Două puncte {pt:A} și {pt:B} împart cercul în două arce: <b>arcul mic</b> e cel mai scurt dintre ele, <b>arcul mare</b> e restul. Dacă {seg:AB} e diametru, arcele sunt egale.</p>
    <p>Un <b>unghi la centru</b> are vârful în {pt:O}. Măsura lui e egală cu <b>măsura arcului</b> dintre laturile lui. Tot cercul are 360°.</p>
    <p>Coarde egale corespund unor arce mici egale (și invers).</p>`,
  formula: 'd = 2r<br>m(∢AOB) = m(arc AB)',
  margin: {
    statement: 'Arcele se măsoară în grade, ca unghiurile.',
    explore: 'Arcul roșu are exact câte grade are unghiul din O.',
    pitfalls: 'Raza nu e coardă.',
  },
  explore: {
    title: 'Încearcă pe cerc',
    intro: 'Trage de {pt:A} sau de {pt:B} pe cerc.',
    mount(host) {
      const fig = dragFig({
        start: { O: CO, A: at(150), B: at(40) },
        movable: ['A', 'B'],
        drag: dragOnCircle,
        circle: ['O', 'A'],
        overlays: [
          segOv((p) => [p.O, p.A], 'ink-line', 'main', 'seg:OA'),
          segOv((p) => [p.O, p.B], 'ink-line', 'main', 'seg:OB'),
          segOv((p) => [p.A, p.B], 'aux dashed', 'aux', 'seg:AB'),
          textOv((p) => ({ at: labelBeside(p.O, p.A, p.B, 14), t: 'r' }), 'lbl vlbl'),
          pathOv((p) => minorArcD(p.O, CR, p.A, p.B), 'em-line no-fill', 'main', 'arc:AB'),
          pathOv((p) => arcPath(p.O, p.A, p.B, 22), 'arc em', 'marks', 'ang:AOB'),
          textOv((p) => ({ at: bisectorPoint(p.O, p.A, p.B, 44), t: `${Math.round(minorArc(p.O, p.A, p.B))}°` }), 'lbl val small em'),
        ],
        readout: (p) => {
          const u = Math.round(minorArc(p.O, p.A, p.B));
          return [
            { label: '∢AOB', value: `${u}°` },
            { label: 'arcul mic AB', value: `${u}°`, em: true },
            { label: 'arcul mare AB', value: `${360 - u}°` },
          ];
        },
        check: (p) => (Math.round(minorArc(p.O, p.A, p.B)) === 180 ? 'Acum {seg:AB} trece prin centru: e un <b>diametru</b>, iar arcele sunt semicercuri.' : 'Unghiul la centru și arcul mic au mereu aceeași măsură.'),
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'Raza este de 5 cm, deci diametrul = 5 : 2 = 2,5 cm.',
      why: 'Diametrul e format din două raze, deci este mai lung decât raza.',
      right: 'd = 2 · 5 = 10 cm.',
    },
    {
      wrong: 'Arcul mic AB are 70°, deci arcul mare AB = 180° − 70° = 110°.',
      why: 'Cele două arce formează tot cercul, care are 360°.',
      right: 'Arcul mare = 360° − 70° = 290°.',
    },
    {
      wrong: 'Unghiul la centru AOB cuprinde un arc de 80°, deci ∢AOB = 80° : 2 = 40°.',
      why: 'Doar unghiul înscris, cu vârful pe cerc, are jumătate din arc. Aici vârful e în centru.',
      right: '∢AOB = 80°.',
    },
  ],
  exercises,
  quiz,
};
