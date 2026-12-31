// Estimarea radicalului, numere iraționale, mulțimile de numere; apoi compararea și ordonarea pe axă.
import type { LessonDef, ProofDef } from '../../../core/types';
import { Scene } from '../../../core/scene';
import { line, text } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { g } from '../../../core/glossary';
import { splitSquare } from '../../../math/exact';
import { mm, num, calc, expr, number, choice, slider, visual, axis, axisPoint, linesProof } from '../kit';
import { SQUAREFREE } from '../generators';

/** Aproximarea prin lipsă cu `d` zecimale, calculată exact: cel mai mare k cu k² ≤ n · 100^d. */
const withMeta = (p: ProofDef, extra: Partial<ProofDef>): ProofDef => ({ ...p, ...extra });

export function lowerRoot(n: number, d: number): number {
  const target = n * 100 ** d;
  let k = Math.floor(Math.sqrt(target));
  while (k * k > target) k--;
  while ((k + 1) * (k + 1) <= target) k++;
  return k / 10 ** d;
}

const squeeze: ProofDef = {
  hypothesis: `n natural care nu e pătrat perfect; a, b numere pozitive cu a² < n < b² (a, b zecimale consecutive).`,
  conclusion: `a < √n < b.`,
  academic: [
    {
      title: 'Estimarea radicalului',
      teorema: `Dacă a, b > 0 și a² < n < b², atunci a < √n < b.`,
      ipoteza: `a, b > 0 și a² < n < b².`,
      concluzie: `a < √n < b.`,
      pasi: [
        `Lema: pentru x, y ≥ 0, x < y ⟺ x² < y². Dacă x < y, atunci y² − x² = (y − x)(y + x) > 0. Invers, dacă x ≥ y, atunci x² − y² = (x − y)(x + y) ≥ 0, deci x² < y² nu poate fi adevărat.`,
        `Cum n = (√n)², din a² < (√n)² < b² și lemă rezultă a < √n < b. ∎`,
      ],
    },
    {
      title: '√2 nu este rațional',
      ipoteza: `Presupunem √2 = p/q, fracție ireductibilă.`,
      concluzie: `Contradicție: √2 nu este rațional.`,
      pasi: [
        `Atunci p² = 2q², deci p² e par, deci p e par.`,
        `Scriem p = 2r: 4r² = 2q², deci q² = 2r², deci și q e par.`,
        `Atunci p/q se poate simplifica cu 2, contradicție. Deci √2 nu e rațional. ∎`,
      ],
    },
  ],
  intro: 'Prindem √n între două numere tot mai apropiate, comparând pătratele.',
  otherLabel: 'cu alt număr',
  build(variant) {
    const n = [2, 3, 7, 5][variant % 4];
    const sc = new Scene(400, 270, `√${n} prins între două numere`);
    const rows = [0, 1, 2];
    const steps = rows.map((d) => {
      const lo = lowerRoot(n, d);
      const step = 10 ** -d;
      const hi = Math.round((lo + step) * 100) / 100;
      const y = 50 + d * 85;
      const X = (v: number) => 40 + ((v - lo) / step) * 320;
      sc.add(`a${d}`, line(pt(24, y), pt(376, y), 'ink-line'), 'main', d === 0);
      sc.add(`lo${d}`, text(pt(40, y + 24), num(lo), 'lbl val'), 'labels');
      sc.add(`hi${d}`, text(pt(360, y + 24), num(hi), 'lbl val'), 'labels');
      sc.add(`t${d}`, line(pt(40, y - 8), pt(40, y + 8), 'ink-line'), 'marks');
      sc.add(`u${d}`, line(pt(360, y - 8), pt(360, y + 8), 'ink-line'), 'marks');
      sc.add(`p${d}`, line(pt(X(Math.sqrt(n)), y - 12), pt(X(Math.sqrt(n)), y + 12), 'em-line'), 'marks');
      sc.add(`r${d}`, text(pt(X(Math.sqrt(n)), y - 18), `√${n}`, 'lbl val em'), 'labels');
      return {
        text: `${mm(`${num(lo)}² = ${num(Math.round(lo * lo * 10000) / 10000, 4)} < ${n} < ${num(Math.round(hi * hi * 10000) / 10000, 4)} = ${num(hi)}²`)}, deci ${mm(`√${n}`)} este între ${num(lo)} și ${num(hi)}.`,
        why: d === 0 ? 'Pentru numere pozitive, cel cu pătratul mai mare este mai mare. De aceea comparăm pătratele în locul radicalilor.' : 'Aceeași comparație, cu o zecimală în plus. Intervalul se îngustează de zece ori.',
        apply: (s: Scene, a: boolean) => s.show([`a${d}`, `lo${d}`, `hi${d}`, `t${d}`, `u${d}`, `p${d}`, `r${d}`], a),
      };
    });
    return { scene: sc, steps };
  },
};

