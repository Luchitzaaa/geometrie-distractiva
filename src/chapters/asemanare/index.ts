import type { Chapter, LessonDef, QuestionGen, ExamGen } from '../../core/types';
import { attachPractice, reasons } from '../common';
import { withLife } from '../life';
import { calc, cutSketch, side, ratioText } from './kit';
import { segmenteLesson, thalesLesson, reciprocaLesson } from './lessons/thales';
import { fundamentalaLesson, criteriiLesson } from './lessons/triunghiuri';
import { ariiLesson } from './lessons/arii';
import { apropiereLesson } from './lessons/apropiere';
import { addExtras } from '../add-extras';
import { ASEMANARE_EXTRAS } from './extras';
import { ASEMANARE_GLOSSARY } from './glossary';
export { ASEMANARE_GLOSSARY };


const fe = (id: string, prompt: (a: number) => string, steps: (a: number) => string[], good: string, bad: [string, string][], explain: (a: number) => string): QuestionGen => ({
  id,
  make(rng) {
    const a = rng.int(2, 6);
    return { type: 'find-error', prompt: prompt(a), steps: steps(a), wrongIndex: 1, reasons: reasons(good, ...bad), explain: explain(a) };
  },
});

const feSegmente = fe(
  'sp-fe',
  (a) => `<p>Andra află <i>x</i> din ${a}/${2 * a} = ${a + 3}/<i>x</i>.</p>`,
  (a) => ['Observă că al doilea termen e cu ' + a + ' mai mare decât primul.', `Adună aceeași diferență: <i>x</i> = ${a + 3} + ${a}.`, `Răspunde: <i>x</i> = ${2 * a + 3}.`],
  'Într-o proporție se înmulțește, nu se adună aceeași diferență.',
  [['Diferența nu e aceea.', 'Diferența e calculată corect, dar nu ea se păstrează.'], ['Proporția nu se poate rezolva, pentru că are prea puține numere cunoscute.', 'Se poate: are o singură necunoscută.']],
  (a) => calc(`x = ${2 * a} · ${a + 3} : ${a} = ${2 * (a + 3)}`),
);
const feThales = fe(
  'th-fe',
  (a) => `<p>Bogdan: <i>MN</i> ∥ <i>BC</i>, <i>AM</i> = ${a}, <i>MB</i> = ${2 * a}, <i>AN</i> = ${a + 1}. Caută <i>NC</i>.</p>`,
  (a) => ['Scrie că teorema lui Thales se aplică.', `Scrie ${a}/${2 * a} = <i>NC</i>/${a + 1}.`, 'Calculează NC din această proporție.'],
  'Pe a doua latură a inversat ordinea: trebuie AN/NC.',
  [['Thales nu se aplică aici.', 'Se aplică: MN este paralelă cu BC.'], ['AM și MB nu pot intra în același raport, pentru că au lungimi diferite.', 'Pot: sunt pe aceeași latură.']],
  (a) => calc(`NC = 2 · ${a + 1} = ${2 * a + 2}`),
);
const feReciproca = fe(
  'rt-fe',
  (a) => `<p>Cora verifică dacă <i>MN</i> ∥ <i>BC</i>: <i>AM</i> = ${a}, <i>MB</i> = ${a + 1}, <i>AN</i> = ${a + 2}, <i>NC</i> = ${a + 3}.</p>`,
  () => [`Calculează MB − AM = 1 și NC − AN = 1.`, `Spune că diferențele egale înseamnă segmente proporționale.`, 'Trage concluzia că MN ∥ BC.'],
  'Proporționalitatea se verifică prin rapoarte, nu prin diferențe.',
  [['Diferențele sunt calculate greșit, altfel cele două drepte ar ieși paralele.', 'Sunt corecte.'], ['Reciproca lui Thales nu există.', 'Există și e în programă.']],
  (a) => `${a}/${a + 1} ≠ ${a + 2}/${a + 3}, deci MN nu e paralelă cu BC.`,
);
const feFund = fe(
  'tf-fe',
  (a) => `<p>Doru: <i>MN</i> ∥ <i>BC</i>, <i>AM</i> = ${a}, <i>MB</i> = ${a}, <i>BC</i> = ${4 * a}. Caută <i>MN</i>.</p>`,
  (a) => ['Observă că Δ<i>AMN</i> ∼ Δ<i>ABC</i>.', `Scrie MN/BC = AM/MB = 1.`, `Răspunde: MN = ${4 * a}.`],
  'MN/BC este egal cu AM/AB, unde AB e toată latura.',
  [['Triunghiurile nu sunt asemenea, deci laturile nu se compară.', 'Sunt: teorema fundamentală.'], ['MN nu se poate afla.', 'Se poate, cu raportul corect.']],
  (a) => calc(`MN = ${4 * a} · ${a}/${2 * a} = ${2 * a}`),
);
const feCriterii = fe(
  'cr-fe',
  (a) => `<p>Ema compară triunghiurile cu laturile ${a + 1}, ${a + 2}, ${a + 3} și ${a + 3}, ${a + 4}, ${a + 5}.</p>`,
  () => ['Așază laturile crescător în ambele.', 'Vede că fiecare latură e cu 2 mai mare, deci spune că sunt proporționale.', 'Trage concluzia că triunghiurile sunt asemenea.'],
  'Laturi proporționale înseamnă același raport, nu aceeași diferență.',
  [['Laturile nu trebuie ordonate.', 'Ordonarea ajută la potrivirea lor.'], ['Trei laturi nu ajung niciodată ca să arăți că triunghiurile sunt asemenea.', 'Criteriul LLL folosește exact trei laturi.']],
  (a) => `${a + 3}/${a + 1} ≠ ${a + 5}/${a + 3}, deci nu sunt asemenea.`,
);

