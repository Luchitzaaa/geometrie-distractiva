import type { Chapter, LessonDef, QuestionGen, ExamGen } from '../../core/types';
import type { GlossEntry } from '../../core/glossary';
import { attachPractice, reasons } from '../common';
import { withLife } from '../life';
import { mm } from '../../math/mathml';
import { pair, planeSketch } from './plane';
import { produsLesson, axeLesson, distantaLesson } from './lessons/plan';
import { dependenteLesson, poligonLesson, table } from './lessons/grafice';

const term = (id: string, title: string, lesson: string, short: string, long: string, alt: string, aliases: string[]): GlossEntry => ({ id, title, aliases, short, long, alt, see: [{ chapter: 'date', lesson }] });

export const DATE_GLOSSARY: GlossEntry[] = [
  term('produs-cartezian', 'produs cartezian', 'produsul-cartezian', 'Mulțimea tuturor perechilor ordonate cu primul element din prima mulțime și al doilea din a doua.', 'Pentru A = {1; 2} și B = {3}, produsul A × B este {(1; 3), (2; 3)}.', 'Toate combinațiile dintre un tricou și o pereche de pantaloni.', ['cartezian', '×']),
  term('pereche-ordonata', 'pereche ordonată', 'produsul-cartezian', 'Două elemente scrise într-o ordine care contează, ca (2; 5). Schimbând ordinea obții, în general, altă pereche.', '(2; 5) și (5; 2) sunt perechi diferite.', 'Ca rândul și locul la cinema: rândul 2, locul 5 nu e rândul 5, locul 2.', ['pereche', 'perechi']),
  term('sistem-de-axe', 'sistem de axe ortogonale', 'sistemul-de-axe', 'Două axe ale numerelor, perpendiculare, cu aceeași origine. Cu ele dai fiecărui punct din plan o pereche de numere.', 'Axa orizontală se numește Ox, cea verticală Oy, iar punctul în care se întâlnesc este O. La punctul (3; 2) mergi 3 pași pe orizontală și urci 2 pe verticală.', 'Ca străzile unui oraș desenat pe pătrățele: spui pe câte străzi la dreapta și câte în sus.', ['reper', 'axe', 'Ox', 'Oy']),
  term('abscisa', 'abscisa', 'sistemul-de-axe', 'Prima coordonată a unui punct: cât te deplasezi pe orizontală de la origine.', 'La punctul (−3; 4), abscisa este −3.', 'Numărul de pași la stânga sau la dreapta.', ['abscisă', 'x']),
  term('ordonata', 'ordonata', 'sistemul-de-axe', 'A doua coordonată a unui punct: cât urci sau cobori față de axa orizontală.', 'La punctul (−3; 4), ordonata este 4.', 'Numărul de etaje urcate sau coborâte.', ['ordonată', 'y']),
  term('distanta-puncte', 'distanța dintre două puncte', 'distanta-dintre-puncte', 'Lungimea segmentului care unește cele două puncte. În reper o afli cu teorema lui Pitagora.', 'Între (0; 0) și (3; 4) distanța este 5.', 'Drumul în linie dreaptă, peste câmp, nu pe străzi.', ['distanta']),
  term('dependenta', 'dependență', 'tabele-si-grafice', 'Legătura dintre două mărimi în care valoarea uneia ține de valoarea celeilalte.', 'Dacă un kilogram costă 5 lei, 3 kilograme costă 15 lei: costul depinde de câte kilograme iei.', 'Cu cât stai mai mult în ploaie, cu atât te uzi mai tare.', ['dependente']),
  term('grafic', 'grafic', 'tabele-si-grafice', 'Desenul în reper al perechilor de valori dintr-o dependență, ca puncte, uneori unite.', 'Pentru perechile (1; 2), (2; 4), graficul are două puncte.', 'Un desen pe care fiecare pereche de valori își are locul ei.', ['grafice', 'diagrama']),
  term('frecventa', 'frecvență', 'poligonul-frecventelor', 'Numărul care arată de câte ori apare o valoare într-un set de date.', 'În 7, 8, 7, 7, frecvența lui 7 este 3.', 'La un vot, câte buletine a primit fiecare variantă.', ['frecventa', 'frecvente']),
  term('poligon-frecvente', 'poligonul frecvențelor', 'poligonul-frecventelor', 'Linia frântă care unește punctele (valoare; frecvență), în ordinea valorilor.', 'Pentru notele 8 (de 2 ori) și 9 (de 3 ori) se unesc (8; 2) și (9; 3).', 'Profilul unui deal: urcă unde valorile apar des.', ['poligon']),
];