const nums = [2, 3, 5, 7, 10, 11, 13];

export const irationaleLesson: LessonDef = {
  id: 'numere-irationale',
  title: 'Estimarea radicalului. Numere iraționale',
  short: 'ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ',
  kind: 'full',
  scope: 'numere pozitive sub radical',
  statement: `<p>Când numărul de sub radical nu e pătrat perfect, îi aflăm radicalul <b>cu aproximație</b>: îl prindem între două numere.</p>
    <p>Un număr care se scrie ca fracție de două numere întregi este <b>rațional</b>. ${g('numar-irational', 'Numerele iraționale')}, ca ${mm('√2')}, nu se pot scrie așa.</p>
    <p>Mulțimile se cuprind una în alta: naturale (ℕ), întregi (ℤ), raționale (ℚ), ${g('numere-reale', 'reale')} (ℝ).</p>`,
  formula: 'ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ',
  margin: { statement: 'Zecimalele unui număr irațional nu se termină și nu se repetă.', explore: 'Fiecare zecimală în plus micșorează de 10 ori intervalul.' },
  explore: {
    title: 'Apropie-te de radical',
    intro: 'Alege numărul și câte zecimale vrei. Linia roșie arată unde este radicalul în intervalul găsit.',
    mount(host) {
      let n = 2;
      let d = 1;
      const draw = visual(host, {
        h: 110,
        label: 'radicalul pe axa numerelor, între două aproximări',
        hint: 'mărește precizia',
        controls: [slider('numărul', 2, 30, n, (v) => ((n = v), draw())), slider('zecimale', 0, 3, d, (v) => ((d = v), draw()))],
        render(bd, info) {
          const lo = lowerRoot(n, d);
          const step = 10 ** -d;
          const hi = Math.round((lo + step) * 1000) / 1000;
          const X = axis(bd, lo, hi, 60, { every: step, x0: 50, x1: 350, decimals: 3 });
          if (splitSquare(n).r === 1) {
            axisPoint(bd, X(lo), 60, `√${n} = ${num(lo, 3)}`);
            info.innerHTML = `${n} este pătrat perfect: ${mm(`√${n} = ${num(Math.sqrt(n))}`)}.`;
          } else {
            axisPoint(bd, X(Math.sqrt(n)), 60, `√${n}`);
            info.innerHTML = `Prin lipsă: <b>${num(lo, 3)}</b>. Prin adaos: <b>${num(hi, 3)}</b>. Orice număr dintre ele greșește cu mai puțin de ${num(step, 3)}.`;
          }
        },
      });
    },
  },
  proof: squeeze,
  example: {
    problem: `<p>Află aproximarea prin lipsă, cu o zecimală, a lui ${mm('√30')}.</p>`,
    steps: [`Între pătrate perfecte: ${calc('25 < 30 < 36')} deci ${mm('√30')} este între 5 și 6.`, `Încercăm zecimile: ${calc('5,4² = 29,16')} ${calc('5,5² = 30,25')}`, `Cum ${mm('29,16 < 30 < 30,25')}, rezultă că ${mm('√30')} este între 5,4 și 5,5.`, `Aproximarea prin lipsă este ${mm('5,4')}.`],
    why: ['Începem cu numere întregi, ca să știm unde căutăm.', 'Ridicăm la pătrat zecimile din interval, nu ghicim.', '30 stă între cele două pătrate, deci radicalul stă între cele două numere.', 'Prin lipsă înseamnă capătul de jos al intervalului.'],
    answer: 'Răspuns: <span class="mono">5,4</span>.',
  },
  pitfalls: [
    { wrong: '√2 = 1,41', right: '√2 ≈ 1,41', why: '1,41 este o aproximare: 1,41² = 1,9881, nu 2. Semnul corect este ≈.' },
    { wrong: 'orice radical este irațional', right: '√16 = 4 este natural', why: 'Radicalii din pătrate perfecte sunt numere naturale.' },
  ],
  exercises: [
    {
      id: 'ir-intre',
      make(rng) {
        let n = rng.int(40, 200);
        while (Number.isInteger(Math.sqrt(n))) n++;
        const lo = Math.floor(Math.sqrt(n));
        return { ...number(`<p>${mm(`√${n}`)} este între două numere naturale consecutive. Care este cel mai mare dintre ele?</p>`, lo + 1, `<p>${lo}² = ${lo * lo} &lt; ${n} &lt; ${(lo + 1) ** 2} = ${lo + 1}², deci √${n} e între ${lo} și ${lo + 1}. Cel mai mare este ${lo + 1}.</p>`, [[lo, 'Acesta este cel mai mic dintre cele două.']]), hints: ['Caută pătratele perfecte din jurul numărului.', `${lo}² = ${lo * lo}.`, `Următorul pătrat este ${(lo + 1) ** 2}.`], help: { words: `Caută pătratele perfecte între care se află ${n}. Radicalul e între rădăcinile lor.`, life: `Un teren pătrat are aria ${n} m². Latura lui e între ${lo} și ${lo + 1} metri.`, steps: [`${lo}² = ${lo * lo} și ${lo + 1}² = ${(lo + 1) ** 2}.`, `${lo * lo} < ${n} < ${(lo + 1) ** 2}.`, `Deci ${lo} < √${n} < ${lo + 1}.`, `Cel mai mare dintre cele două numere este ${lo + 1}.`] } };
      },
    },
    {
      id: 'ir-lipsa',
      make(rng) {
        const n = rng.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 20, 30, 40, 50]);
        const v = lowerRoot(n, 1);
        return { ...number(`<p>Scrie aproximarea prin lipsă, cu o zecimală, a lui ${mm(`√${n}`)}.</p>`, v, `<p>${num(v)}² = ${num(v * v)} &lt; ${n} &lt; ${num((v + 0.1) ** 2)} = ${num(Math.round((v + 0.1) * 10) / 10)}², deci aproximarea prin lipsă este ${num(v)}.</p>`, [[Math.round((v + 0.1) * 10) / 10, 'Aceasta este aproximarea prin adaos.']]), hints: [`Între ce numere naturale este √${n}?`, `Încearcă pătratele zecimilor din acel interval.`, `Alege cea mai mare zecime cu pătratul mai mic decât ${n}.`], help: { words: `Aproximarea prin lipsă e puțin mai mică decât radicalul. O cauți cu o zecimală.`, life: `Măsori o latură cu rigla, în zecimi de metru. Te oprești sub valoarea exactă.`, steps: [`Căutăm cel mai mare număr cu o zecimală al cărui pătrat e sub ${n}.`, `${num(v)}² = ${num(v * v)}, sub ${n}.`, `Următorul număr cu o zecimală are pătratul peste ${n}.`, `Aproximarea prin lipsă este ${num(v)}.`] } };
      },
    },
    {
      id: 'ir-patrat',
      make(rng) {
        const k = rng.int(3, 12);
        const n = rng.int(k * k + 1, (k + 1) * (k + 1) - 1);
        return { ...number(`<p>Câte numere naturale <i>m</i> au proprietatea ${mm(`${k} < √m < ${k + 1}`)}?</p>`, 2 * k, `<p><i>m</i> este între ${k * k} și ${(k + 1) ** 2}, fără capete: ${(k + 1) ** 2} − ${k * k} − 1 = ${2 * k}. De exemplu ${n}.</p>`, [[2 * k + 1, 'Ai numărat și un capăt: m nu poate fi egal cu pătratele de la capete.'], [1, 'Sunt mai multe: orice m dintre cele două pătrate.']]), hints: ['Ridică la pătrat toată inegalitatea.', `${k * k} < m < ${(k + 1) ** 2}.`, 'Numără numerele naturale strict între ele.'], help: { words: `Ridicăm inegalitatea la pătrat. Numărăm numerele naturale dintre pătrate.`, life: `Pe o scară, numeri treptele dintre două etaje. Capetele nu se numără.`, steps: [`${k * k} < m < ${(k + 1) ** 2}.`, `Capetele ${k * k} și ${(k + 1) ** 2} nu se iau.`, `${(k + 1) ** 2} − ${k * k} − 1.`, `În total sunt ${2 * k}.`] } };
      },
    },
  ],
  quiz: [
    { id: 'ir-q-care', make: (rng) => { const p = rng.pick(SQUAREFREE); const k = rng.pick([2, 3, 4, 5, 6, 8, 9]); return choice('<p>Care număr este irațional?</p>', mm(`√${p}`), [[mm(`√${k * k}`), `√${k * k} = ${k}, număr natural.`], [mm(`${k}/7`), 'O fracție de numere întregi este rațională.'], [mm(`0,${k}`), 'Un număr cu zecimale finite se scrie ca fracție.']], `${p} nu este pătrat perfect, deci √${p} este irațional.`); } },
    { id: 'ir-q-multime', make: (rng) => { const k = rng.int(2, 20); return choice(`<p>Care este cea mai mică mulțime, dintre ℕ, ℤ, ℚ, ℝ, care conține numărul ${mm(`−√${k * k}`)}?</p>`, 'ℤ', [['ℕ', 'Numărul este negativ, deci nu e natural.'], ['ℚ', 'Este și rațional, dar există o mulțime mai mică ce îl conține.'], ['ℝ', 'Este și real, dar există o mulțime mai mică ce îl conține.']], `−√${k * k} = −${k}, un număr întreg.`); } },
    { id: 'ir-q-intre', make: (rng) => { const n = rng.pick(nums); return number(`<p>Partea întreagă a lui ${mm(`√${n}`)}, adică cel mai mare număr întreg mai mic sau egal cu el, este:</p>`, Math.floor(Math.sqrt(n)), `<p>${Math.floor(Math.sqrt(n))}² = ${Math.floor(Math.sqrt(n)) ** 2} &lt; ${n} &lt; ${Math.ceil(Math.sqrt(n)) ** 2} = ${Math.ceil(Math.sqrt(n))}², deci partea întreagă este ${Math.floor(Math.sqrt(n))}.</p>`, [[Math.ceil(Math.sqrt(n)), 'Acela este deja mai mare decât radicalul.']]); } },
  ],
  links: {
    needs: [{ chapter: 'numere-reale', lesson: 'radical-din-patrat-perfect', why: ': pătratele perfecte sunt reperele.' }],
    next: [{ chapter: 'numere-reale', lesson: 'compararea-numerelor', why: ': aproximările ajută la ordonare.' }],
  },
};

