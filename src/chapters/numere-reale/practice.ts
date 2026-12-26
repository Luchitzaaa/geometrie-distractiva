// Antrenamentul în plus pentru lecțiile despre numere reale: găsește greșeala, probleme în mai mulți pași
// (cu enunț în cuvinte, fără calculul dat) și probleme ca la Evaluarea Națională. Numerele le calculează codul.
import type { QuestionGen, ExamGen, LessonDef, MultiQuestion, Mistake } from '../../core/types';
import { reasons } from '../common';
import { mm } from '../../math/mathml';
import { num, cuNumar } from '../../core/format';
import { root, SQUAREFREE } from './generators';
import { weightedMean } from './lessons/rat-medii-ecuatie';
import { lowerRoot } from './lessons/irationale';

type Part = MultiQuestion['parts'][number];
const part = (label: string, prompt: string, answer: number, explain: string, mistakes: [number, string][] = [], unit = ''): Part => ({
  label,
  prompt,
  answer,
  unit,
  explain,
  mistakes: mistakes.filter(([v]) => Math.abs(v - answer) > 0.011).map(([value, msg]): Mistake => ({ value, msg })),
});
const r2 = (v: number) => Math.round(v * 100) / 100;

const fePatrat: QuestionGen = {
  id: 'pp-fe',
  make(rng) {
    const a = rng.int(3, 9);
    const b = rng.int(3, 9);
    return {
      type: 'find-error',
      prompt: `<p>Dan a calculat ${mm(`√(${a * a} + ${b * b})`)}.</p>`,
      steps: [`Scrie ${mm(`√(${a * a} + ${b * b}) = √${a * a} + √${b * b}`)}.`, `Calculează radicalii: ${mm(`${a} + ${b}`)}.`, `Rezultatul lui este ${a + b}.`],
      wrongIndex: 0,
      reasons: reasons(
        'Radicalul unei sume nu se desface în suma radicalilor.',
        [`√${a * a} nu este ${a}.`, `Ba da: ${a} · ${a} = ${a * a}.`],
        ['A adunat greșit cele două numere în ultimul pas al calculului.', `${a} + ${b} = ${a + b} e corect; greșeala e mai devreme.`],
      ),
      explain: `Întâi se adună: ${mm(`√${a * a + b * b}`)}, apoi se extrage radicalul.`,
    };
  },
};

const multiPodea: QuestionGen = {
  id: 'pp-multi',
  make(rng) {
    const n = rng.int(8, 25);
    const l = rng.pick([20, 25, 40, 50]);
    return {
      type: 'multi',
      prompt: `<p>O cameră pătrată e acoperită cu ${cuNumar(n * n, 'plăci')} pătrate de gresie, fiecare cu latura de ${l} cm.</p>`,
      parts: [
        part('a)', 'Câte plăci sunt pe o latură a camerei?', n, `√${n * n} = ${n}.`, [[(n * n) / 4, 'Nu împărți la 4: cauți numărul care înmulțit cu el însuși dă numărul de plăci.']]),
        part('b)', 'Cât are latura camerei, în metri?', r2((n * l) / 100), `${n} · ${l} cm = ${n * l} cm = ${num(r2((n * l) / 100))} m.`, [[n * l, 'Ai rămas în centimetri.']], 'm'),
        part('c)', 'Cât este perimetrul camerei, în metri?', r2((4 * n * l) / 100), `4 · ${num(r2((n * l) / 100))} = ${num(r2((4 * n * l) / 100))} m.`, [[r2((n * l) / 100) ** 2, 'Ai calculat aria camerei, nu perimetrul.'], [4 * n * l, 'Ai rămas în centimetri. Răspunsul se cere în metri.']], 'm'),
      ],
    };
  },
};

