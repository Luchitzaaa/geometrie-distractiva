// Antrenamentul în plus pentru capitolul Paralelogramul. Toate numerele sunt calculate de cod.
import type { QuestionGen, ExamGen, LessonDef } from '../../core/types';
import { pt, mid } from '../../core/geometry';
import { num } from '../../core/format';
import { sketchFig } from '../../core/sketchfig';
import { calc, reasons } from '../common';
import { parFromAngle } from './kit';

const feUnghi: QuestionGen = {
  id: 'par-fe-unghi',
  make(rng) {
    const a = rng.int(40, 80);
    return {
      type: 'find-error',
      prompt: `<p>Elena are paralelogramul <i>ABCD</i> cu ∢<i>A</i> = ${a}° și caută celelalte unghiuri.</p>`,
      steps: [
        `Unghiurile opuse sunt egale: ${calc(`∢C = ${a}°`)}`,
        `Unghiurile alăturate laturii AB sunt egale: ${calc(`∢B = ${a}°`)}`,
        `Atunci ${calc(`∢D = 360° − ${a}° − ${a}° − ${a}° = ${360 - 3 * a}°`)}`,
      ],
      wrongIndex: 1,
      reasons: reasons(
        '∢A și ∢B sunt alăturate unei laturi, deci suplementare, nu egale.',
        ['∢C nu e egal cu ∢A.', 'Ba da: ∢A și ∢C sunt opuse, deci egale.'],
        ['Suma unghiurilor din orice patrulater nu e 360°, deci calculul nu merge.', 'Este 360°. Greșeala e mai devreme.'],
      ),
      explain: `${calc(`∢B = 180° − ${a}° = ${180 - a}°`)} și ∢<i>D</i> = ∢<i>B</i> = ${180 - a}°. Verificare: ${a} + ${180 - a} + ${a} + ${180 - a} = 360.`,
    };
  },
};

const feLm: QuestionGen = {
  id: 'par-fe-lm',
  make(rng) {
    const mn = rng.int(3, 12);
    return {
      type: 'find-error',
      prompt: `<p>În triunghiul <i>ABC</i>, <i>M</i> și <i>N</i> sunt mijloacele laturilor <i>AB</i> și <i>AC</i>, iar <i>MN</i> = ${mn} cm. Vlad caută <i>BC</i>.</p>`,
      steps: [
        '<i>MN</i> unește mijloacele a două laturi, deci e linie mijlocie.',
        'Linia mijlocie e paralelă cu <i>BC</i>.',
        `Linia mijlocie e jumătate din <i>BC</i>, deci ${calc(`BC = ${mn} : 2 = ${num(mn / 2)} cm`)}`,
      ],
      wrongIndex: 2,
      reasons: reasons(
        'Dacă MN e jumătate din BC, atunci BC e dublul lui MN, nu jumătatea.',
        ['MN nu e linie mijlocie.', 'Este: unește mijloacele laturilor AB și AC.'],
        ['MN nu e paralelă cu BC, deci lungimile lor nu au nicio legătură între ele.', 'Linia mijlocie e paralelă cu a treia latură, adică BC.'],
      ),
      explain: `${calc(`BC = 2 · ${mn} = ${2 * mn} cm`)}`,
    };
  },
};

const feCentru: QuestionGen = {
  id: 'cg-fe',
  make(rng) {
    const k = rng.int(2, 9);
    return {
      type: 'find-error',
      prompt: `<p>Mediana <i>AD</i> are ${3 * k} cm, iar <i>G</i> e centrul de greutate. Radu caută <i>AG</i>.</p>`,
      steps: ['<i>G</i> se află pe mediana <i>AD</i>.', `<i>G</i> e la mijlocul medianei, deci <i>AG</i> = ${3 * k} : 2.`, `Răspunde: <i>AG</i> = ${num((3 * k) / 2)} cm.`],
      wrongIndex: 1,
      reasons: reasons('G e la două treimi din mediană, pornind de la vârf, nu la mijloc.', ['G nu se află pe mediană, deci nu o poate împărți în două segmente.', 'Este: toate medianele trec prin G.'], ['AD nu e mediană.', 'Enunțul spune că este.']),
      explain: `${calc(`AG = ⅔ · ${3 * k} = ${2 * k} cm`)}`,
    };
  },
};