const feProdus: QuestionGen = {
  id: 'pc-fe',
  make(rng) {
    const m = rng.int(3, 6);
    const n = rng.int(3, 6);
    return {
      type: 'find-error',
      prompt: `<p>Fane numără perechile din <i>A</i> × <i>B</i>, unde <i>A</i> are ${m} elemente și <i>B</i> are ${n}.</p>`,
      steps: [`Fiecare element din A face perechi cu toate cele ${n} din B.`, `Adună numerele de elemente: ${m} + ${n}.`, `Răspunde: ${m + n} perechi.`],
      wrongIndex: 1,
      reasons: reasons('Perechile se numără prin înmulțire.', ['Elementele din A nu fac perechi cu cele din B.', 'Fac: asta e definiția produsului.'], ['Trebuia scăzut.', 'Nu se scade nimic.']),
      explain: mm(`${m}·${n} = ${m * n}`),
    };
  },
};

const feAxe: QuestionGen = {
  id: 'ax-fe',
  make(rng) {
    const x = rng.int(1, 6);
    let y = rng.int(1, 5);
    if (y === x) y = y === 5 ? 1 : y + 1;
    return {
      type: 'find-error',
      prompt: `<p>Gabi reprezintă punctul <i>A</i>${pair(-x, y)}.</p>`,
      steps: ['Pornește din origine.', `Coboară ${x === 1 ? 'o unitate' : `${x} unități`} pe Oy, folosind primul număr.`, 'Pune punctul și îl notează A.'],
      wrongIndex: 1,
      reasons: reasons('Primul număr se măsoară pe orizontală, pe Ox.', ['Nu se pornește din origine.', 'Se pornește din origine.'], ['Punctul nu se notează.', 'Se notează.']),
      explain: `${x} la stânga pe Ox, apoi ${y} în sus.`,
    };
  },
};

const feDist: QuestionGen = {
  id: 'dist-fe',
  make(rng) {
    const a = rng.int(1, 5);
    const b = rng.int(2, 8);
    return {
      type: 'find-error',
      prompt: `<p>Horia află distanța dintre (−${a}; 0) și (${b}; 0).</p>`,
      steps: ['Observă că ordonatele sunt egale.', `Calculează ${b} − ${a}.`, `Răspunde: ${Math.abs(b - a)}.`],
      wrongIndex: 1,
      reasons: reasons(`Abscisa primului punct este −${a}: trebuie ${b} − (−${a}).`, ['Ordonatele nu sunt egale.', 'Ambele sunt 0.'], ['Trebuia Pitagora cu radical.', 'Pe aceeași orizontală ajunge diferența, dar calculată corect.']),
      explain: `${b} − (−${a}) = ${a + b}.`,
    };
  },
};

const feTabel: QuestionGen = {
  id: 'tab-fe',
  make(rng) {
    const k = rng.int(3, 8);
    return {
      type: 'find-error',
      prompt: `<p>Iris citește tabelul ${table('kg', 'lei', [1, 2, 3], [k, 2 * k, 3 * k])} și caută prețul a 6 kg.</p>`,
      steps: [`1 kg costă ${k} lei.`, `Pentru 6 kg adună 6: ${k} + 6.`, `Răspunde: ${k + 6} lei.`],
      wrongIndex: 1,
      reasons: reasons('Prețul crește cu același număr la fiecare kilogram: se înmulțește cu 6.', ['1 kg nu costă atât.', 'Tabelul arată exact acest preț.'], ['Nu se poate afla din tabel.', 'Se poate, prețul pe kilogram e constant.']),
      explain: `6 · ${k} = ${6 * k} lei.`,
    };
  },
};

const feFrecventa: QuestionGen = {
  id: 'fr-fe',
  make(rng) {
    const k = rng.int(2, 4);
    return {
      type: 'find-error',
      prompt: `<p>Jean reprezintă faptul că nota 9 apare de ${k} ori.</p>`,
      steps: ['Desenează axele: nota pe orizontală, frecvența pe verticală.', `Pune punctul (${k}; 9).`, 'Unește-l cu punctele vecine.'],
      wrongIndex: 1,
      reasons: reasons('A inversat coordonatele: punctul este (9; frecvența).', ['Axele sunt invers alese.', 'Sunt alese corect.'], ['Punctele nu se unesc.', 'La poligonul frecvențelor se unesc.']),
      explain: `Punctul corect: (9; ${k}).`,
    };
  },
};