const feEstimare: QuestionGen = {
  id: 'ir-fe',
  make(rng) {
    const n = rng.pick([2, 3, 5, 6, 7, 10, 11]);
    const v = lowerRoot(n, 2);
    return {
      type: 'find-error',
      prompt: `<p>Sara scrie despre ${mm(`√${n}`)}.</p>`,
      steps: [`Calculatorul arată aproximativ ${num(v)}.`, `Deci ${mm(`√${n} = ${num(v)}`)}, exact.`, 'Un număr cu două zecimale este rațional.'],
      wrongIndex: 1,
      reasons: reasons(
        `${num(v)} este doar o aproximare: pătratul lui nu este ${n}.`,
        ['Calculatorul nu poate aproxima radicalii, deci numărul afișat e greșit.', 'Poate aproxima, dar rotunjește.'],
        ['Numerele cu zecimale nu sunt raționale.', 'Zecimalele finite se scriu ca fracție, deci sunt raționale.'],
      ),
      explain: `${num(v)}² = ${num(Math.round(v * v * 10000) / 10000, 4)}, nu ${n}. Se scrie ${mm(`√${n} ≈ ${num(v)}`)}.`,
    };
  },
};

const multiEstimare: QuestionGen = {
  id: 'ir-multi',
  make(rng) {
    const n = rng.pick([20, 30, 40, 55, 70, 90, 120, 150]);
    const lo = Math.floor(Math.sqrt(n));
    const lo1 = lowerRoot(n, 1);
    return {
      type: 'multi',
      prompt: `<p>Un strat de flori pătrat are aria de ${n} m². Vrei să afli cât e latura, fără calculator.</p>`,
      parts: [
        part('a)', 'Care este partea întreagă a laturii?', lo, `${lo}² = ${lo * lo} < ${n} < ${(lo + 1) ** 2} = ${lo + 1}², deci partea întreagă este ${lo}.`, [[lo + 1, 'Pătratul acestui număr depășește aria.']], 'm'),
        part('b)', 'Aproximarea prin lipsă cu o zecimală?', lo1, `${num(lo1)}² = ${num(r2(lo1 * lo1))} < ${n} < ${num(r2((lo1 + 0.1) ** 2))} = ${num(r2(lo1 + 0.1))}², deci aproximarea prin lipsă este ${num(lo1)}.`, [[r2(lo1 + 0.1), 'Aceasta este aproximarea prin adaos.']], 'm'),
        part('c)', 'Cumperi gard socotind latura aproximată prin adaos, cu o zecimală. Câți metri iei pentru toate cele patru laturi?', r2(4 * (lo1 + 0.1)), `4 · ${num(r2(lo1 + 0.1))} = ${num(r2(4 * (lo1 + 0.1)))} m.`, [[r2(4 * lo1), 'Cu aproximarea prin lipsă gardul n-ar ajunge.']], 'm'),
      ],
    };
  },
};

const feComparare: QuestionGen = {
  id: 'cmp-fe',
  make(rng) {
    const a = rng.int(2, 9);
    return {
      type: 'find-error',
      prompt: `<p>Luca compară ${mm(`${a}√2`)} cu ${mm('√(' + (2 * a + 1) + ')')}.</p>`,
      steps: [`Se uită sub radical: 2 și ${2 * a + 1}.`, `Cum 2 < ${2 * a + 1}, trage concluzia ${mm(`${a}√2 < √${2 * a + 1}`)}.`, 'Scrie răspunsul.'],
      wrongIndex: 1,
      reasons: reasons(
        `Nu a ținut cont de factorul ${a}: trebuie introdus sub radical.`,
        [`2 nu este mai mic decât ${2 * a + 1}.`, 'Ba da, dar nu asta se compară.'],
        ['Radicalii nu se pot compara niciodată cu alți radicali care au număr în față.', 'Se compară, prin numerele de sub radical.'],
      ),
      explain: `${mm(`${a}√2 = √${2 * a * a}`)} și ${2 * a * a} > ${2 * a + 1}, deci primul este mai mare.`,
    };
  },
};

const enComparare: ExamGen = {
  id: 'cmp-en',
  make(rng) {
    const a = rng.int(2, 8);
    const x = 2 * a * a;
    const y = 3 * a * a;
    return {
      prompt: `<p>Se dau numerele ${mm(`x = √${x}`)}, ${mm(`y = √${y}`)} și ${mm(`z = ${a + 1}√2`)}.</p>`,
      parts: [
        { label: 'a)', task: `Arată că ${mm(`x = ${a}√2`)}.`, barem: [{ text: mm(`${x} = ${a * a}·2`), points: 1 }, { text: mm(`x = √(${a * a}·2) = ${a}√2`), points: 1 }] },
        {
          label: 'b)',
          task: 'Ordonează crescător cele trei numere.',
          barem: [
            { text: mm(`z = √${2 * (a + 1) ** 2}`), points: 1 },
            { text: `Compară numerele de sub radical: ${x}, ${y} și ${2 * (a + 1) ** 2}.`, points: 1 },
            { text: y < 2 * (a + 1) ** 2 ? mm('x < y < z') : mm('x < z < y'), points: 1 },
          ],
        },
      ],
      check: { a, x, y, z2: 2 * (a + 1) ** 2 },
    };
  },
};

