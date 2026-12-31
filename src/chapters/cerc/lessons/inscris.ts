import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, pathOv, textOv } from '../../../core/dragfig';
import { PolyScene } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, angleDeg } from '../../../core/geometry';
import { arcPath, bisectorPoint } from '../../../core/svg';
import { calc, arcWithout, arcWithoutD } from '../../common';
import { CO, CR, at, dragOnCircle, circFig } from '../kit';
import { unghiInscris } from '../formulas';
import { cpt } from './elemente';
import { num } from '../../../core/format';

const VARIANTS: [number, number][] = [
  [210, 330],
  [200, 300],
  [230, 320],
  [190, 345],
];

const proof: ProofDef = {
  intro: 'Folosim triunghiul isoscel format de două raze și unghiul exterior al unui triunghi.',
  hypothesis: '{pt:P}, {pt:A}, {pt:C} sunt pe un cerc cu centrul {pt:O}; {pt:O} e în interiorul unghiului {ang:APC}.',
  conclusion: '{ang:APC} = (măsura arcului {arc:AC}) : 2. Arătăm cazul când {pt:O} e în interior; celelalte cazuri se fac asemănător.',
  academic: [
    {
      title: 'Unghiul înscris',
      teorema: 'Măsura unui unghi înscris în cerc este jumătate din măsura arcului cuprins între laturile sale.',
      ipoteza: '𝒞({pt:O}, r); {pt:A}, {pt:P}, {pt:C} ∈ 𝒞; {pt:O} este în interiorul {ang:APC}.',
      concluzie: 'm({ang:APC}) = ½ · m(⌒{arc:AC}), unde ⌒{arc:AC} este arcul care nu conține {pt:P}.',
      pasi: [
        'Fie [{seg:PD}] diametru. Cum {pt:O} este în interiorul {ang:APC} și {pt:D} se află pe semidreapta [{seg:PO}, semidreapta [{seg:PD} este în interiorul {ang:APC}. Deci m({ang:APC}) = m({ang:APD}) + m({ang:DPC}), iar {pt:D} se află pe arcul ⌒{arc:AC}.',
        '{seg:OA} = {seg:OP} = r, deci {tri:AOP} este isoscel și {ang:OAP} ≡ {ang:OPA}. Notăm m({ang:OPA}) = x. Aici x < 90°, pentru că x este unghi la baza unui triunghi isoscel.',
        '{ang:AOD} este unghi exterior al {tri:AOP}, deci m({ang:AOD}) = x + x = 2x < 180°.',
        '{ang:AOD} este unghi la centru și 2x < 180°, deci arcul ⌒{arc:AD} este arc mic și m(⌒{arc:AD}) = 2x. Rezultă m({ang:APD}) = x = ½ · m(⌒{arc:AD}).',
        'La fel, m({ang:DPC}) = ½ · m(⌒{arc:DC}).',
        'Adunând: m({ang:APC}) = ½ · (m(⌒{arc:AD}) + m(⌒{arc:DC})) = ½ · m(⌒{arc:AC}). ∎',
      ],
    },
  ],
  otherLabel: 'pe alt unghi înscris',
  build(variant) {
    const [a, c] = VARIANTS[variant % VARIANTS.length];
    const O = CO;
    const Pp = at(90);
    const Dd = at(270);
    const A = at(a);
    const C = at(c);
    const S = new PolyScene({ O, P: Pp, A, C, D: Dd }, { circle: { c: 'O', r: CR }, label: 'unghiul înscris', center: O });
    for (const [n, q] of [['P', Pp], ['A', A], ['C', C]] as const) S.point(n, q, n, O, 16);
    S.seg('PA', Pp, A, 'ink-line').seg('PC', Pp, C, 'ink-line');
    S.path('arcAC', arcWithoutD(O, CR, A, C, Pp), 'em-line no-fill');
    S.arc('aP', Pp, A, C, 30, 'arc em');
    S.seg('PD', Pp, Dd, 'aux dashed', 'aux');
    S.point('O', O, 'O', pt(O.x + 30, O.y - 20), 14);
    S.point('D', Dd, 'D', O, 16);
    S.seg('OA', O, A, 'ink-line');
    S.ticks('tOA', O, A, 1).ticks('tOP', O, Pp, 1);
    S.arc('x1', Pp, A, Dd, 40, 'arc');
    S.arc('x2', A, O, Pp, 30, 'arc');
    S.label('lx1', bisectorPoint(Pp, A, Dd, 58), 'x', 'lbl val small');
    S.label('lx2', bisectorPoint(A, O, Pp, 46), 'x', 'lbl val small');
    S.arc('ext', O, A, Dd, 22, 'arc em', 2);
    S.label('l2x', bisectorPoint(O, A, Dd, 38), '2x', 'lbl val small em');
    S.seg('OC', O, C, 'ink-line');
    S.arc('ext2', O, Dd, C, 22, 'arc', 2);
    S.tag({ PA: 'seg:AP', PC: 'seg:CP', PD: 'seg:DP', OA: 'seg:OA', OC: 'seg:OC', arcAC: 'arc:AC', aP: 'ang:APC', x1: 'ang:APD', x2: 'ang:OAP', ext: 'ang:AOD', ext2: 'ang:COD' });
    for (const [n, k] of [['P', 'P'], ['A', 'A'], ['C', 'C'], ['O', 'O'], ['D', 'D']]) S.tag({ [`${n}-dot`]: `pt:${k}`, [`${n}-lbl`]: `pt:${k}` });
    const arc = arcWithout(O, A, C, Pp);
    S.label('form', pt(200, 272), `∢APC = ${Math.round(arc)}° : 2 = ${num(Math.round(arc) / 2)}°`, 'lbl hand-lbl em');
    return {
      scene: S.sc,
      steps: [
        {
          text: 'Unghiul {ang:APC} are vârful pe cerc și laturile sunt coarde: e un <b>unghi înscris</b>. Arcul dintre laturile lui e {arc:AC} (cel roșu). Vrem {ang:APC} = (măsura arcului {arc:AC}) : 2.',
          because: 'un unghi cu vârful pe cerc și laturile coarde se numește înscris',
          focus: ['PA', 'PC', 'arcAC'],
          apply: (s, an) => s.show(['P-dot', 'P-lbl', 'A-dot', 'A-lbl', 'C-dot', 'C-lbl', 'PA', 'PC', 'arcAC', 'aP'], an),
        },
        {
          text: 'Ducem diametrul {seg:PD}, prin centrul {pt:O}. Cum {pt:O} e în interiorul unghiului, {seg:PD} îl împarte în {ang:APD} și {ang:DPC}.',
          because: 'un diametru dus din vârf împarte unghiul în două, când centrul e în interior',
          focus: ['PD'],
          apply: (s, an) => s.show(['PD', 'O-dot', 'O-lbl', 'D-dot', 'D-lbl'], an),
        },
        {
          text: 'Ducem raza {seg:OA}. {tri:AOP} e isoscel ({seg:OA} = {seg:OP}). Deci {ang:OAP} = {ang:OPA}. Notăm fiecare unghi cu <i>x</i>.',
          because: 'un triunghi cu două laturi egale e isoscel, iar unghiurile de la bază ale unui isoscel sunt egale',
          focus: ['OA', 'PD'],
          apply: (s, an) => s.show(['OA', 'tOA', 'tOP', 'x1', 'x2', 'lx1', 'lx2'], an),
        },
        {
          text: '{ang:AOD} e unghi exterior al triunghiului {tri:AOP}. Deci {ang:AOD} = <i>x</i> + <i>x</i> = 2<i>x</i>.',
          because: 'unghiul exterior al unui triunghi e suma celor două unghiuri interioare neînvecinate',
          focus: ['OA', 'PD'],
          apply: (s, an) => s.show(['ext', 'l2x'], an),
        },
        {
          text: '{ang:AOD} e unghi la centru, deci egal cu măsura arcului {arc:AD}. Așa că {ang:APD} = <i>x</i> = (măsura arcului {arc:AD}) : 2.',
          because: 'unghiul la centru are măsura arcului dintre laturile lui',
          apply: () => undefined,
        },
        {
          text: 'La fel, cu raza {seg:OC}: {ang:DPC} = (măsura arcului {arc:DC}) : 2.',
          because: 'e același raționament, pe cealaltă jumătate',
          focus: ['OC', 'PD'],
          apply: (s, an) => s.show(['OC', 'ext2'], an),
        },
        {
          text: 'Adunăm cele două părți: <b>{ang:APC} = (măsura arcului {arc:AC}) : 2</b>.',
          because: 'arcul {arc:AC} e format din arcele {arc:AD} și {arc:DC}',
          focus: ['arcAC'],
          apply: (s, an) => s.show(['form'], an),
        },
      ],
    };
  },
};

