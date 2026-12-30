import { cuNumar, num } from '../../core/format';
import type { Chapter, LessonDef, QuestionGen, ExamGen } from '../../core/types';
import { attachPractice, reasons } from '../common';
import { withLife } from '../life';
import { mm } from '../../math/mathml';
import { lin, linearBoth, system, sysHtml } from './generators';
import { egalitatiLesson, gradulIntaiLesson } from './lessons/ecuatii';
import { substitutieLesson, reducereLesson, problemeLesson } from './lessons/sisteme';
import { ECUATII_GLOSSARY } from './glossary';

const feEgal: QuestionGen = {
  id: 'eg-fe',
  make(rng) {
    const k = rng.int(2, 6);
    // cu k = 2 și x = 2, kx − k = x: pasul greșit ar da chiar soluția
    const x = rng.int(k === 2 ? 3 : 2, 9);
    const b = rng.int(1, 9);
    return {
      type: 'find-error',
      prompt: `<p>Andrei rezolvă ${mm(`${lin(k, b)} = ${k * x + b}`)}.</p>`,
      steps: [`Scade ${b} din ambii membri: ${mm(`${k}x = ${k * x}`)}.`, `Scade ${k} din ambii membri: ${mm(`x = ${k * x - k}`)}.`, `Scrie soluția: ${k * x - k}.`],
      wrongIndex: 1,
      reasons: reasons(
        `x este înmulțit cu ${k}, deci se împarte la ${k}, nu se scade ${k}.`,
        [`Nu avea voie să scadă ${b}.`, 'Scăderea din ambii membri păstrează egalitatea.'],
        ['Rezultatul scăderii de la primul pas este calculat greșit.', `${k * x + b} − ${b} = ${k * x}, corect.`],
      ),
      explain: mm(`x = ${k * x} : ${k} = ${x}`),
    };
  },
};

const feGradul: QuestionGen = {
  id: 'g1-fe',
  make(rng) {
    const e = linearBoth(rng, { positive: true });
    return {
      type: 'find-error',
      prompt: `<p>Bianca rezolvă ${mm(`${lin(e.a, e.b)} = ${lin(e.c, e.d)}`)}.</p>`,
      steps: [`Aduce termenii cu x în stânga: ${mm(`${lin(e.a + e.c, 0)} = ${lin(0, e.d - e.b)}`)}.`, 'Împarte la coeficientul lui x.', 'Scrie soluția.'],
      wrongIndex: 0,
      reasons: reasons(
        `Când x trece în stânga își schimbă semnul: trebuie scăzut.`,
        ['Nu poți muta termeni dintr-un membru în altul.', 'Poți, scăzând același termen din ambii membri.'],
        ['Termenii liberi nu se mută niciodată în celălalt membru al ecuației.', 'Se mută, cu semn schimbat.'],
      ),
      explain: `${mm(`${lin(e.a - e.c, 0)} = ${lin(0, e.d - e.b)}`)}, deci ${mm(`x = ${e.x}`)}.`,
    };
  },
};

const feSub: QuestionGen = {
  id: 'sub-fe',
  make(rng) {
    const s = system(rng, 'substitution');
    return {
      type: 'find-error',
      prompt: `<p>Cezar rezolvă prin substituție sistemul ${sysHtml(s, mm)}</p>`,
      steps: [`Din prima ecuație: ${mm(`y = ${s.c1} + ${lin(s.a1, 0)}`)}.`, 'Înlocuiește y în a doua ecuație.', 'Rezolvă ecuația în x.'],
      wrongIndex: 0,
      reasons: reasons(
        `Termenul cu x trece în dreapta cu semn schimbat.`,
        ['Din prima ecuație nu se poate scoate y în niciun fel.', 'Se poate, pentru că are coeficientul 1.'],
        ['Trebuia să scoată x.', 'Poate scoate oricare necunoscută; y e cea mai comodă.'],
      ),
      explain: mm(`y = ${lin(-s.a1, s.c1)}`),
    };
  },
};