const feModul: QuestionGen = {
  id: 'mod-fe',
  make(rng) {
    const b = rng.pick([2, 3, 5, 6, 7]);
    const k = rng.int(4, 8);
    return {
      type: 'find-error',
      prompt: `<p>Ilinca scrie fără modul ${mm(`|√${b} − ${k}|`)}.</p>`,
      steps: [`Observă că ${mm(`√${b} < ${k}`)}.`, `Deci ${mm(`√${b} − ${k} < 0`)}.`, `Scoate barele: ${mm(`|√${b} − ${k}| = √${b} − ${k}`)}.`],
      wrongIndex: 2,
      reasons: reasons(
        'Pentru o expresie negativă, modulul este opusul ei.',
        [`√${b} nu este mai mic decât ${k}.`, `${b} < ${k * k}, deci este.`],
        ['Modulul nu se poate scoate niciodată dintr-o expresie cu radicali.', 'Se poate, după ce afli semnul.'],
      ),
      explain: mm(`|√${b} − ${k}| = ${k} − √${b}`),
    };
  },
};

const multiTemperatura: QuestionGen = {
  id: 'mod-multi',
  make(rng) {
    const night = rng.int(2, 14);
    const day = rng.int(1, 15);
    const eve = rng.int(1, night - 1 > 0 ? night - 1 : 1);
    return {
      type: 'multi',
      prompt: `<p>Într-o zi de iarnă s-au măsurat −${night}° noaptea, ${day}° la prânz și −${eve}° seara.</p>`,
      parts: [
        part('a)', 'Cu câte grade a crescut temperatura de noaptea până la prânz?', night + day, `|−${night} − ${day}| = ${night + day}.`, [[Math.abs(day - night), 'De la o temperatură negativă la una pozitivă treci prin zero: distanțele se adună.']]),
        part('b)', 'Cu câte grade diferă temperatura de seara față de cea de noaptea?', night - eve, `|−${eve} − (−${night})| = ${night - eve}.`, [[night + eve, 'Amândouă sunt sub zero: distanțele față de zero se scad.']]),
        part('c)', 'Care e suma modulelor celor trei temperaturi?', night + day + eve, `${night} + ${day} + ${eve} = ${night + day + eve}.`, [[day - night - eve, 'Modulele sunt toate pozitive.']]),
      ],
    };
  },
};

const feOperatii: QuestionGen = {
  id: 'op-fe',
  make(rng) {
    const b = rng.pick([2, 3, 5]);
    const a = rng.int(2, 5);
    const c = rng.int(2, 5);
    return {
      type: 'find-error',
      prompt: `<p>Victor adună ${mm(`${a}√${b} + ${c}√${b}`)}.</p>`,
      steps: ['Observă că radicalii sunt asemenea.', `Adună numerele din față: ${mm(`${a} + ${c} = ${a + c}`)}.`, `Adună și numerele de sub radical: rezultatul este ${mm(`${a + c}√${2 * b}`)}.`],
      wrongIndex: 2,
      reasons: reasons(
        'La adunarea radicalilor asemenea, numărul de sub radical rămâne neschimbat.',
        ['Radicalii nu sunt asemenea, deci nu aveam voie să adunăm numerele din fața lor.', `Sunt: amândoi au ${b} sub radical.`],
        ['Numerele din față se înmulțesc.', 'La adunare, se adună.'],
      ),
      explain: mm(`${a}√${b} + ${c}√${b} = ${a + c}√${b}`),
    };
  },
};