const inscSketch = (aDeg: number, cDeg: number, label: string, angle: string, [V, A, C] = ['P', 'A', 'C']) => {
  const r = 3;
  return sketchFig({
    pts: { O: pt(0, 0), [V]: cpt(90, r), [A]: cpt(aDeg, r), [C]: cpt(cDeg, r) },
    circle: { c: 'O', r },
    segs: [
      { a: V, b: A, cls: 'ink-line' },
      { a: V, b: C, cls: 'ink-line' },
    ],
    angles: [{ v: V, a: A, b: C, t: angle, em: angle === '?' }],
    hlArc: { from: aDeg, to: cDeg },
    dots: ['O', V, A, C],
    notes: [{ at: cpt((aDeg + cDeg) / 2, r + 0.7), t: label, cls: 'lbl val small' }],
    w: 260,
  });
};

const ex = {
  problem: '<p>Punctele {pt:A}, {pt:P}, {pt:C} sunt pe un cerc, iar arcul {arc:AC} de pe partea opusă lui {pt:P} (colorat în figură) are 100°. Cât are {ang:APC}? Dar un unghi înscris într-un semicerc?</p>',
  figure: () => inscSketch(220, 320, '100°', '?'),
  steps: [
    `Unghiul înscris e jumătate din arc: ${calc(`∢APC = 100° : 2 = ${unghiInscris(100)}°`)}`,
    'Un semicerc are 180°.',
    `Unghiul înscris în semicerc e mereu drept: ${calc('180° : 2 = 90°')}`,
  ],
  answer: 'Răspuns: <span class="mono">50° și 90°</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'insc-din-arc',
    make(rng) {
      const arc = 2 * rng.int(20, 170);
      return {
        type: 'numeric',
        prompt: `<p>Punctele {pt:A}, {pt:B}, {pt:M} sunt pe un cerc. Arcul {arc:AB} de pe partea opusă lui {pt:M} (colorat în figură) are ${arc}°. Cât are {ang:AMB}?</p>`,
        figure: () => inscSketch(270 - arc / 2, 270 + arc / 2, `${arc}°`, '?', ['M', 'A', 'B']),
        answer: unghiInscris(arc),
        unit: '°',
        mistakes: [
          { value: arc, msg: 'Așa ar fi unghiul la centru. Unghiul înscris e jumătate din arc.' },
          { value: 2 * arc, msg: 'Unghiul înscris e jumătate din arc, nu dublul lui.' },
          { value: (360 - arc) / 2, msg: 'Ai luat arcul pe care stă M. Arcul cuprins între laturile unghiului e celălalt.' },
        ],
        help: { words: `Punctul M e pe cerc, deci ∢AMB e unghi înscris. Arcul cuprins între laturile lui e arcul AB pe care nu stă M. Aici are ${arc}°.`, life: `Stai pe marginea unei piste rotunde și privești o bucată din ea. Unghiul privirii tale are jumătate din măsura bucății văzute.`, steps: [`Arcul AB (fără M) are ${arc}°.`, `Unghiul înscris e jumătate din arcul cuprins între laturile lui.`, `∢AMB = ${arc}° : 2 = ${arc / 2}°.`] },
        hints: ['∢AMB are vârful pe cerc: e unghi înscris.', 'Unghiul înscris = arcul dintre laturile lui : 2.', `${arc}° : 2.`],
        explain: `<p>${calc(`∢AMB = ${arc}° : 2 = ${arc / 2}°`)}</p>`,
      };
    },
  },
  {
    id: 'insc-arc-din-unghi',
    make(rng) {
      const u = rng.int(15, 85);
      return {
        type: 'numeric',
        prompt: `<p>Unghiul înscris {ang:APB} are ${u}°. Cât are arcul {arc:AB} cuprins între laturile lui?</p>`,
        figure: () => inscSketch(270 - u, 270 + u, '?', `${u}°`, ['P', 'A', 'B']),
        answer: 2 * u,
        unit: '°',
        mistakes: [
          { value: u / 2, msg: 'Arcul e dublul unghiului înscris, nu jumătatea.' },
          { value: u, msg: 'Arcul e egal cu unghiul la centru, nu cu cel înscris.' },
        ],
        help: { words: `Unghiul înscris APB are vârful P pe cerc. Arcul AB, cuprins între laturile lui, e bucata de cerc privită. Știm unghiul, căutăm arcul.`, life: `Gândește-te la arc ca la o felie întreagă de tort, iar la unghiul înscris ca la jumătate din ea. Jumătatea are ${u}°, deci felia întreagă are de două ori mai mult.`, steps: [`Unghiul înscris APB are ${u}°.`, `Arcul AB e de două ori mai mare decât unghiul înscris.`, `Arcul AB = 2 · ${u}° = ${2 * u}°.`] },
        hints: ['Unghiul înscris = arcul : 2.', 'Deci arcul = 2 · unghiul înscris.', `2 · ${u}°.`],
        explain: `<p>${calc(`arcul AB = 2 · ${u}° = ${2 * u}°`)}</p>`,
      };
    },
  },
  {
    id: 'insc-din-centru',
    make(rng) {
      const u = 2 * rng.int(20, 85);
      return {
        type: 'numeric',
        prompt: `<p>Pe cercul cu centrul {pt:O} sunt punctele {pt:A}, {pt:B}, {pt:M}, cu {ang:AOB} = ${u}°, iar {pt:M} e pe arcul mare {arc:AB}. Cât are {ang:AMB}?</p>`,
        figure: () =>
          circFig({
            on: { A: 270 - u / 2, B: 270 + u / 2, M: 90 },
            segs: [['O', 'A'], ['O', 'B'], ['M', 'A'], ['M', 'B']],
            angles: [
              { v: 'O', a: 'A', b: 'B', t: `${u}°` },
              { v: 'M', a: 'A', b: 'B', t: '?', em: true },
            ],
          }),
        answer: u / 2,
        unit: '°',
        mistakes: [
          { value: u, msg: 'Unghiul înscris e jumătate din unghiul la centru care cuprinde același arc.' },
          { value: 2 * u, msg: 'Invers: unghiul înscris e mai mic, jumătate.' },
        ],
        help: { words: `∢AOB are vârful în O, centrul cercului: e unghi la centru. ∢AMB are vârful M pe cerc: e unghi înscris. Amândouă privesc același arc AB.`, life: `Doi copii privesc aceeași bucată din marginea unei farfurii, unul din mijloc și unul de pe margine. Cel din mijloc o vede sub un unghi de două ori mai mare.`, steps: [`Unghiul la centru are ${u}°, deci arcul AB are ${u}°.`, `Unghiul înscris AMB privește același arc, deci e jumătate din el.`, `∢AMB = ${u}° : 2 = ${u / 2}°.`] },
        hints: ['∢AOB e unghi la centru: arcul AB are tot ' + u + '°.', '∢AMB e unghi înscris în același arc.', `${u}° : 2.`],
        explain: `<p>${calc(`arcul AB = ${u}°`)}${calc(`∢AMB = ${u}° : 2 = ${u / 2}°`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'insc-q',
    make(rng) {
      const arc = 20 * rng.int(3, 8);
      const a = 270 - arc / 2;
      return {
        type: 'numeric',
        prompt: `<p>Arcul {arc:AC} de pe partea opusă lui {pt:P} (colorat în figură) are ${arc}°. Cât are {ang:APC}?</p>`,
        figure: () => inscSketch(a, a + arc, `${arc}°`, '?'),
        answer: arc / 2,
        unit: '°',
        mistakes: [{ value: arc, msg: 'Unghiul înscris e jumătate din arc.' }],
        explain: `<p>${calc(`${arc}° : 2 = ${arc / 2}°`)}</p>`,
      };
    },
  },
  {
    id: 'insc-q-semicerc',
    make: () => ({
      type: 'numeric',
      prompt: '<p>{seg:AB} e diametru, iar {pt:M} e un punct pe cerc, diferit de {pt:A} și {pt:B}. Cât are {ang:AMB}?</p>',
      figure: () =>
        circFig({
          on: { A: 180, B: 0, M: 70 },
          segs: [['A', 'B'], ['M', 'A'], ['M', 'B']],
          angles: [{ v: 'M', a: 'A', b: 'B', t: '?', em: true }],
        }),
      answer: 90,
      unit: '°',
      mistakes: [
        { value: 180, msg: 'Semicercul (arcul) are 180°. Unghiul înscris e jumătate.' },
        { value: 45, msg: 'Arcul cuprins e un semicerc, de 180°; jumătate e 90°.' },
      ],
      explain: '<p>Arcul {arc:AB} e semicerc, de 180°, deci {ang:AMB} = 90°.</p>',
    }),
  },
  {
    id: 'insc-q-egale',
    make: () => ({
      type: 'choice',
      prompt: '<p>Punctele {pt:M} și {pt:N} sunt pe același arc al cercului, de aceeași parte a coardei {seg:AB}. Ce relație e între {ang:AMB} și {ang:ANB}?</p>',
      figure: () =>
        circFig({
          on: { A: 215, B: 325, M: 75, N: 120 },
          segs: [['M', 'A'], ['M', 'B'], ['N', 'A'], ['N', 'B']],
          angles: [
            { v: 'M', a: 'A', b: 'B' },
            { v: 'N', a: 'A', b: 'B' },
          ],
        }),
      options: [
        { text: 'sunt egale', correct: true },
        { text: '∢AMB e dublul lui ∢ANB', why: 'Dublul ar fi unghiul la centru, nu alt unghi înscris.' },
        { text: 'sunt suplementare', why: 'Suplementare ar fi dacă M și N ar fi de o parte și de alta a coardei.' },
        { text: 'depinde unde sunt M și N', why: 'Cât timp sunt pe același arc, ambele cuprind același arc AB.' },
      ],
      explain: 'Ambele sunt jumătate din același arc AB, deci sunt egale.',
    }),
  },
];

export const inscrisLesson: LessonDef = {
  id: 'unghiul-inscris',
  title: 'Unghiul înscris în cerc',
  short: 'jumătate din arcul cuprins',
  kind: 'full',
  scope: 'orice cerc',
  statement: `
    <p>Un <b>unghi înscris</b> are vârful pe cerc, iar laturile lui taie cercul.</p>
    <p>Măsura lui e <b>jumătate din măsura arcului</b> cuprins între laturi.</p>
    <p>De aici: un unghi înscris într-un <b>semicerc</b> e <b>drept</b>, iar două unghiuri înscrise care cuprind același arc sunt <b>egale</b>.</p>`,
  formula: '∢APB = arcul AB : 2',
  margin: {
    statement: 'Unghiul la centru pe același arc e de două ori mai mare.',
    explore: 'Mută P pe cerc: cât timp nu trece peste A sau B, unghiul nu se schimbă.',
    pitfalls: 'Ia arcul dintre laturi, nu pe cel pe care stă vârful.',
  },
  explore: {
    title: 'Încearcă pe cerc',
    intro: 'Trage de {pt:P}, {pt:A} sau {pt:B}. Unghiul roșu are vârful pe cerc; cel albastru, în centru.',
    mount(host) {
      const fig = dragFig({
        start: { O: CO, P: at(100), A: at(210), B: at(330) },
        movable: ['P', 'A', 'B'],
        drag: dragOnCircle,
        circle: ['O', 'A'],
        overlays: [
          segOv((p) => [p.P, p.A], 'ink-line', 'main', 'seg:AP'),
          segOv((p) => [p.P, p.B], 'ink-line', 'main', 'seg:BP'),
          segOv((p) => [p.O, p.A], 'aux', 'aux', 'seg:OA'),
          segOv((p) => [p.O, p.B], 'aux', 'aux', 'seg:OB'),
          pathOv((p) => arcWithoutD(p.O, CR, p.A, p.B, p.P), 'em-line no-fill', 'main', 'arc:AB'),
          pathOv((p) => arcPath(p.P, p.A, p.B, 26), 'arc em', 'marks', 'ang:APB'),
          textOv((p) => ({ at: bisectorPoint(p.P, p.A, p.B, 46), t: `${Math.round(angleDeg(p.A, p.P, p.B) * 10) / 10}°`.replace('.', ',') }), 'lbl val small em'),
        ],
        readout: (p) => {
          const arc = Math.round(arcWithout(p.O, p.A, p.B, p.P));
          return [
            { label: 'arcul AB de pe partea opusă lui P', value: `${arc}°` },
            { label: '∢APB', value: `${arc / 2}°`.replace('.', ','), em: true },
          ];
        },
        check: (p) =>
          Math.round(arcWithout(p.O, p.A, p.B, p.P)) === 180
            ? '{seg:AB} e acum diametru: unghiul înscris e <b>drept</b>.'
            : 'Unghiul înscris e mereu jumătate din arcul roșu.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Celelalte două cazuri: centrul pe o latură sau în afara unghiului',
      tag: 'în plus',
      ipoteza: 'Unghiul înscris {ang:APC}, cu centrul {pt:O} pe o latură sau în afara unghiului.',
      concluzie: '{ang:APC} = arcul {arc:AC} : 2.',
      pasi: [
        'Demonstrația e făcută cu centrul în interiorul unghiului. Celelalte două cazuri se reduc la ea.',
        'Centrul pe o latură: {seg:PC} e diametru. Atunci {ang:APC} e cazul din pașii 3 și 4 (triunghiul {tri:OAP} e isoscel, iar {ang:AOC} e exterior). Deci {ang:APC} = arcul {arc:AC} : 2.',
        'Centrul în afara unghiului: ducem diametrul {seg:PD}. Dacă {pt:A} e între {pt:D} și {pt:C} pe arc, {ang:APC} = {ang:DPC} − {ang:DPA}.',
        'Fiecare dintre ele e jumătate din arcul lui (cazul precedent), deci {ang:APC} = (arcul {arc:DC} − arcul {arc:DA}) : 2 = arcul {arc:AC} : 2.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'Arcul AB cuprins între laturi are 100°, deci ∢APB = 100°.',
      why: 'Unghiul la centru e egal cu arcul. Cel înscris are jumătate din el.',
      right: '∢APB = 100° : 2 = 50°.',
    },
    {
      wrong: 'P este pe arcul AB de 260°, deci ∢APB = 260° : 2 = 130°.',
      why: 'Contează arcul dintre laturile unghiului, adică cel de pe partea opusă lui P.',
      right: 'Arcul cuprins are 360° − 260° = 100°, deci ∢APB = 50°.',
    },
    {
      wrong: 'AB este diametru, deci ∢APB = 180°.',
      why: 'Semicercul are 180°. Unghiul înscris are jumătate din el.',
      right: '∢APB = 180° : 2 = 90°.',
    },
  ],
  exercises,
  quiz,
};