/** a√b (negativ dacă sign < 0), ca valoare pentru desen și ca pătrat exact pentru comparare. */
export const sq = (a: number, b: number) => a * a * b;

export const comparareLesson: LessonDef = {
  id: 'compararea-numerelor',
  title: 'Compararea și ordonarea numerelor reale',
  short: 'compari pătratele; la negative, invers',
  kind: 'full',
  scope: 'numere reale',
  statement: `<p>Pe ${g('axa-numerelor', 'axa numerelor')}, numărul din dreapta este mai mare.</p>
    <p>Pentru numere pozitive: ${mm('a < b')} exact când ${mm('a² < b²')}. De aceea compari radicalii prin numerele de sub ei. Dacă în fața radicalului e un factor, îl introduci mai întâi sub radical: ${mm('3√2 = √18')}.</p>
    <p>La numere negative ordinea se întoarce: ${mm('−√7 < −√5')}.</p>`,
  formula: `${mm('0 ≤ x < y')} ⇒ ${mm('√x < √y')}`,
  margin: { statement: 'Introduci factorul sub radical și compari un singur număr cu altul.' },
  explore: {
    title: 'Două numere pe axă',
    intro: 'Mută cele două numere de sub radical și vezi care ajunge mai în dreapta.',
    mount(host) {
      let a = 18;
      let b = 20;
      let neg = 0;
      const draw = visual(host, {
        h: 120,
        label: 'două numere pe axa numerelor',
        hint: 'mută numerele',
        controls: [slider('primul', 1, 30, a, (v) => ((a = v), draw())), slider('al doilea', 1, 30, b, (v) => ((b = v), draw())), slider('semn', 0, 1, neg, (v) => ((neg = v), draw()), (v) => (v ? 'negative' : 'pozitive'))],
        render(bd, info) {
          const sgn = neg ? -1 : 1;
          const X = axis(bd, neg ? -6 : 0, neg ? 0 : 6, 70);
          const show = (n: number) => `${neg ? '−' : ''}√${n}`;
          axisPoint(bd, X(sgn * Math.sqrt(a)), 70, show(a), 'lbl val em', 14);
          axisPoint(bd, X(sgn * Math.sqrt(b)), 70, show(b), 'lbl val', 34);
          const rel = a === b ? '=' : sgn * a < sgn * b ? '<' : '>';
          info.innerHTML = `${mm(`${show(a)} ${rel} ${show(b)}`)}. Sub radical: ${a} și ${b}.${neg ? ' La numere negative, e mai mic numărul care are sub radical valoarea mai mare.' : ''}`;
        },
      });
    },
  },
  proof: withMeta(linesProof('Comparăm două numere cu radicali fără aproximații.', [
    [
      { show: '3√2  ?  2√5', text: 'Vrem să aflăm care număr este mai mare.', why: 'Amândouă numerele sunt pozitive, deci le putem compara prin pătrate.' },
      { show: '3√2 = √18,  2√5 = √20', text: 'Introducem factorii sub radical.', why: 'Un singur număr sub fiecare radical se compară direct.' },
      { show: '18 < 20', text: 'Comparăm numerele de sub radical.', why: 'Pătratele numerelor sunt 18 și 20, iar ordinea pătratelor este ordinea numerelor pozitive.' },
      { show: '3√2 < 2√5', text: 'Deci primul număr este mai mic.', why: 'Radicalul păstrează ordinea la numere pozitive.' },
    ],
    [
      { show: '−2√7  ?  −5', text: 'Comparăm două numere negative.', why: 'Comparăm întâi opusele lor, care sunt pozitive.' },
      { show: '2√7 = √28,  5 = √25', text: 'Scriem opusele ca radicali.', why: 'Orice număr pozitiv se scrie ca radicalul pătratului său.' },
      { show: '√28 > √25', text: 'Opusul primului este mai mare.', why: '28 > 25, deci și radicalii sunt în această ordine.' },
      { show: '−2√7 < −5', text: 'La numere negative ordinea se inversează.', why: 'Pe axă, opusele stau în oglindă față de zero.' },
    ],
  ]), {
  hypothesis: `x, y, m, n > 0.`,
  conclusion: `x√m < y√n ⟺ x²m < y²n.`,
  academic: [
    {
      title: 'Compararea radicalilor',
      teorema: `Pentru x, y, m, n > 0: x√m < y√n ⟺ x²m < y²n. Pentru u, v reale: −u < −v ⟺ v < u.`,
      ipoteza: `x, y, m, n > 0.`,
      concluzie: `x√m < y√n ⟺ x²m < y²n.`,
      pasi: [
        `(x√m)² = x²m și (y√n)² = y²n, iar x√m, y√n > 0.`,
        `Lema din lecția „Estimarea radicalului” (x < y ⟺ x² < y² la numere ≥ 0) dă x√m < y√n ⟺ x²m < y²n.`,
        `−u < −v ⟺ v < u (se adună u + v la ambii membri). ∎`,
      ],
    },
  ]
  }),
  example: {
    problem: `<p>Ordonează crescător: ${mm('4, √17, 3√2')}.</p>`,
    steps: [`Scriem totul sub radical: ${calc('4 = √16, 3√2 = √18')}`, `Comparăm numerele de sub radical: ${calc('16 < 17 < 18')}`, `Ordinea numerelor este aceeași: ${calc('4 < √17 < 3√2')}`],
    why: ['Aceeași formă face comparația directă, fără aproximări.', 'Sub radical sunt numere naturale, ușor de ordonat.', 'Toate sunt pozitive, deci ordinea se păstrează.'],
    answer: `Răspuns: ${mm('4 < √17 < 3√2')}.`,
  },
  pitfalls: [
    { wrong: '3√2 < √5, pentru că 2 < 5', right: '3√2 = √18 > √5', why: 'Nu compari doar ce e sub radical: factorul din față contează.' },
    { wrong: '−√3 < −√8', right: '−√8 < −√3', why: 'La negative, cu cât numărul de sub radical e mai mare, cu atât numărul e mai mic.' },
  ],
  exercises: [
    {
      id: 'cmp-mare',
      make(rng) {
        let a = 0;
        let b = 0;
        let x = 0;
        let y = 0;
        do {
          a = rng.int(2, 5);
          b = rng.pick(SQUAREFREE);
          x = rng.int(2, 5);
          y = rng.pick(SQUAREFREE);
        } while (sq(a, b) === sq(x, y));
        const big = Math.max(sq(a, b), sq(x, y));
        return { ...expr(`<p>Care este mai mare dintre ${mm(`${a}√${b}`)} și ${mm(`${x}√${y}`)}? Scrie răspunsul sub forma unui singur radical.</p>`, `√${big}`, `√${big}`, `<p>${mm(`${a}√${b} = √${sq(a, b)}`)}, ${mm(`${x}√${y} = √${sq(x, y)}`)}.</p>`, [[`√${Math.min(sq(a, b), sq(x, y))}`, 'Acesta este cel mai mic.']], 'entire'), hints: ['Introdu factorul sub radical la fiecare.', `${a}√${b} = √${sq(a, b)}.`, `${x}√${y} = √${sq(x, y)}.`], help: { words: `Introdu factorul sub radical la fiecare număr. Apoi compară numerele de sub radical.`, life: `Compari două terenuri pătrate după arie. Cel cu aria mai mare are și latura mai mare.`, steps: [`${a}√${b} = √${sq(a, b)}.`, `${x}√${y} = √${sq(x, y)}.`, `Mai mare este numărul cu valoarea mai mare sub radical.`, `Răspuns: √${big}.`] } };
      },
    },
    {
      id: 'cmp-intregi',
      make(rng) {
        const a = rng.int(2, 6);
        const b = rng.pick(SQUAREFREE);
        const n = sq(a, b);
        const lo = Math.floor(Math.sqrt(n));
        return { ...number(`<p>Care este cel mai mare număr întreg mai mic decât ${mm(`${a}√${b}`)}?</p>`, lo, `<p>${mm(`${a}√${b} = √${n}`)}, iar ${lo}² = ${lo * lo} &lt; ${n} &lt; ${(lo + 1) ** 2}.</p>`, [[a * Math.floor(Math.sqrt(b)), 'Nu rotunji radicalul înainte să înmulțești. Introdu factorul sub radical.'], [lo + 1, 'Acesta este deja mai mare decât numărul.']]), hints: ['Introdu factorul sub radical.', `Obții √${n}.`, 'Caută pătratele perfecte din jur.'], help: { words: `Introdu factorul sub radical. Apoi caută pătratele perfecte din jur.`, life: `Un teren pătrat are aria ${n} m². Latura lui e între două numere întregi consecutive.`, steps: [`${a}√${b} = √${n}.`, `${lo}² = ${lo * lo} și ${lo + 1}² = ${(lo + 1) ** 2}.`, `${lo * lo} < ${n} < ${(lo + 1) ** 2}.`, `Cel mai mare întreg mai mic decât numărul dat este ${lo}.`] } };
      },
    },
    {
      id: 'cmp-negative',
      make(rng) {
        const k = rng.int(3, 9);
        const n = rng.int(k * k + 1, (k + 1) ** 2 - 1);
        const text = `<p>Numărul ${mm(`−√${n}`)} este între doi întregi consecutivi, −${k + 1} și <i>−m</i>. Cât este <i>m</i>?</p>`;
        return { ...number(text, k, `<p>${mm(`−${k + 1} < −√${n} < −${k}`)}, deci −m = −${k}, adică m = ${k}.</p>`, [[k + 1, `Atunci numărul ar fi mai mic decât −√${n}, nu mai mare.`]]), hints: [`Compară întâi √${n} cu pătratele perfecte.`, `${k} < √${n} < ${k + 1}.`, 'Pune minus la toate și întoarce semnele.'], help: { words: `Mai întâi compari √${n} cu pătratele perfecte. Apoi pui minus.`, life: `Pe o axă, −√${n} e la stânga lui zero. Mai spre stânga înseamnă mai mic.`, steps: [`${k} < √${n} < ${k + 1}.`, `Cu minus: −${k + 1} < −√${n} < −${k}.`, `Deci −m = −${k}.`, `m = ${k}.`] } };
      },
    },
  ],
  quiz: [
    { id: 'cmp-q-neg', make: (rng) => { const a = rng.int(2, 20); const b = a + rng.int(1, 15); return choice('<p>Care număr este mai mare?</p>', mm(`−√${a}`), [[mm(`−√${b}`), 'La numere negative, e mai mic numărul care are sub radical valoarea mai mare.'], ['sunt egale', `${a} și ${b} sunt diferite.`]], `−√${a} este mai aproape de zero.`); } },
    { id: 'cmp-q-intreg', make: (rng) => { const k = rng.int(2, 9); return choice(`<p>Ce semn se pune: ${mm(`${k}`)} … ${mm(`√${k * k + 1}`)}</p>`, '&lt;', [['&gt;', `${k} = √${k * k}, iar ${k * k} < ${k * k + 1}.`], ['=', `Doar √${k * k} este egal cu ${k}.`]], `${k} = √${k * k} < √${k * k + 1}.`); } },
    { id: 'cmp-q-suma', make: (rng) => { const k = rng.int(2, 8); return choice(`<p>Care afirmație este adevărată?</p>`, mm(`√${k * k + 1} + 1 > ${k + 1}`), [[mm(`√${k * k + 1} < ${k}`), `√${k * k + 1} este mai mare decât √${k * k} = ${k}.`], [mm(`√${k * k + 1} = ${k + 1}`), `(${k + 1})² = ${(k + 1) ** 2}, nu ${k * k + 1}.`]], `√${k * k + 1} > ${k}, deci adunând 1 treci de ${k + 1}.`); } },
  ],
  links: {
    needs: [{ chapter: 'numere-reale', lesson: 'scoaterea-factorilor', why: ': introducerea factorului sub radical.' }],
    next: [{ chapter: 'numere-reale', lesson: 'modulul', why: ': distanța pe axă.' }],
  },
};