const enOperatii: ExamGen = {
  id: 'op-en',
  make(rng) {
    const b = rng.pick([2, 3, 5]);
    const p = rng.int(3, 6);
    const q = rng.int(2, p - 1);
    const s = p + q;
    return {
      prompt: `<p>Fie ${mm(`a = √${p * p * b} + √${q * q * b} − ${root(s - 1, b)}`)}.</p>`,
      parts: [
        {
          label: 'a)',
          task: `Arată că ${mm(`a = √${b}`)}.`,
          barem: [
            { text: `${mm(`√${p * p * b} = ${root(p, b)}`)} și ${mm(`√${q * q * b} = ${root(q, b)}`)}`, points: 1 },
            { text: mm(`a = (${p} + ${q} − ${s - 1})√${b} = √${b}`), points: 1 },
          ],
        },
        {
          label: 'b)',
          task: `Calculează ${mm(`a² + a·${root(p, b)}`)}.`,
          barem: [
            { text: mm(`a² = ${b}`), points: 1 },
            { text: mm(`a·${root(p, b)} = ${p}·${b} = ${p * b}`), points: 1 },
            { text: mm(`${b} + ${p * b} = ${b + p * b}`), points: 1 },
          ],
        },
      ],
      check: { b, p, q, rezultat: b + p * b },
    };
  },
};

const multiOperatii: QuestionGen = {
  id: 'op-multi',
  make(rng) {
    const b = rng.pick([2, 3, 5]);
    const x = rng.int(2, 5);
    const y = rng.int(2, 5);
    return {
      type: 'multi',
      prompt: `<p>Un dreptunghi are lungimea ${mm(`${root(x, b)}`)} cm și lățimea ${mm(`${root(y, b)}`)} cm.</p>`,
      parts: [
        part('a)', 'Cât este aria dreptunghiului?', x * y * b, `${x} · ${y} · ${b} = ${x * y * b} cm².`, [[x * y, `√${b} · √${b} = ${b}, nu 1.`]], 'cm²'),
        part('b)', `Perimetrul se scrie k√${b}. Cât este k?`, 2 * (x + y), `2 · (${x} + ${y}) = ${2 * (x + y)}.`, [[x + y, 'Perimetrul are două lungimi și două lățimi.']]),
        part('c)', 'Cât este pătratul diagonalei?', (x * x + y * y) * b, `Pitagora: ${x * x * b} + ${y * y * b} = ${(x * x + y * y) * b}.`, [[(x + y) ** 2 * b, 'Se adună pătratele laturilor, nu pătratul sumei.']]),
      ],
    };
  },
};

const feRat: QuestionGen = {
  id: 'rat-fe',
  make(rng) {
    const b = rng.pick([2, 3, 5, 7]);
    const k = rng.int(2, 5);
    return {
      type: 'find-error',
      prompt: `<p>Maria raționalizează numitorul fracției ${mm(`${k * b}/√${b}`)}.</p>`,
      steps: [`Înmulțește numitorul cu ${mm(`√${b}`)}: obține ${b}.`, `Lasă numărătorul neschimbat: ${mm(`${k * b}/${b}`)}.`, `Simplifică: rezultatul este ${k}.`],
      wrongIndex: 1,
      reasons: reasons(
        'Și numărătorul trebuie înmulțit cu același radical, altfel se schimbă valoarea.',
        [`√${b} · √${b} nu este ${b}.`, 'Ba da, din definiția radicalului.'],
        ['Fracția nu se mai poate simplifica la final, deci pasul făcut nu avea niciun rost.', 'După pași corecți se poate simplifica.'],
      ),
      explain: mm(`${k * b}/√${b} = ${k * b}√${b}/${b} = ${k}√${b}`),
    };
  },
};

const multiRat: QuestionGen = {
  id: 'rat-multi',
  make(rng) {
    const b = rng.pick([2, 3, 5, 7]);
    const k = rng.int(2, 6);
    return {
      type: 'multi',
      prompt: `<p>Un dreptunghi are aria ${k * b} cm² și una dintre laturi ${mm(`√${b}`)} cm.</p>`,
      parts: [
        part('a)', `Cealaltă latură, după raționalizare, se scrie m√${b}. Cât este m?`, k, `${k * b} : √${b} = ${k * b}√${b} : ${b} = ${k}√${b}, deci m = ${k}.`, [[k * b, 'Ai amplificat cu radicalul. Împarte și la numitorul nou.']]),
        part('b)', 'Cât este pătratul acestei laturi?', k * k * b, `(${k}√${b})² = ${k * k} · ${b} = ${k * k * b}.`, [[k * b, 'Se ridică la pătrat și coeficientul, și radicalul.']]),
        part('c)', `Perimetrul se scrie n√${b}. Cât este n?`, 2 * (k + 1), `2 · (${k} + 1) = ${2 * (k + 1)}.`, [[k + 1, 'Sunt două perechi de laturi.']]),
      ],
    };
  },
};