const feRed: QuestionGen = {
  id: 'red-fe',
  make(rng) {
    let s = system(rng, 'reduction');
    // cu c₂ = 0, „uită membrii drepți” ar da același rezultat ca rezolvarea corectă
    while (s.c2 === 0) s = system(rng, 'reduction');
    return {
      type: 'find-error',
      prompt: `<p>Daria adună ecuațiile sistemului ${sysHtml(s, mm)}</p>`,
      steps: [`Adună termenii cu x: ${mm(`${s.a1 + s.a2}x`)}.`, 'Termenii cu y sunt opuși și dispar.', `Scrie ${mm(`${s.a1 + s.a2}x = ${s.c1}`)}.`],
      wrongIndex: 2,
      reasons: reasons(
        'A uitat să adune și membrii drepți.',
        ['Termenii cu y nu dispar.', 'Ba da: sunt opuși, deci suma lor e 0.'],
        ['Coeficienții lui x se scad între ei.', 'La adunarea ecuațiilor se adună.'],
      ),
      explain: mm(`${s.a1 + s.a2}x = ${s.c1 + s.c2}`),
    };
  },
};

const fePr: QuestionGen = {
  id: 'pr-fe',
  make(rng) {
    const x = rng.int(6, 20);
    const d = rng.int(2, 9);
    return {
      type: 'find-error',
      prompt: `<p>Problema: „Suma a două numere este ${2 * x + d}, iar unul e cu ${d} mai mare decât celălalt.” Eric o rezolvă.</p>`,
      steps: ['Notează numărul mic cu x.', `Scrie numărul mare ca ${mm(`${d}x`)}.`, `Pune ecuația: suma este ${2 * x + d}.`],
      wrongIndex: 1,
      reasons: reasons(
        `„Cu ${d} mai mare” înseamnă x + ${d}, nu ${d} ori x.`,
        ['Nu avea voie să noteze numărul necunoscut cu x.', 'Orice literă e bună.'],
        ['Suma se scrie ca produs.', 'Suma este adunare.'],
      ),
      explain: mm(`x + (x + ${d}) = ${2 * x + d}`),
    };
  },
};

const multiPr: QuestionGen = {
  id: 'pr-multi',
  make(rng) {
    const chickens = rng.int(3, 15);
    const rabbits = rng.int(2, 12);
    const heads = chickens + rabbits;
    const legs = 2 * chickens + 4 * rabbits;
    return {
      type: 'multi',
      prompt: `<p>Într-o curte sunt găini și iepuri: ${cuNumar(heads, 'capete')} și ${cuNumar(legs, 'picioare')}.</p>`,
      parts: [
        { label: 'a)', prompt: 'Câte picioare ar fi dacă toate ar fi găini?', answer: 2 * heads, unit: '', explain: `2 · ${heads} = ${2 * heads}.`, mistakes: [{ value: 4 * heads, msg: 'Ai folosit 4 picioare pentru fiecare. O găină are doar 2.' }] },
        { label: 'b)', prompt: 'Câți iepuri sunt?', answer: rabbits, unit: '', explain: `(${legs} − ${2 * heads}) : 2 = ${rabbits}.`, mistakes: [chickens, legs - 2 * heads].filter((v, i, all) => v !== rabbits && all.indexOf(v) === i).map((value) => ({ value, msg: value === chickens ? 'Acesta e numărul de găini, nu de iepuri.' : 'Diferența de picioare se împarte la 2: fiecare iepure are cu 2 picioare mai mult.' })) },
        { label: 'c)', prompt: 'Câte găini sunt?', answer: chickens, unit: '', explain: `${heads} − ${rabbits} = ${chickens}.`, mistakes: [rabbits].filter((v) => v !== chickens).map((value) => ({ value, msg: 'Acesta este numărul de iepuri.' })) },
      ],
    };
  },
};