const multiAsemanare: QuestionGen = {
  id: 'tf-multi',
  make(rng) {
    const m = rng.int(2, 4);
    const n = rng.int(1, 4);
    const u = rng.int(2, 4);
    const w = rng.int(2, 2 * u - 1); // AB = AC, deci BC < 2·AB
    const ab = (m + n) * u;
    const bc = (m + n) * w;
    const mn = m * w;
    return {
      type: 'multi',
      prompt: `<p>În triunghiul <i>ABC</i>, <i>AB</i> = ${ab} cm, <i>BC</i> = ${bc} cm, <i>AC</i> = ${ab} cm. <i>M</i> e pe <i>AB</i>, <i>N</i> e pe <i>AC</i>, <i>AM</i> = ${m * u} cm, iar <i>MN</i> ∥ <i>BC</i>.</p>`,
      figure: () => cutSketch([side('A', 'M', m * u), side('B', 'C', bc)], m / (m + n)),
      parts: [
        { label: 'a)', prompt: 'Cât are MN?', answer: mn, unit: 'cm', mistakes: [{ value: bc, msg: 'MN e mai scurt decât BC.' }], explain: calc(`MN = ${bc} · ${m * u}/${ab} = ${mn} cm`) },
        { label: 'b)', prompt: 'Cât are NC?', answer: n * u, unit: 'cm', mistakes: [{ value: m * u, msg: 'Aceasta e AN.' }], explain: `AN = ${m * u} cm, deci NC = ${ab} − ${m * u} = ${n * u} cm.` },
        { label: 'c)', prompt: 'Cât este perimetrul patrulaterului BCNM?', answer: n * u * 2 + bc + mn, unit: 'cm', mistakes: [{ value: bc + mn + n * u, msg: 'Patrulaterul are și latura NC, și latura MB.' }], explain: `${n * u} + ${bc} + ${n * u} + ${mn} = ${n * u * 2 + bc + mn} cm.` },
      ],
    };
  },
};