const feMedie: QuestionGen = {
  id: 'med-fe',
  make(rng) {
    const a = rng.int(5, 8);
    const b = a + rng.int(1, 2);
    return {
      type: 'find-error',
      prompt: `<p>Paul calculează media ponderată a notelor ${a} (pondere 1) și ${b} (pondere 3).</p>`,
      steps: [`Produsele: ${a} · 1 + ${b} · 3 = ${a + 3 * b}.`, 'Numără câte note sunt: 2.', `Media: ${a + 3 * b} : 2 = ${num((a + 3 * b) / 2)}.`],
      wrongIndex: 1,
      reasons: reasons(
        'Se împarte la suma ponderilor, 4, nu la numărul de note.',
        ['Produsele dintre fiecare notă și ponderea ei sunt calculate greșit.', 'Sunt corecte.'],
        ['Ponderile trebuie adunate la note.', 'Ponderile se înmulțesc cu notele.'],
      ),
      explain: `${a + 3 * b} : 4 = ${num(weightedMean([a, b], [1, 3]))}. Rezultatul trebuie să fie între note.`,
    };
  },
};

const multiMedii: QuestionGen = {
  id: 'med-multi',
  make(rng) {
    const k = rng.int(2, 5);
    const a = rng.int(1, 4);
    const b = a * k * k;
    return {
      type: 'multi',
      prompt: `<p>Un dreptunghi are laturile de ${a} cm și ${b} cm. Vrei un pătrat cu aceeași arie.</p>`,
      parts: [
        part('a)', 'Cât este aria dreptunghiului?', a * b, `${a} · ${b} = ${a * b} cm².`, [[2 * (a + b), 'Acesta e perimetrul.']], 'cm²'),
        part('b)', 'Cât are latura pătratului cu aceeași arie?', a * k, `Media geometrică: √(${a} · ${b}) = ${a * k}.`, [[(a + b) / 2, 'Media aritmetică păstrează perimetrul, nu aria.']], 'cm'),
        part('c)', 'Cu cât e mai mic perimetrul pătratului decât al dreptunghiului?', 2 * (a + b) - 4 * a * k, `Perimetrele sunt ${2 * (a + b)} cm și ${4 * a * k} cm: ${2 * (a + b)} − ${4 * a * k} = ${2 * (a + b) - 4 * a * k} cm.`, [[2 * (a + b), 'Scade și perimetrul pătratului.']], 'cm'),
      ],
    };
  },
};

const enMedii: ExamGen = {
  id: 'med-en',
  make(rng) {
    const s = rng.pick(SQUAREFREE.slice(0, 4));
    const m = rng.int(2, 5);
    // a = m − √s și b = m + √s ar da un produs m² − s; alegem numere cu produs pătrat perfect
    const k = rng.int(2, 6);
    const a = s;
    const b = s * k * k;
    const ma = (a + b) / 2;
    const mg = s * k;
    return {
      prompt: `<p>Fie numerele ${mm(`a = ${a}`)} și ${mm(`b = ${b}`)}.</p>`,
      parts: [
        { label: 'a)', task: `Arată că media geometrică a lui <i>a</i> și <i>b</i> este ${mg}.`, barem: [{ text: mm(`m_g = √(${a}·${b})`.replace('m_g', 'g')), points: 1 }, { text: mm(`√${a * b} = ${mg}`), points: 1 }] },
        {
          label: 'b)',
          task: `Calculează diferența dintre media aritmetică și media geometrică, apoi înmulțește rezultatul cu ${m * 2}.`,
          barem: [
            { text: `media aritmetică: (${a} + ${b}) : 2 = ${num(ma)}`, points: 1 },
            { text: `diferența: ${num(ma)} − ${mg} = ${num(ma - mg)}`, points: 1 },
            { text: `produsul: ${num(ma - mg)} · ${m * 2} = ${num((ma - mg) * m * 2)}`, points: 1 },
          ],
        },
      ],
      check: { a, b, mg, ma, rezultat: (ma - mg) * m * 2 },
    };
  },
};