const multiPar: QuestionGen = {
  id: 'par-multi',
  make(rng) {
    const ab = rng.int(6, 16);
    const ad = rng.int(4, ab);
    const h = rng.int(2, ad - 1);
    const S = ab * h;
    return {
      type: 'multi',
      prompt: `<p>Paralelogramul <i>ABCD</i> are <i>AB</i> = ${ab} cm, <i>AD</i> = ${ad} cm, iar distanța dintre <i>AB</i> și <i>CD</i> e de ${h} cm.</p>`,
      parts: [
        {
          label: 'a)',
          prompt: 'Află perimetrul.',
          answer: 2 * (ab + ad),
          unit: 'cm',
          mistakes: [{ value: ab + ad, msg: 'Acesta e semiperimetrul.' }],
          explain: `${calc(`2 · (${ab} + ${ad}) = ${2 * (ab + ad)} cm`)}`,
        },
        {
          label: 'b)',
          prompt: 'Află aria.',
          answer: S,
          unit: 'cm²',
          mistakes: [{ value: ab * ad, msg: 'AD nu e înălțime. Distanța dintre AB și CD e înălțimea.' }],
          explain: `${calc(`${ab} · ${h} = ${S} cm²`)}`,
        },
        {
          label: 'c)',
          prompt: 'Află aria triunghiului ABC.',
          answer: S / 2,
          unit: 'cm²',
          mistakes: [{ value: S, msg: 'Diagonala AC taie paralelogramul în două jumătăți.' }],
          explain: `${calc(`${S} : 2 = ${num(S / 2)} cm²`)}`,
        },
      ],
    };
  },
};

const drawLm: QuestionGen = {
  id: 'par-draw-lm',
  make(rng) {
    const bc = rng.pick([5, 6, 7, 8]);
    const ab = rng.pick([4, 5, 6]);
    return {
      type: 'numeric',
      drawFirst: true,
      prompt: `<p>Desenează un triunghi <i>ABC</i> cu <i>BC</i> = ${bc} cm și <i>AB</i> = ${ab} cm, cum vrei tu. Marchează mijlocul <i>M</i> al lui <i>AB</i> și mijlocul <i>N</i> al lui <i>AC</i>. Cât măsoară <i>MN</i>?</p>`,
      answer: bc / 2,
      unit: 'cm',
      mistakes: [
        { value: ab / 2, msg: 'MN e paralelă cu BC, nu cu AB. E jumătate din BC.' },
        { value: bc, msg: 'MN e jumătate din BC.' },
      ],
      explain: `Oricum ai desenat triunghiul, ${calc(`MN = ${bc} : 2 = ${num(bc / 2)} cm`)}`,
    };
  },
};

