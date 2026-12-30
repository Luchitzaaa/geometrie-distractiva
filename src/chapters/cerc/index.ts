import type { Chapter, LessonDef, QuestionGen, ExamGen } from '../../core/types';
import { withIdeas } from '../ideas';
import { pt } from '../../core/geometry';
import { sketchFig } from '../../core/sketchfig';
import { attachPractice, calc, reasons, scaledTriple } from '../common';
import { withLife } from '../life';
import { elementeLesson } from './lessons/elemente';
import { inscrisLesson } from './lessons/inscris';
import { coardeLesson } from './lessons/coarde';
import { coardeEgaleLesson } from './lessons/coarde-egale';
import { lungimeArieLesson } from './lessons/lungime-arie';
import { tangentaLesson } from './lessons/tangenta';
import { poligoaneLesson } from './lessons/poligoane';
import { circFig } from './kit';
import { addExtras } from '../add-extras';
import { CERC_EXTRAS } from './extras';
import { CERC_GLOSSARY } from './glossary';

const feInscris: QuestionGen = {
  id: 'cerc-fe-inscris',
  make(rng) {
    const u = 2 * rng.int(20, 80);
    return {
      type: 'find-error',
      prompt: `<p>Pe cercul cu centrul <i>O</i>, ∢<i>AOB</i> = ${u}°, iar <i>M</i> e pe arcul mare <i>AB</i>. Radu caută ∢<i>AMB</i>.</p>`,
      figure: () =>
        circFig({
          on: { A: 270 - u / 2, B: 270 + u / 2, M: 90 },
          segs: [['O', 'A'], ['O', 'B'], ['M', 'A'], ['M', 'B']],
          angles: [
            { v: 'O', a: 'A', b: 'B', t: `${u}°` },
            { v: 'M', a: 'A', b: 'B', t: '?', em: true },
          ],
        }),
      steps: [
        `Unghiul la centru are măsura arcului: ${calc(`arcul mic AB = ${u}°`)}`,
        '∢<i>AMB</i> are vârful pe cerc, deci e unghi înscris.',
        `Unghiul înscris e egal cu arcul: ${calc(`∢AMB = ${u}°`)}`,
      ],
      wrongIndex: 2,
      reasons: reasons(
        'Unghiul înscris e jumătate din arcul cuprins, nu egal cu el.',
        ['∢AMB nu e unghi înscris, deci nu are nicio legătură cu arcul dintre A și B.', 'Este: vârful M e pe cerc.'],
        ['Arcul mic nu e egal cu unghiul la centru.', 'Ba da, au aceeași măsură.'],
      ),
      explain: `${calc(`∢AMB = ${u}° : 2 = ${u / 2}°`)}`,
    };
  },
};

const feArie: QuestionGen = {
  id: 'cerc-fe-aria',
  make(rng) {
    const r = rng.int(2, 12);
    return {
      type: 'find-error',
      prompt: `<p>Un disc are diametrul de ${2 * r} cm. Ana îi caută aria.</p>`,
      figure: () => circFig({ on: { A: 180, B: 0 }, dashed: [['A', 'B']], sides: [{ a: 'A', b: 'B', t: `${2 * r} cm`, d: -13 }] }),
      steps: ['Aria discului e π · r².', `Pun numerele: ${calc(`A = π · ${2 * r}² = ${4 * r * r}π cm²`)}`, `Răspuns: ${4 * r * r}π cm².`],
      wrongIndex: 1,
      reasons: reasons(
        'A pus diametrul în locul razei.',
        ['A folosit o formulă greșită pentru arie.', 'π · r² e formula corectă.'],
        ['A ridicat greșit la pătrat.', `${2 * r}² = ${4 * r * r} e corect; doar că nu trebuia ${2 * r}.`],
      ),
      explain: `${calc(`r = ${r} cm, A = π · ${r}² = ${r * r}π cm²`)}`,
    };
  },
};

const feParalele: QuestionGen = {
  id: 'cp-fe',
  make(rng) {
    const ac = 10 * rng.int(4, 9);
    const ab = ac + 10 * rng.int(1, 5);
    return {
      type: 'find-error',
      prompt: `<p>În cerc, <i>AB</i> ∥ <i>CD</i>, arcul <i>AB</i> are ${ab}°, iar arcul <i>AC</i> are ${ac}°. Matei caută arcul <i>BD</i>.</p>`,
      figure: () =>
        circFig({
          on: { A: 130, B: 50, C: 215, D: 325 },
          segs: [['A', 'B'], ['C', 'D']],
          arcs: [
            { from: 50, to: 130, t: `${ab}°` },
            { from: 130, to: 215, t: `${ac}°` },
            { from: 215, to: 325, t: '' },
          ].filter((a) => a.t),
        }),
      steps: ['Coardele <i>AB</i> și <i>CD</i> sunt paralele.', `Arcele sunt egale, deci arcul <i>BD</i> = arcul <i>AB</i> = ${ab}°.`, `Răspunde: ${ab}°.`],
      wrongIndex: 1,
      reasons: reasons(
        'Egale sunt arcele cuprinse între coarde: BD este egal cu AC.',
        ['Coardele nu sunt paralele, deci arcele dintre ele nu au cum să fie egale.', 'Sunt: scrie în enunț.'],
        ['Arcul BD nu se poate afla.', 'Se poate, din arcul AC.'],
      ),
      explain: calc(`arcul BD = arcul AC = ${ac}°`),
    };
  },
};