const enAsemanare: ExamGen = {
  id: 'asemanare-en',
  make(rng) {
    const m = rng.int(2, 4);
    let n = rng.int(2, 5);
    if (n === m) n++;
    const u = rng.int(3, 5);
    const v = u + rng.int(1, 2);
    const w = rng.int(v - u + 1, v + u - 1); // laturile formează un triunghi
    const am = m * u;
    const mb = n * u;
    const an = m * v;
    const nc = n * v;
    const bc = (m + n) * w;
    const mn = m * w;
    return {
      prompt: `<p>În triunghiul <i>ABC</i>, <i>M</i> ∈ <i>AB</i> și <i>N</i> ∈ <i>AC</i>, cu <i>AM</i> = ${am} cm, <i>MB</i> = ${mb} cm, <i>AN</i> = ${an} cm, <i>NC</i> = ${nc} cm și <i>BC</i> = ${bc} cm.</p>`,
      figure: () => cutSketch([side('A', 'M', am), side('M', 'B', mb), side('A', 'N', an), side('N', 'C', nc), side('B', 'C', bc)], m / (m + n)),
      parts: [
        { label: 'a)', task: 'Arată că <i>MN</i> ∥ <i>BC</i>.', barem: [{ text: calc(`AM/MB = ${am}/${mb} și AN/NC = ${an}/${nc}, ambele egale cu ${ratioText(m, n)}`), points: 1 }, { text: 'Din reciproca teoremei lui Thales, <i>MN</i> ∥ <i>BC</i>', points: 1 }] },
        {
          label: 'b)',
          task: 'Calculează lungimea segmentului <i>MN</i>.',
          barem: [
            { text: 'Δ<i>AMN</i> ∼ Δ<i>ABC</i> (teorema fundamentală)', points: 1 },
            { text: calc(`MN/BC = AM/AB = ${am}/${am + mb}`), points: 1 },
            { text: calc(`MN = ${mn} cm`), points: 1 },
          ],
        },
      ],
      check: { am, mb, an, nc, bc, mn },
    };
  },
};

const enLul: ExamGen = {
  id: 'asemanare-en-lul',
  make(rng) {
    const s = rng.int(1, 3);
    const p = rng.int(2 * s, 3 * s + 2);
    const q = rng.int(2, 8);
    const ab = 4 * p;
    const ac = 5 * p;
    const am = 5 * s;
    const an = 4 * s;
    const bc = q * p;
    const mn = q * s;
    return {
      prompt: `<p>În triunghiul <i>ABC</i>, <i>AB</i> = ${ab} cm, <i>AC</i> = ${ac} cm și <i>BC</i> = ${bc} cm. Pe <i>AB</i> se ia <i>M</i> cu <i>AM</i> = ${am} cm, iar pe <i>AC</i> se ia <i>N</i> cu <i>AN</i> = ${an} cm.</p>`,
      parts: [
        { label: 'a)', task: 'Arată că Δ<i>AMN</i> ∼ Δ<i>ACB</i>.', barem: [{ text: calc(`AM/AC = ${am}/${ac} și AN/AB = ${an}/${ab}, ambele egale cu ${ratioText(s, p)}`), points: 1 }, { text: 'Unghiul <i>A</i> este comun, deci triunghiurile sunt asemenea (LUL)', points: 1 }] },
        {
          label: 'b)',
          task: 'Calculează lungimea segmentului <i>MN</i>.',
          barem: [
            { text: 'Scrie perechile de laturi omoloage: <i>MN</i> și <i>BC</i>', points: 1 },
            { text: calc(`MN/CB = ${ratioText(s, p)}`), points: 1 },
            { text: calc(`MN = ${mn} cm`), points: 1 },
          ],
        },
      ],
      check: { ab, ac, bc, am, an, mn },
    };
  },
};

