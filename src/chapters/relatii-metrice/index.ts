import type { Chapter, LessonDef, QuestionGen, ExamGen } from '../../core/types';
import type { GlossEntry } from '../../core/glossary';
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

const term = (id: string, title: string, lesson: string, short: string, long: string, alt: string, aliases: string[]): GlossEntry => ({ id, title, aliases, short, long, alt, see: [{ chapter: 'relatii-metrice', lesson }] });

export const METRICE_GLOSSARY: GlossEntry[] = [
  term('ipotenuza', 'ipotenuză', 'teorema-inaltimii', 'Latura opusă unghiului drept. Este cea mai lungă latură a triunghiului dreptunghic.', 'În triunghiul cu laturile 3, 4, 5, ipotenuza are 5.', 'Drumul scurt peste colț, în loc de cele două laturi ale colțului.', ['ipotenuza', 'ipotenuzei']),
  term('cateta', 'catetă', 'teorema-catetei', 'Fiecare dintre cele două laturi care formează unghiul drept.', 'În triunghiul 3, 4, 5, catetele au 3 și 4.', 'Cele două laturi ale colțului.', ['cateta', 'catete']),
  term('teorema-inaltimii', 'teorema înălțimii', 'teorema-inaltimii', 'Pătratul înălțimii din unghiul drept este egal cu produsul proiecțiilor catetelor pe ipotenuză.', 'Proiecții 4 și 9: înălțimea este 6.', 'Înălțimea este media geometrică a celor două bucăți de ipotenuză.', ['inaltimea']),
  term('teorema-catetei', 'teorema catetei', 'teorema-catetei', 'Pătratul unei catete este egal cu produsul dintre proiecția ei și ipotenuză.', 'Proiecție 9, ipotenuză 25: cateta este 15.', 'Fiecare catetă este media geometrică dintre bucata ei și toată ipotenuza.', []),
  term('reciproca-pitagora', 'reciproca teoremei lui Pitagora', 'pitagora-si-reciproca', 'Dacă pătratul unei laturi e egal cu suma pătratelor celorlalte două, triunghiul este dreptunghic.', '5² = 3² + 4², deci triunghiul 3, 4, 5 are un unghi drept.', 'Un test pentru unghi drept doar cu rigla.', ['reciproca lui pitagora']),
  term('sinus', 'sinus', 'functii-trigonometrice', 'Într-un triunghi dreptunghic, cateta opusă unghiului împărțită la ipotenuză.', 'Opusă 3, ipotenuză 5: sinusul este 3/5.', 'Ce parte din drumul pe pantă înseamnă urcuș.', ['sin']),
  term('cosinus', 'cosinus', 'functii-trigonometrice', 'Cateta alăturată unghiului împărțită la ipotenuză.', 'Alăturată 4, ipotenuză 5: cosinusul este 4/5.', 'Ce parte din drumul pe pantă înseamnă înaintare pe orizontală.', ['cos']),
  term('tangenta-unghi', 'tangenta unui unghi', 'functii-trigonometrice', 'Cateta opusă împărțită la cateta alăturată.', 'Opusă 3, alăturată 4: tangenta este 3/4.', 'Cât urci la fiecare metru înaintat.', ['tg']),
  term('cotangenta', 'cotangentă', 'functii-trigonometrice', 'Cateta alăturată împărțită la cateta opusă. Este inversa tangentei.', 'Alăturată 4, opusă 3: cotangenta este 4/3.', 'Cât înaintezi la fiecare metru urcat.', ['ctg']),
  term('rezolvarea-triunghiului', 'rezolvarea triunghiului dreptunghic', 'rezolvarea-triunghiului', 'Aflarea tuturor laturilor și unghiurilor din două elemente cunoscute, dintre care cel puțin o latură.', 'Din ipotenuza 12 și unghiul de 30°: catetele 6 și 6√3.', 'Completezi un puzzle din care ai două piese.', []),
  term('apotema', 'apotemă', 'figuri-regulate', 'Distanța de la centrul unui poligon regulat la o latură.', 'La hexagonul cu latura 4, apotema este 2√3.', 'Raza cercului care atinge din interior toate laturile.', ['apotema']),
];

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
  [['Teorema înălțimii nu se aplică.', 'Se aplică în triunghiul dreptunghic.'], ['Trebuia adunat.', 'Se înmulțește.']],
  (k) => calc(`AD² = ${36 * k * k}, AD = ${6 * k}`),
);
const feCateta = fe(
  'rm-c-fe',
  (k) => `<p>Gina: <i>BD</i> = ${9 * k}, <i>DC</i> = ${16 * k}. Caută cateta <i>AB</i>.</p>`,
  (k) => ['Scrie că folosește teorema catetei.', `Scrie <i>AB</i>² = ${9 * k} · ${16 * k}.`, 'Extrage radicalul.'],
  'La teorema catetei intră toată ipotenuza: AB² = BD · BC.',
  [['Trebuia proiecția DC.', 'Proiecția lui AB este BD.'], ['Nu se poate folosi teorema catetei.', 'Se poate.']],
  (k) => calc(`AB² = ${9 * k} · ${25 * k}, AB = ${15 * k}`),
);
const fePitagora = fe(
  'rm-p-fe',
  (k) => `<p>Horia verifică triunghiul cu laturile ${5 * k}, ${12 * k}, ${13 * k}.</p>`,
  (k) => ['Alege trei laturi de comparat.', `Compară ${5 * k}² cu ${12 * k}² + ${13 * k}².`, 'Spune că triunghiul nu e dreptunghic.'],
  'Latura cea mai lungă trebuie să fie singură de o parte a egalității.',
  [['Se compară lungimile, nu pătratele.', 'Reciproca folosește pătratele.'], ['Trei laturi nu ajung.', 'Ajung.']],
  (k) => `${(13 * k) ** 2} = ${(5 * k) ** 2} + ${(12 * k) ** 2}: este dreptunghic.`,
);
const feTrig = fe(
  'rm-t-fe',
  (k) => `<p>Ina: ∢<i>A</i> = 90°, <i>AB</i> = ${4 * k}, <i>AC</i> = ${3 * k}, <i>BC</i> = ${5 * k}. Caută sin <i>B</i>.</p>`,
  (k) => ['Se uită la unghiul <i>B</i>.', `Ia cateta alăturată: sin <i>B</i> = ${4 * k}/${5 * k}.`, 'Simplifică fracția.'],
  'La sinus intră cateta opusă unghiului B, adică AC.',
  [['Ipotenuza este AB.', 'Ipotenuza este opusă unghiului drept: BC.'], ['Fracția nu se simplifică.', 'Aceasta nu e greșeala.']],
  () => calc('sin B = 3/5'),
);
const feRezolvare = fe(
  'rm-r-fe',
  (k) => `<p>Luca: ipotenuza ${8 * k}, unghiul <i>B</i> = 30°. Caută cateta opusă.</p>`,
  (k) => ['Scrie cateta = ipotenuza · sin 30°.', `Ia sin 30° = √3/2 și obține ${4 * k}√3.`, 'Scrie răspunsul.'],
  'sin 30° este 1/2; √3/2 este cos 30°.',
  [['Trebuia împărțit.', 'Se înmulțește.'], ['Lipsește o latură.', 'Datele ajung.']],
  (k) => calc(`${8 * k} · 1/2 = ${4 * k}`),
);
const feRegulate = fe(
  'rm-f-fe',
  (k) => `<p>Mara caută aria hexagonului regulat cu latura ${2 * k}.</p>`,
  (k) => ['Îl împarte în șase triunghiuri echilaterale.', `Ia aria unui triunghi: ${2 * k} · ${2 * k} : 2 = ${2 * k * k}.`, 'Înmulțește cu 6.'],
  'Latura ori latura nu dă aria. La triunghiul echilateral, aria este l²√3/4.',
  [['Sunt patru triunghiuri.', 'Sunt șase.'], ['Aria nu se înmulțește.', 'Se adună șase arii egale.']],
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
        { label: 'a)', prompt: 'Cât are AD?', answer: 12 * k, unit: 'cm', mistakes: [{ value: 25 * k, msg: 'Aceasta e ipotenuza.' }], explain: calc(`AD² = ${9 * k} · ${16 * k}`) },
        { label: 'b)', prompt: 'Cât are AB?', answer: 15 * k, unit: 'cm', mistakes: [{ value: 20 * k, msg: 'Aceasta e AC.' }], explain: calc(`AB² = ${9 * k} · ${25 * k}`) },
        { label: 'c)', prompt: 'Cât este aria triunghiului?', answer: 150 * k * k, unit: 'cm²', mistakes: [{ value: 300 * k * k, msg: 'Împarte la 2.' }], explain: `${25 * k} · ${12 * k} : 2.` },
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
            { text: calc(`AD = AB · AC / BC = ${12 * k} cm`), points: 1 },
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
            { text: calc(`S = ${area} cm²`), points: 1 },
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