const multiCoarda: QuestionGen = {
  id: 'cerc-multi',
  make(rng) {
    const [x, y, r] = scaledTriple(rng, 25);
    const [d, h] = rng.next() < 0.5 ? [x, y] : [y, x];
    return {
      type: 'multi',
      figure: () => {
        const a = (Math.asin(h / r) * 180) / Math.PI;
        return circFig({
          on: { A: 270 - a, B: 270 + a },
          extra: { M: pt(0, -d / r) },
          segs: [['A', 'B'], ['O', 'A'], ['O', 'B']],
          dashed: [['O', 'M']],
          sides: [{ a: 'O', b: 'A', t: `${r} cm`, at: 0.6 }, { a: 'A', b: 'B', t: `${2 * h} cm`, d: 30 }],
        });
      },
      prompt: `<p>Cercul cu centrul <i>O</i> are raza de ${r} cm. Coarda <i>AB</i> are ${2 * h} cm, iar <i>M</i> e mijlocul ei.</p>`,
      parts: [
        { label: 'a)', prompt: 'Află OM.', answer: d, unit: 'cm', mistakes: [{ value: r - h, msg: 'Folosește teorema lui Pitagora în triunghiul OMA.' }], explain: calc(`OM² = ${r * r} − ${h * h} = ${d * d}, OM = ${d} cm`) },
        { label: 'b)', prompt: 'Află aria triunghiului OAB.', answer: h * d, unit: 'cm²', mistakes: [{ value: 2 * h * d, msg: 'Aria triunghiului = bază · înălțime : 2.' }], explain: calc(`${2 * h} · ${d} : 2 = ${h * d} cm²`) },
        { label: 'c)', prompt: 'Află lungimea cercului (numărul din fața lui π).', answer: 2 * r, unit: 'π cm', mistakes: [{ value: r * r, msg: 'Acesta e numărul din fața lui π la arie.' }], explain: calc(`L = 2π · ${r} = ${2 * r}π cm`) },
      ],
    };
  },
};

const enCerc: ExamGen = {
  id: 'cerc-en',
  make(rng) {
    const [x, y, r] = scaledTriple(rng, 25);
    const [d, h] = rng.next() < 0.5 ? [x, y] : [y, x];
    return {
      prompt: `<p>În cercul cu centrul <i>O</i> și raza de ${r} cm se duce coarda <i>AB</i> = ${2 * h} cm. <i>M</i> e mijlocul coardei.</p>`,
      figure: () =>
        sketchFig({
          pts: { O: pt(0, 0), A: pt(-h, -d), B: pt(h, -d), M: pt(0, -d) },
          circle: { c: 'O', r },
          segs: [
            { a: 'A', b: 'B', cls: 'ink-line' },
            { a: 'O', b: 'M', cls: 'aux dashed' },
            { a: 'O', b: 'A', cls: 'ink-line' },
            { a: 'O', b: 'B', cls: 'ink-line' },
          ],
          rights: [['M', 'O', 'B']],
          dots: ['O', 'M'],
          w: 260,
        }),
      parts: [
        {
          label: 'a)',
          task: `Arată că <i>OM</i> = ${d} cm.`,
          barem: [
            { text: '<i>OA</i> = <i>OB</i>, deci Δ<i>OAB</i> e isoscel, iar mediana <i>OM</i> e și înălțime: <i>OM</i> ⊥ <i>AB</i>', points: 1 },
            { text: `În Δ<i>OMA</i>: <i>OM</i>² = ${r}² − ${h}² = ${d * d}, <i>OM</i> = ${d} cm`, points: 1 },
          ],
        },
        {
          label: 'b)',
          task: 'Calculează aria triunghiului <i>OAB</i> și aria discului.',
          barem: [
            { text: `Aria(<i>OAB</i>) = <i>AB</i> · <i>OM</i> : 2 = ${2 * h} · ${d} : 2`, points: 1 },
            { text: `= ${h * d} cm²`, points: 1 },
            { text: `Aria discului = π · ${r}² = ${r * r}π cm²`, points: 1 },
          ],
        },
      ],
      check: { r, d, h, ariaOAB: h * d, ariaDisc: r * r },
    };
  },
};

const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  'unghiul-inscris': { findError: [feInscris] },
  coardele: { multi: [multiCoarda], exam: [enCerc] },
  'coarde-egale-paralele': { findError: [feParalele] },
  'lungimea-si-aria-cercului': { findError: [feArie] },
};

const lessons = withIdeas(addExtras(withLife('cerc', attachPractice([elementeLesson, inscrisLesson, coardeLesson, coardeEgaleLesson, tangentaLesson, poligoaneLesson, lungimeArieLesson], PRACTICE)), CERC_EXTRAS));

export const cerc: Chapter = {
  id: 'cerc',
  title: 'Cercul',
  grade: 'clasele a VI-a și a VII-a',
  ready: true,
  blurb: 'Elementele cercului, unghiul la centru și cel înscris, coardele, tangentele, poligoanele regulate, lungimea cercului și aria discului.',
  lessons,
  glossary: CERC_GLOSSARY,
  notes: [
    { text: 'Rezultatele cu π le scrii ca „număr · π”: 10π, nu 31,4.', red: true },
  ],
  test: [...lessons.flatMap((l) => l.quiz ?? []), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