const feEcuatie: QuestionGen = {
  id: 'ec-fe',
  make(rng) {
    const k = rng.int(2, 9);
    const q = rng.int(2, 5);
    return {
      type: 'find-error',
      prompt: `<p>Teo rezolvă ${mm(`${q}x² = ${q * k * k}`)}.</p>`,
      steps: [`Împarte ambii membri la ${q}: ${mm(`x² = ${k * k}`)}.`, `Extrage radicalul: ${mm(`x = ${k}`)}.`, `Scrie mulțimea soluțiilor: S = {${k}}.`],
      wrongIndex: 1,
      reasons: reasons(
        `A pierdut soluția negativă: și (−${k})² = ${k * k}.`,
        ['Nu avea voie să împartă.', `Împărțirea la ${q}, număr nenul, păstrează soluțiile.`],
        ['Radicalul numărului din dreapta este calculat greșit.', `√${k * k} = ${k} e corect.`],
      ),
      explain: `x = ±${k}, deci S = {−${k}, ${k}}.`,
    };
  },
};

const multiEcuatie: QuestionGen = {
  id: 'ec-multi',
  make(rng) {
    const k = rng.int(3, 12);
    const extra = rng.int(5, 40);
    const area = k * k;
    return {
      type: 'multi',
      prompt: `<p>Un strat pătrat de flori, împreună cu o alee de ${extra} m², ocupă ${area + extra} m².</p>`,
      parts: [
        part('a)', 'Cât este aria stratului?', area, `${area + extra} − ${extra} = ${area} m².`, [[area + 2 * extra, 'Aleea se scade din total.']], 'm²'),
        part('b)', 'Latura x verifică x² = aria. Care este latura stratului?', k, `x = ±${k}, iar lungimea este soluția pozitivă.`, [[area / 2, 'Ai împărțit aria la 2. Latura se află cu radicalul, nu cu împărțirea.'], [area / 4, 'Ai împărțit aria la 4, ca la perimetru. Latura se află cu radicalul.']], 'm'),
        part('c)', 'Câți metri de gard îți trebuie în jurul stratului?', 4 * k, `4 · ${k} = ${4 * k} m.`, [[2 * k, 'Pătratul are patru laturi.']], 'm'),
      ],
    };
  },
};

const enEcuatie: ExamGen = {
  id: 'ec-en',
  make(rng) {
    const k = rng.int(2, 6);
    const b = rng.pick([2, 3, 5, 7]);
    const n = k * k * b;
    return {
      prompt: `<p>Se consideră ecuația ${mm(`x² = ${n}`)}.</p>`,
      parts: [
        { label: 'a)', task: `Arată că ${mm(`√${n} = ${k}√${b}`)}.`, barem: [{ text: mm(`${n} = ${k * k}·${b}`), points: 1 }, { text: mm(`√${n} = ${k}√${b}`), points: 1 }] },
        {
          label: 'b)',
          task: 'Rezolvă ecuația în ℝ și calculează produsul soluțiilor.',
          barem: [
            { text: mm(`x = ±${k}√${b}`), points: 1 },
            { text: `S = {−${k}√${b}, ${k}√${b}}`, points: 1 },
            { text: `produsul soluțiilor este −${n}`, points: 1 },
          ],
        },
      ],
      check: { k, b, n },
    };
  },
};

export const MORE_PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  'radical-din-patrat-perfect': { findError: [fePatrat], multi: [multiPodea] },
  'numere-irationale': { findError: [feEstimare], multi: [multiEstimare] },
  'compararea-numerelor': { findError: [feComparare], exam: [enComparare] },
  modulul: { findError: [feModul], multi: [multiTemperatura] },
  'operatii-numere-reale': { findError: [feOperatii], multi: [multiOperatii], exam: [enOperatii] },
  rationalizarea: { findError: [feRat], multi: [multiRat] },
  mediile: { findError: [feMedie], multi: [multiMedii], exam: [enMedii] },
  'ecuatia-x-patrat': { findError: [feEcuatie], multi: [multiEcuatie], exam: [enEcuatie] },
};
