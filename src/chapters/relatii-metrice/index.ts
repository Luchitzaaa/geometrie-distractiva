import type { Chapter, LessonDef, QuestionGen, ExamGen } from '../../core/types';
import { attachPractice, reasons } from '../common';
import { withLife } from '../life';
import { calc } from '../asemanare/kit';
import { sketchFig } from '../../core/sketchfig';
import { pt } from '../../core/geometry';
import { rtSketch, side } from './kit';
import { addExtras } from '../add-extras';
import { METRICE_EXTRAS } from './extras';
import { inaltimeLesson, catetaLesson, pitagoraReciprocaLesson } from './lessons/inaltime-cateta';
import { functiiLesson, rezolvareLesson, regulateLesson } from './lessons/trigonometrie';
import { METRICE_GLOSSARY } from './glossary';
export { METRICE_GLOSSARY };


const fe = (id: string, prompt: (k: number) => string, steps: (k: number) => string[], good: string, bad: [string, string][], explain: (k: number) => string): QuestionGen => ({
  id,
  make(rng) {
    const k = rng.int(1, 6);
    return { type: 'find-error', prompt: prompt(k), steps: steps(k), wrongIndex: 1, reasons: reasons(good, ...bad), explain: explain(k) };
  },
});

const feInaltime = fe(
  'rm-h-fe',
  (k) => `<p>Filip: <i>BD</i> = ${4 * k}, <i>DC</i> = ${9 * k}. Caută înălțimea <i>AD</i>.</p>`,
  (k) => ['Scrie teorema înălțimii.', `Calculează <i>AD</i> = ${4 * k} · ${9 * k}.`, 'Scrie rezultatul în centimetri.'],
  'Produsul proiecțiilor dă AD², nu AD.',
  [['Teorema înălțimii nu se aplică în acest triunghi.', 'Se aplică în triunghiul dreptunghic.'], ['Trebuia adunat.', 'Se înmulțește.']],
  (k) => calc(`AD² = ${36 * k * k}, AD = ${6 * k}`),
);
const feCateta = fe(
  'rm-c-fe',
  (k) => `<p>Gina: <i>BD</i> = ${9 * k}, <i>DC</i> = ${16 * k}. Caută cateta <i>AB</i>.</p>`,
  (k) => ['Scrie că folosește teorema catetei.', `Scrie <i>AB</i>² = ${9 * k} · ${16 * k}.`, 'Extrage radicalul.'],
  'La teorema catetei intră toată ipotenuza: AB² = BD · BC.',
  [['Trebuia proiecția DC.', 'Proiecția lui AB este BD.'], ['Nu se poate folosi teorema catetei când știm doar proiecțiile.', 'Se poate.']],
  (k) => calc(`AB² = ${9 * k} · ${25 * k}, AB = ${15 * k}`),
);
const fePitagora = fe(
  'rm-p-fe',
  (k) => `<p>Horia verifică triunghiul cu laturile ${5 * k}, ${12 * k}, ${13 * k}.</p>`,
  (k) => ['Calculează pătratele laturilor.', `Compară ${5 * k}² cu ${12 * k}² + ${13 * k}².`, 'Spune că triunghiul nu e dreptunghic.'],
  'Latura cea mai lungă trebuie să fie singură de o parte a egalității.',
  [['Se compară lungimile laturilor între ele, nu pătratele lor, ca la orice triunghi.', 'Reciproca folosește pătratele.'], ['Trei laturi nu ajung.', 'Ajung.']],
  (k) => `${(13 * k) ** 2} = ${(5 * k) ** 2} + ${(12 * k) ** 2}: este dreptunghic.`,
);
const feTrig = fe(
  'rm-t-fe',
  (k) => `<p>Ina: ∢<i>A</i> = 90°, <i>AB</i> = ${4 * k}, <i>AC</i> = ${3 * k}, <i>BC</i> = ${5 * k}. Caută sin <i>B</i>.</p>`,
  (k) => ['Se uită la unghiul <i>B</i>.', `Ia cateta alăturată: sin <i>B</i> = ${4 * k}/${5 * k}.`, k === 1 ? 'Scrie rezultatul.' : 'Simplifică fracția.'],
  'La sinus intră cateta opusă unghiului B, adică AC.',
  [['Ipotenuza este AB.', 'Ipotenuza este opusă unghiului drept: BC.'], ['Fracția nu se poate simplifica, deci rezultatul rămâne neterminat.', 'Simplificarea fracției nu e problema. Greșeala e la alegerea catetei.']],
  (k) => calc(`sin B = AC/BC = ${k === 1 ? '' : `${3 * k}/${5 * k} = `}3/5`),
);
const feRezolvare = fe(
  'rm-r-fe',
  (k) => `<p>Luca: ipotenuza ${8 * k}, unghiul <i>B</i> = 30°. Caută cateta opusă.</p>`,
  (k) => ['Scrie cateta = ipotenuza · sin 30°.', `Ia sin 30° = √3/2 și obține ${4 * k}√3.`, 'Scrie răspunsul.'],
  'sin 30° este 1/2; √3/2 este cos 30°.',
  [['Trebuia împărțit.', 'Se înmulțește.'], ['Lipsește lungimea unei laturi, deci nu se poate calcula.', 'Datele ajung.']],
  (k) => calc(`${8 * k} · 1/2 = ${4 * k}`),
);
const feRegulate = fe(
  'rm-f-fe',
  (k) => `<p>Mara caută aria hexagonului regulat cu latura ${2 * k}.</p>`,
  (k) => ['Îl împarte în șase triunghiuri echilaterale.', `Ia aria unui triunghi: ${2 * k} · ${2 * k} : 2 = ${2 * k * k}.`, 'Înmulțește cu 6.'],
  'Latura ori latura nu dă aria. La triunghiul echilateral, aria este a²√3/4.',
  [['Sunt doar patru triunghiuri în hexagon, deci a înmulțit cu un număr greșit de arii.', 'Sunt șase.'], ['Aria nu se înmulțește.', 'Se adună șase arii egale.']],
  (k) => calc(`6 · ${k === 1 ? '' : k * k}√3 = ${6 * k * k}√3`),
);