const feArii: QuestionGen = {
  id: 'ar-fe',
  make(rng) {
    const k = rng.int(3, 6);
    const aria = rng.int(2, 9);
    return {
      type: 'find-error',
      prompt: `<p>Δ<i>ABC</i> ∼ Δ<i>DEF</i>, <i>AB</i>/<i>DE</i> = ${k}, iar aria triunghiului <i>DEF</i> este ${aria} cm². Ilinca caută aria triunghiului <i>ABC</i>.</p>`,
      steps: [`Raportul de asemănare este ${k}.`, `Înmulțește aria cu raportul: ${calc(`Aria = ${k} · ${aria} = ${k * aria} cm²`)}`, `Răspunde: ${k * aria} cm².`],
      wrongIndex: 1,
      reasons: reasons(
        'Aria se înmulțește cu pătratul raportului de asemănare.',
        ['Raportul de asemănare este altul decât cel dat în problemă.', `Este ${k}, chiar cel dat.`],
        ['Ariile nu se pot compara.', 'Se pot: triunghiurile sunt asemenea.'],
      ),
      explain: calc(`Aria = ${k}² · ${aria} = ${k * k * aria} cm²`),
    };
  },
};

const feApropiere: QuestionGen = {
  id: 'ap-fe',
  make(rng) {
    const h = rng.pick([1, 1.5, 2]);
    const u = rng.pick(h === 2 ? [3, 4] : [2, 3, 4]); // la h = u pasul greșit ar da chiar răspunsul bun
    const k = rng.pick([3, 4, 5, 6]);
    const nm = (v: number) => String(v).replace('.', ',');
    return {
      type: 'find-error',
      prompt: `<p>Un băț de ${nm(h)} m are umbra de ${nm(u)} m, iar un copac are, în același moment, umbra de ${nm(u * k)} m. Ana caută înălțimea copacului.</p>`,
      steps: ['Triunghiurile băț-umbră și copac-umbră sunt asemenea.', `Adună diferența umbrelor: ${nm(h)} + (${nm(u * k)} − ${nm(u)}) = ${nm(h + u * k - u)} m.`, `Răspunde: ${nm(h + u * k - u)} m.`],
      wrongIndex: 1,
      reasons: reasons(
        'Asemănarea păstrează raportul, nu diferența.',
        ['Triunghiurile nu sunt asemenea, pentru că au mărimi diferite.', 'Sunt: razele soarelui sunt paralele și bățul, ca și copacul, stă drept.'],
        ['Umbrele nu se pot compara.', 'Se pot: sunt măsurate în același moment.'],
      ),
      explain: calc(`${nm(u * k)} : ${nm(u)} = ${k}, ${nm(h)} · ${k} = ${nm(h * k)} m`),
    };
  },
};

const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  'segmente-proportionale': { findError: [feSegmente] },
  'teorema-lui-thales': { findError: [feThales] },
  'reciproca-lui-thales': { findError: [feReciproca] },
  'teorema-fundamentala': { findError: [feFund], multi: [multiAsemanare], exam: [enAsemanare] },
  'criterii-de-asemanare': { findError: [feCriterii], exam: [enLul] },
  'raportul-ariilor': { findError: [feArii] },
  'aproximarea-distantelor': { findError: [feApropiere] },
};

const lessons = addExtras(withLife('asemanare', attachPractice([segmenteLesson, thalesLesson, reciprocaLesson, fundamentalaLesson, criteriiLesson, ariiLesson, apropiereLesson], PRACTICE)), ASEMANARE_EXTRAS);

export const asemanare: Chapter = {
  id: 'asemanare',
  title: 'Asemănarea triunghiurilor',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Segmente proporționale, teorema lui Thales și reciproca ei, triunghiuri asemenea, criteriile de asemănare, raportul ariilor și aproximarea distanțelor.',
  lessons,
  glossary: ASEMANARE_GLOSSARY,
  notes: [{ text: 'Asemenea înseamnă aceeași formă, nu neapărat aceeași mărime.' }, { text: 'Rapoartele se scriu în aceeași ordine pe ambele părți.', red: true }],
  test: [...lessons.flatMap((l) => (l.quiz ?? []).slice(0, 2)), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