const multiTriunghi: QuestionGen = {
  id: 'dist-multi',
  make(rng) {
    const w = rng.pick([3, 6, 5, 8, 12]);
    const h = ({ 3: 4, 6: 8, 5: 12, 8: 6, 12: 5 } as Record<number, number>)[w];
    const d = Math.hypot(w, h);
    return {
      type: 'multi',
      prompt: `<p>Punctele <i>A</i>(0; 0), <i>B</i>(${w}; 0) și <i>C</i>(${w}; ${h}) formează un triunghi.</p>`,
      parts: [
        { label: 'a)', prompt: 'Cât este lungimea AC?', answer: d, unit: '', explain: `√(${w * w} + ${h * h}) = ${d}.`, mistakes: [{ value: w + h, msg: 'Pitagora, nu sumă.' }] },
        { label: 'b)', prompt: 'Cât este perimetrul triunghiului?', answer: w + h + d, unit: '', explain: `${w} + ${h} + ${d}.`, mistakes: [{ value: w + h, msg: 'Ai uitat o latură.' }] },
        { label: 'c)', prompt: 'Cât este aria lui?', answer: (w * h) / 2, unit: '', explain: `Triunghiul e dreptunghic în B: ${w} · ${h} : 2.`, mistakes: [{ value: w * h, msg: 'Nu uita împărțirea la 2.' }] },
      ],
    };
  },
};

const enDist: ExamGen = {
  id: 'date-en',
  make(rng) {
    const x = rng.int(1, 6);
    const y = rng.int(1, 4);
    // triunghi isoscel: A(−x; 0), B(x; 0), C(0; y)
    const area = x * y;
    return {
      prompt: `<p>În reperul cartezian se dau <i>A</i>(−${x}; 0), <i>B</i>(${x}; 0) și <i>C</i>(0; ${y}).</p>`,
      figure: () => planeSketch([{ x: -x, y: 0, name: 'A' }, { x, y: 0, name: 'B' }, { x: 0, y, name: 'C' }], [[0, 1], [1, 2], [2, 0]]),
      parts: [
        { label: 'a)', task: 'Arată că triunghiul <i>ABC</i> este isoscel.', barem: [{ text: mm(`AC² = ${x}² + ${y}² = ${x * x + y * y}`), points: 1 }, { text: `${mm(`BC² = ${x * x + y * y}`)}, deci <i>AC</i> = <i>BC</i>`, points: 1 }] },
        {
          label: 'b)',
          task: 'Calculează aria triunghiului.',
          barem: [
            { text: `${mm(`AB = ${x} − (−${x}) = ${2 * x}`)}`, points: 1 },
            { text: `Înălțimea din <i>C</i> pe <i>AB</i> este ordonata lui <i>C</i>: ${y}`, points: 1 },
            { text: mm(`aria = ${2 * x}·${y}/2 = ${area}`.replace('aria', 'S')), points: 1 },
          ],
        },
      ],
      check: { x, y, area },
    };
  },
};

const enNote: ExamGen = {
  id: 'date-en-note',
  make(rng) {
    const total = rng.pick([20, 25]);
    const f = [1, 1, 1, 1, 1];
    for (let i = 5; i < total; i++) f[rng.int(0, 4)]++;
    const high = f[3] + f[4];
    const percent = (high * 100) / total;
    return {
      prompt: `<p>Tabelul arată notele obținute de elevii unei clase la o lucrare.</p>${table('nota', 'elevi', [6, 7, 8, 9, 10], f)}`,
      parts: [
        { label: 'a)', task: `Arată că în clasă sunt ${total} de elevi.`, barem: [{ text: `Adună frecvențele: ${f.join(' + ')}`, points: 1 }, { text: `Obține ${total}`, points: 1 }] },
        {
          label: 'b)',
          task: 'Ce procent dintre elevi au luat cel puțin nota 9?',
          barem: [
            { text: `Numără elevii cu 9 sau 10: ${f[3]} + ${f[4]} = ${high}`, points: 1 },
            { text: `Scrie raportul ${high}/${total}`, points: 1 },
            { text: `Obține ${percent}%`, points: 1 },
          ],
        },
      ],
      check: { total, high, percent, a: f[0], b: f[1], c: f[2], d: f[3], e: f[4] },
    };
  },
};

const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  'produsul-cartezian': { findError: [feProdus] },
  'sistemul-de-axe': { findError: [feAxe] },
  'distanta-dintre-puncte': { findError: [feDist], multi: [multiTriunghi], exam: [enDist] },
  'tabele-si-grafice': { findError: [feTabel] },
  'poligonul-frecventelor': { findError: [feFrecventa], exam: [enNote] },
};

// ordinea din programă
const lessons = withLife('date', attachPractice([produsLesson, axeLesson, distantaLesson, dependenteLesson, poligonLesson], PRACTICE));

export const date: Chapter = {
  id: 'date',
  subject: 'algebra',
  title: 'Elemente de organizare a datelor',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Produsul cartezian, reperul cu axe, distanța dintre puncte, tabele, grafice și poligonul frecvențelor.',
  lessons,
  glossary: DATE_GLOSSARY,
  notes: [{ text: 'Într-o pereche, ordinea contează.' }, { text: 'La grafice, citește întâi ce scrie pe axe.', red: true }],
  test: [...lessons.flatMap((l) => (l.quiz ?? []).slice(0, 2)), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