const multiMetric: QuestionGen = {
  id: 'rm-multi',
  make(rng) {
    const k = rng.int(1, 5);
    return {
      type: 'multi',
      prompt: `<p>Δ<i>ABC</i> are ∢<i>A</i> = 90°, <i>AD</i> ⊥ <i>BC</i>, <i>BD</i> = ${9 * k} cm și <i>DC</i> = ${16 * k} cm.</p>`,
      figure: () => rtSketch(15, 20, [side('B', 'D', 9 * k), side('D', 'C', 16 * k)]),
      parts: [
        { label: 'a)', prompt: 'Cât are AD?', answer: 12 * k, unit: 'cm', mistakes: [{ value: 25 * k, msg: 'Aceasta e ipotenuza.' }], explain: `${calc(`AD² = ${9 * k} · ${16 * k} = ${144 * k * k}, deci AD = ${12 * k} cm`)}.` },
        { label: 'b)', prompt: 'Cât are AB?', answer: 15 * k, unit: 'cm', mistakes: [{ value: 20 * k, msg: 'Aceasta e AC.' }], explain: `${calc(`AB² = ${9 * k} · ${25 * k} = ${225 * k * k}, deci AB = ${15 * k} cm`)}.` },
        { label: 'c)', prompt: 'Cât este aria triunghiului?', answer: 150 * k * k, unit: 'cm²', mistakes: [{ value: 300 * k * k, msg: 'Împarte la 2.' }], explain: `${25 * k} · ${12 * k} : 2 = ${150 * k * k} cm².` },
      ],
    };
  },
};