const enSys: ExamGen = {
  id: 'ec-en-sistem',
  make(rng) {
    const pen = rng.int(2, 6);
    const book = pen + rng.int(2, 9);
    const t1 = 3 * pen + 2 * book;
    const t2 = 5 * pen + book;
    return {
      prompt: `<p>Trei pixuri și două caiete costă ${cuNumar(t1, 'lei')}. Cinci pixuri și un caiet de același fel costă ${cuNumar(t2, 'lei')}.</p>`,
      parts: [
        {
          label: 'a)',
          task: 'Scrie sistemul care descrie situația.',
          barem: [
            { text: `Notăm prețul unui pix cu ${mm('x')} și al unui caiet cu ${mm('y')}: ${mm(`3x + 2y = ${t1}`)}`, points: 1 },
            { text: mm(`5x + y = ${t2}`), points: 1 },
          ],
        },
        {
          label: 'b)',
          task: 'Află prețul unui pix și al unui caiet.',
          barem: [
            { text: mm(`y = ${t2} − 5x`), points: 1 },
            { text: mm(`3x + 2(${t2} − 5x) = ${t1}, x = ${pen}`), points: 1 },
            { text: `y = ${book}: pixul costă ${pen} lei, caietul ${book} lei`, points: 1 },
          ],
        },
      ],
      check: { pen, book, t1, t2 },
    };
  },
};

const enEc: ExamGen = {
  id: 'ec-en-ecuatie',
  make(rng) {
    const e = linearBoth(rng, { positive: true });
    return {
      prompt: `<p>Se dă ecuația ${mm(`${lin(e.a, e.b)} = ${lin(e.c, e.d)}`)}.</p>`,
      parts: [
        {
          label: 'a)',
          task: `Verifică dacă ${mm(`x = ${e.x}`)} este soluție.`,
          barem: [
            { text: `membrul stâng: ${e.a} · ${e.x}${e.b === 0 ? '' : e.b < 0 ? ` − ${-e.b}` : ` + ${e.b}`} = ${num(e.a * e.x + e.b)}`, points: 1 },
            { text: `membrul drept: ${e.c} · ${e.x}${e.d === 0 ? '' : e.d < 0 ? ` − ${-e.d}` : ` + ${e.d}`} = ${num(e.c * e.x + e.d)}; sunt egale`, points: 1 },
          ],
        },
        {
          label: 'b)',
          task: 'Rezolvă ecuația și arată că nu are altă soluție.',
          barem: [
            { text: mm(`${lin(e.a, 0)} − ${lin(e.c, 0)} = ${e.d} ${e.b < 0 ? `+ ${-e.b}` : `− ${e.b}`}`), points: 1 },
            { text: mm(`${lin(e.a - e.c, 0)} = ${e.d - e.b}`), points: 1 },
            { text: `x = ${e.x}, unica soluție, deoarece coeficientul lui x este diferit de 0`, points: 1 },
          ],
        },
      ],
      check: { ...e },
    };
  },
};

const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  'egalitati-echivalente': { findError: [feEgal] },
  'ecuatia-de-gradul-intai': { findError: [feGradul], exam: [enEc] },
  'sisteme-substitutie': { findError: [feSub] },
  'sisteme-reducere': { findError: [feRed], exam: [enSys] },
  'probleme-cu-ecuatii': { findError: [fePr], multi: [multiPr] },
};

// ordinea din programă
const lessons = withLife('ecuatii', attachPractice([egalitatiLesson, gradulIntaiLesson, substitutieLesson, reducereLesson, problemeLesson], PRACTICE));

export const ecuatii: Chapter = {
  id: 'ecuatii',
  subject: 'algebra',
  title: 'Ecuații și sisteme de ecuații liniare',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Balanța ecuațiilor, ax + b = 0, sisteme prin substituție și reducere, probleme.',
  lessons,
  glossary: ECUATII_GLOSSARY,
  notes: [{ text: 'Tot ce faci într-un membru faci și în celălalt.' }, { text: 'La sfârșit verifică soluția în ecuația de la început.', red: true }],
  test: [...lessons.flatMap((l) => (l.quiz ?? []).slice(0, 2)), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