const en30: ExamGen = {
  id: 'par-en-30',
  make(rng) {
    const ad = 2 * rng.int(2, 8);
    const ab = rng.int(ad, 18);
    const h = ad / 2;
    const S = ab * h;
    const p = parFromAngle(ab, ad, 30);
    return {
      prompt: `<p>Paralelogramul <i>ABCD</i> are <i>AB</i> = ${ab} cm, <i>AD</i> = ${ad} cm și ∢<i>A</i> = 30°. <i>DE</i> ⊥ <i>AB</i>, cu <i>E</i> ∈ <i>AB</i>.</p>`,
      figure: () =>
        sketchFig({
          pts: { ...p, E: pt(p.D.x, 0) },
          shape: ['A', 'B', 'C', 'D'],
          segs: [{ a: 'D', b: 'E', cls: 'aux dashed' }],
          rights: [['E', 'D', 'B']],
          angles: [{ v: 'A', a: 'B', b: 'D', t: '30°' }],
          sides: [
            { a: 'A', b: 'D', t: `${ad} cm` },
            { a: 'A', b: 'B', t: `${ab} cm`, at: 0.3 },
          ],
        }),
      parts: [
        {
          label: 'a)',
          task: `Arată că <i>DE</i> = ${h} cm.`,
          barem: [
            { text: 'Δ<i>ADE</i> e dreptunghic în <i>E</i>, iar ∢<i>A</i> = 30°', points: 1 },
            { text: `<i>DE</i> e cateta opusă unghiului de 30°, deci <i>DE</i> = <i>AD</i> : 2 = ${h} cm`, points: 1 },
          ],
        },
        {
          label: 'b)',
          task: 'Calculează aria paralelogramului și aria triunghiului <i>ABD</i>.',
          barem: [
            { text: 'Aria = <i>AB</i> · <i>DE</i>', points: 1 },
            { text: `= ${ab} · ${h} = ${S} cm²`, points: 1 },
            { text: `Aria(<i>ABD</i>) = aria paralelogramului : 2 = ${num(S / 2)} cm²`, points: 1 },
          ],
        },
      ],
      check: { ab, ad, h, aria: S, ariaABD: S / 2 },
    };
  },
};

const enMid: ExamGen = {
  id: 'par-en-lm',
  make(rng) {
    const bc = 2 * rng.int(3, 10);
    const ac = 2 * rng.int(3, 10);
    const lo = Math.abs(bc - ac) + 2;
    const ab = 2 * rng.int(Math.ceil(lo / 2), Math.floor((bc + ac - 2) / 2));
    const P = ab / 2 + bc / 2 + ac / 2;
    const A = pt(3, 4);
    const B = pt(0, 0);
    const C = pt(8, 0);
    return {
      prompt: `<p>Triunghiul <i>ABC</i> are <i>AB</i> = ${ab} cm, <i>BC</i> = ${bc} cm și <i>AC</i> = ${ac} cm. <i>M</i>, <i>N</i>, <i>P</i> sunt mijloacele laturilor <i>AB</i>, <i>AC</i> și <i>BC</i>.</p>`,
      figure: () =>
        sketchFig({
          pts: { A, B, C, M: mid(A, B), N: mid(A, C), P: mid(B, C) },
          shape: ['A', 'B', 'C'],
          segs: [
            { a: 'M', b: 'N', cls: 'ink-line' },
            { a: 'N', b: 'P', cls: 'ink-line' },
            { a: 'P', b: 'M', cls: 'ink-line' },
          ],
          dots: ['M', 'N', 'P'],
        }),
      parts: [
        {
          label: 'a)',
          task: `Arată că <i>MN</i> = ${bc / 2} cm.`,
          barem: [
            { text: '<i>MN</i> unește mijloacele laturilor <i>AB</i> și <i>AC</i>, deci e linie mijlocie în Δ<i>ABC</i>', points: 1 },
            { text: `<i>MN</i> = <i>BC</i> : 2 = ${bc / 2} cm`, points: 1 },
          ],
        },
        {
          label: 'b)',
          task: 'Calculează perimetrul triunghiului <i>MNP</i>.',
          barem: [
            { text: `<i>NP</i> = <i>AB</i> : 2 = ${ab / 2} cm`, points: 1 },
            { text: `<i>MP</i> = <i>AC</i> : 2 = ${ac / 2} cm`, points: 1 },
            { text: `P(<i>MNP</i>) = ${bc / 2} + ${ab / 2} + ${ac / 2} = ${P} cm`, points: 1 },
          ],
        },
      ],
      check: { ab, bc, ac, MN: bc / 2, P },
    };
  },
};

export const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  'laturile-si-unghiurile': { findError: [feUnghi] },
  'centrul-de-greutate': { findError: [feCentru] },
  'linia-mijlocie-in-triunghi': { findError: [feLm], draw: [drawLm], exam: [enMid] },
  'aria-paralelogramului': { multi: [multiPar], exam: [en30] },
};