const enMetric: ExamGen = {
  id: 'metrice-en',
  make(rng) {
    const k = rng.int(1, 6);
    const ab = 15 * k;
    const ac = 20 * k;
    const bc = 25 * k;
    return {
      prompt: `<p>Triunghiul <i>ABC</i> are <i>AB</i> = ${ab} cm, <i>AC</i> = ${ac} cm și <i>BC</i> = ${bc} cm. Fie <i>AD</i> ⊥ <i>BC</i>, <i>D</i> ∈ <i>BC</i>.</p>`,
      figure: () => rtSketch(15, 20, [side('A', 'B', ab), side('A', 'C', ac), { ...side('B', 'C', `BC = ${bc}`), d: 30 }]),
      parts: [
        { label: 'a)', task: 'Arată că triunghiul <i>ABC</i> este dreptunghic.', barem: [{ text: calc(`AB² + AC² = ${ab * ab} + ${ac * ac} = ${bc * bc} = BC²`), points: 1 }, { text: 'Din reciproca teoremei lui Pitagora, ∢<i>A</i> = 90°', points: 1 }] },
        {
          label: 'b)',
          task: 'Calculează lungimile segmentelor <i>AD</i> și <i>BD</i>.',
          barem: [
            { text: `Aria în două feluri: <i>AB</i> · <i>AC</i> = <i>BC</i> · <i>AD</i>. ${calc(`AD = AB · AC / BC = ${12 * k} cm`)}`, points: 1 },
            { text: 'Teorema catetei: <i>AB</i>² = <i>BD</i> · <i>BC</i>', points: 1 },
            { text: calc(`BD = ${ab * ab} : ${bc} = ${9 * k} cm`), points: 1 },
          ],
        },
      ],
      check: { ab, ac, bc, ad: 12 * k, bd: 9 * k },
    };
  },
};

const enTrapez: ExamGen = {
  id: 'metrice-en-trapez',
  make(rng) {
    const h = rng.int(2, 9);
    const small = rng.int(3, 12);
    const big = small + 2 * h;
    const area = (small + h) * h;
    return {
      prompt: `<p>Trapezul isoscel <i>ABCD</i> are baza mare <i>AB</i> = ${big} cm, baza mică <i>CD</i> = ${small} cm și ∢<i>A</i> = 45°. Fie <i>DE</i> ⊥ <i>AB</i>, <i>E</i> ∈ <i>AB</i>.</p>`,
      figure: () => sketchFig({ pts: { A: pt(0, 0), B: pt(big, 0), C: pt(h + small, h), D: pt(h, h), E: pt(h, 0) }, shape: ['A', 'B', 'C', 'D'], segs: [{ a: 'D', b: 'E', cls: 'em-line' }], rights: [['E', 'A', 'D']], sides: [{ a: 'D', b: 'C', t: `${small}` }] }),
      parts: [
        { label: 'a)', task: `Arată că <i>DE</i> = ${h} cm.`, barem: [{ text: calc(`AE = (${big} − ${small}) : 2 = ${h} cm`), points: 1 }, { text: 'Triunghiul <i>ADE</i> are un unghi de 45°, deci <i>DE</i> = <i>AE</i> · tg 45° = <i>AE</i>', points: 1 }] },
        {
          label: 'b)',
          task: 'Calculează aria trapezului.',
          barem: [
            { text: 'Scrie formula: (<i>AB</i> + <i>CD</i>) · <i>DE</i> : 2', points: 1 },
            { text: calc(`(${big} + ${small}) · ${h} : 2`), points: 1 },
            { text: calc(`Aria = ${area} cm²`), points: 1 },
          ],
        },
      ],
      check: { big, small, h, area },
    };
  },
};

const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  'teorema-inaltimii': { findError: [feInaltime] },
  'teorema-catetei': { findError: [feCateta], multi: [multiMetric] },
  'pitagora-si-reciproca': { findError: [fePitagora], exam: [enMetric] },
  'functii-trigonometrice': { findError: [feTrig] },
  'rezolvarea-triunghiului': { findError: [feRezolvare], exam: [enTrapez] },
  'figuri-regulate': { findError: [feRegulate] },
};

const lessons = addExtras(withLife('relatii-metrice', attachPractice([inaltimeLesson, catetaLesson, pitagoraReciprocaLesson, functiiLesson, rezolvareLesson, regulateLesson], PRACTICE)), METRICE_EXTRAS);

export const relatiiMetrice: Chapter = {
  id: 'relatii-metrice',
  title: 'Relații metrice în triunghiul dreptunghic',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Teorema înălțimii și a catetei, Pitagora cu reciproca, trigonometrie și calcule în figurile regulate.',
  lessons,
  glossary: METRICE_GLOSSARY,
  notes: [{ text: 'Toate relațiile de aici cer un unghi drept. Verifică întâi că îl ai.', red: true }, { text: 'La lungimi iese adesea un radical. Lasă-l așa, simplificat.' }],
  test: [...lessons.flatMap((l) => (l.quiz ?? []).slice(0, 2)), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
