// Modulul unui număr real; operații cu numere reale.
import type { LessonDef, ProofDef } from '../../../core/types';
import { line, text } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { g } from '../../../core/glossary';
import { explainable } from '../../../core/explain';
import { mm, calc, expr, number, choice, slider, visual, axis, axisPoint, linesProof } from '../kit';
import { SQUAREFREE, root } from '../generators';

const withMeta = (p: ProofDef, extra: Partial<ProofDef>): ProofDef => ({ ...p, ...extra });

export const modulLesson: LessonDef = {
  id: 'modulul',
  title: 'Modulul unui număr real',
  short: '|x| = distanța de la x la 0',
  kind: 'full',
  scope: 'orice număr real',
  statement: `<p>${g('modul', 'Modulul')} unui număr <i>x</i>, scris ${mm('|x|')}, este <b>distanța de la x la 0</b> pe ${g('axa-numerelor', 'axă')}.</p>
    <p>Dacă <i>x</i> ≥ 0, atunci ${mm('|x| = x')}. Dacă <i>x</i> &lt; 0, atunci ${mm('|x| = −x')}, adică opusul lui.</p>
    <p>O distanță nu e niciodată negativă, deci ${mm('|x| ≥ 0')}.</p>`,
  formula: `${mm('|x| = x')} dacă <i>x</i> ≥ 0<br>${mm('|x| = −x')} dacă <i>x</i> &lt; 0`,
  margin: { statement: '|x| = |−x|: un număr și opusul lui sunt la aceeași distanță de zero.', pitfalls: '−x nu înseamnă „număr negativ”.' },
  explore: {
    title: 'Distanța până la zero',
    intro: 'Mută numărul pe axă. Segmentul roșu este modulul lui.',
    mount(host) {
      let x = -4;
      const draw = visual(host, {
        h: 110,
        label: 'un număr pe axă și distanța lui până la zero',
        hint: 'mută x',
        controls: [slider('x', -8, 8, x, (v) => ((x = v), draw()))],
        render(bd, info) {
          const X = axis(bd, -8, 8, 60, { every: 2 });
          if (x !== 0) bd.layer('main').appendChild(line(pt(X(0), 60), pt(X(x), 60), 'em-line'));
          axisPoint(bd, X(x), 60, `x = ${x}`);
          bd.layer('labels').appendChild(text(pt((X(0) + X(x)) / 2, 98), `distanța ${Math.abs(x)}`, 'lbl val small'));
          info.innerHTML = x >= 0 ? `${mm(`|${x}| = ${x}`)}: numărul nu e negativ, modulul este chiar el.` : `${mm(`|−${-x}| = ${-x}`)}: numărul e negativ, modulul este opusul lui.`;
        },
      });
    },
  },
  proof: withMeta(linesProof('Arătăm de ce modulul unei diferențe se scrie cu numărul mare în față.', [
    [
      { show: '|√2 − 3|', text: 'Vrem să scriem fără bare |√2 − 3|.', why: 'Trebuie să știm semnul expresiei dintre bare.' },
      { show: '√2 < √9 = 3', text: 'Comparăm cele două numere, √2 și 3.', why: 'Introducem 3 sub radical: 3 = √9.' },
      { show: '√2 − 3 < 0', text: 'Expresia dintre bare este negativă.', why: 'Din primul număr scădem unul mai mare.' },
      { show: '|√2 − 3| = 3 − √2', text: 'Modulul este opusul expresiei.', why: 'Pentru număr negativ, |x| = −x, iar −(√2 − 3) = 3 − √2.' },
    ],
    [
      { show: '|4 − √7|', text: 'Alt caz, tot cu o diferență.', why: 'Din nou aflăm semnul.' },
      { show: '4 = √16 > √7', text: 'Patru este mai mare.', why: '16 > 7.' },
      { show: '4 − √7 > 0', text: 'Expresia este pozitivă.', why: 'Scădem un număr mai mic.' },
      { show: '|4 − √7| = 4 − √7', text: 'Barele se pot șterge.', why: 'Pentru număr pozitiv, |x| = x.' },
    ],
  ]), {
  hypothesis: `a, b numere reale.`,
  conclusion: `dacă a < b, |a − b| = b − a; dacă a ≥ b, |a − b| = a − b.`,
  academic: [
    {
      title: 'Modulul unei diferențe',
      teorema: `Pentru a, b ∈ ℝ: |a − b| = b − a dacă a < b și |a − b| = a − b dacă a ≥ b.`,
      ipoteza: `a, b ∈ ℝ.`,
      concluzie: `|a − b| = b − a dacă a < b și |a − b| = a − b dacă a ≥ b.`,
      pasi: [
        `|x| este distanța de la x la 0: |x| = x pentru x ≥ 0 și |x| = −x pentru x < 0.`,
        `Dacă a < b: a − b < 0, deci |a − b| = −(a − b) = b − a.`,
        `Dacă a ≥ b: a − b ≥ 0, deci |a − b| = a − b. ∎`,
      ],
    },
  ]
  }),
  example: {
    problem: `<p>Calculează ${mm('|√5 − 3| + |√5 − 1|')}.</p>`,
    steps: [`Semnele: ${calc('√5 < 3, √5 > 1')}`, `Primul modul: ${calc('|√5 − 3| = 3 − √5')}`, `Al doilea: ${calc('|√5 − 1| = √5 − 1')}`, `Adunăm: ${calc('3 − √5 + √5 − 1 = 2')}`],
    why: ['Fără semn nu știm cum să scoatem modulul.', 'Expresia e negativă, deci luăm opusul.', 'Expresia e pozitivă, rămâne cum e.', 'Radicalii opuși se reduc și rămâne un număr natural.'],
    answer: 'Răspuns: <span class="mono">2</span>.',
  },
  pitfalls: [
    { wrong: mm('|√2 − 3| = √2 − 3'), right: mm('|√2 − 3| = 3 − √2'), why: 'Un modul nu poate fi negativ, iar √2 − 3 este negativ.' },
    { wrong: mm('|a + b| = |a| + |b|'), right: mm('|−5 + 3| = 2'), why: 'Egalitatea nu e mereu adevărată: |−5| + |3| = 8, nu 2.' },
  ],
  exercises: [
    {
      id: 'mod-radical',
      make(rng) {
        const b = rng.pick(SQUAREFREE);
        const k = rng.int(Math.ceil(Math.sqrt(b)) + 0, Math.ceil(Math.sqrt(b)) + 4);
        return { ...expr(`<p>Scrie fără modul: ${mm(`|√${b} − ${k}|`)}.</p>`, `|√${b} - ${k}|`, `${k} - √${b}`, `<p>${mm(`√${b} < ${k}`)}, deci modulul este ${mm(`${k} − √${b}`)}.</p>`, [[`√${b} - ${k}`, 'Expresia aceasta este negativă. Modulul este opusul ei.'], [`${k} + √${b}`, `Ai schimbat semnul doar la ${k}. La opusul unei diferențe se schimbă semnul ambilor termeni.`]]), hints: [`Compară √${b} cu ${k}.`, `${k} = √${k * k}.`, 'Expresia dintre bare este negativă, deci îi iei opusul.'], help: { words: `Modulul face numărul pozitiv. Dacă expresia e negativă, îi iei opusul.`, life: `Distanța pe axă nu e niciodată negativă. Contează cât ești de departe de zero.`, steps: [`Compari √${b} cu ${k}: ${k} = √${k * k}.`, `√${b} < ${k}, deci √${b} − ${k} e negativ.`, `Modulul = opusul expresiei.`, `Răspuns: ${k} − √${b}.`] } };
      },
    },
    {
      id: 'mod-ecuatie',
      make(rng) {
        const k = rng.int(2, 15);
        return { ...expr(`<p>Care sunt numerele cu ${mm(`|x| = ${k}`)}? Scrie ambele soluții.</p>`, `${k}`, `±${k}`, `<p>Două numere sunt la distanța ${k} de zero: ${k} și −${k}.</p>`, [[`${k}`, `Și −${k} este la distanța ${k} de zero.`]], 'any'), hints: ['Gândește-te la distanțe pe axă.', 'Poți merge spre dreapta sau spre stânga.', 'Folosește ± sau scrie ambele numere separate prin „;”.'], help: { words: `|x| = ${k} înseamnă că x e la distanța ${k} de zero.`, life: `Stai la ${k} pași de casă. Poți fi în fața ei sau în spatele ei.`, steps: [`Pe axă, mergi ${k} spre dreapta.`, `Sau ${k} spre stânga.`, `Cele două numere sunt opuse.`, `x = ${k} sau x = −${k}.`] } };
      },
    },
    {
      id: 'mod-suma',
      make(rng) {
        const a = rng.int(5, 20);
        const b = rng.int(5, 20);
        const c = rng.int(1, 9);
        const v = a + b - c;
        return { ...number(`<p>Calculează ${mm(`|−${a}| + |${b}| − |−${c}|`)}.</p>`, v, `<p>${a} + ${b} − ${c} = ${v}.</p>`, [[-a + b + c, `Modulul nu e niciodată negativ: |−${a}| = ${a}.`], [a + b + c, 'Ultimul modul se scade.']]), hints: ['Scoate fiecare modul separat.', `|−${a}| = ${a}.`, 'Apoi fă operațiile în ordine.'], help: { words: `Modulul unui număr e distanța lui până la zero. Nu e niciodată negativ.`, life: `Distanțele nu pot fi negative. Le aduni sau le scazi după semnul dintre ele.`, steps: [`|−${a}| = ${a}, |${b}| = ${b}, |−${c}| = ${c}.`, `Expresia devine ${a} + ${b} − ${c}.`, `${a + b} − ${c}.`, `Rezultatul este ${v}.`] } };
      },
    },
  ],
  quiz: [
    { id: 'mod-q-neg', make: (rng) => { const a = rng.int(2, 30); return number(`<p>Cât este ${mm(`|−${a}|`)}?</p>`, a, `<p>Distanța de la −${a} la 0 este ${a}.</p>`, [[-a, 'Ai lăsat semnul minus. Distanța nu poate fi negativă.']]); } },
    { id: 'mod-q-care', make: (rng) => { const b = rng.pick([2, 3, 5, 6, 7]); return choice(`<p>${mm(`|√${b} − 4|`)} este egal cu:</p>`, mm(`4 − √${b}`), [[mm(`√${b} − 4`), 'Acesta este negativ.'], [mm(`4 + √${b}`), 'Ai schimbat semnul doar la 4. La opusul unei diferențe se schimbă semnul ambilor termeni.']], `√${b} < 4, deci modulul este 4 − √${b}.`); } },
    { id: 'mod-q-zero', make: () => choice('<p>Pentru câte numere reale <i>x</i> avem |<i>x</i>| = −3?</p>', 'pentru niciunul', [['pentru unul', 'Un modul nu poate fi negativ.'], ['pentru exact două', 'Asta se întâmplă la |x| = 3, nu la −3.']], 'Modulul este o distanță, deci nu poate fi negativ.') },
  ],
  links: {
    needs: [{ chapter: 'numere-reale', lesson: 'compararea-numerelor', why: ': ca să afli semnul unei diferențe.' }],
    next: [{ chapter: 'numere-reale', lesson: 'ecuatia-x-patrat', why: ': două soluții opuse.' }],
  },
};

export const operatiiLesson: LessonDef = {
  id: 'operatii-numere-reale',
  title: 'Operații cu numere reale',
  short: '3√2 + 2√2 = 5√2, √a·√b = √(ab)',
  kind: 'full',
  scope: 'a ≥ 0, b ≥ 0',
  statement: `<p>Radicalii se adună doar dacă au <b>același număr sub radical</b>: aduni numerele din față. Aceștia sunt ${g('radicali-asemenea', 'radicali asemenea')}.</p>
    <p>La înmulțire și împărțire: ${mm('√a·√b = √(a·b)')}, iar ${mm('√a : √b = √(a : b)')} (cu <i>a</i> ≥ 0 și <i>b</i> &gt; 0).</p>
    <p>${g('putere-negativa', 'Puterea cu exponent negativ')}: ${mm('a^−1 = 1/a')} și ${mm('a^−2 = 1/a²')}, pentru <i>a</i> ≠ 0.</p>`,
  formula: `${mm('m√a + n√a = (m + n)√a')}<br>${mm('√a·√b = √(a·b)')}`,
  margin: { statement: 'Înainte să aduni, scoate factorii: √12 și √27 devin radicali asemenea.', pitfalls: '√a + √b nu este √(a + b).' },
  explore: {
    title: 'Radicali puși cap la cap',
    intro: 'Segmente de lungime √2 așezate unul după altul: numărul lor este numărul din fața radicalului.',
    mount(host) {
      let m = 3;
      let n = 2;
      const draw = visual(host, {
        h: 110,
        label: 'segmente de lungime radical din 2 puse cap la cap',
        hint: 'schimbă câte segmente sunt',
        controls: [slider('albastre', 1, 5, m, (v) => ((m = v), draw())), slider('roșii', 1, 5, n, (v) => ((n = v), draw()))],
        render(bd, info) {
          const u = 34;
          for (let i = 0; i < m + n; i++) {
            const a = pt(20 + i * u + 1, 55);
            const b = pt(20 + (i + 1) * u - 1, 55);
            bd.layer('main').append(line(a, b, i < m ? 'ink-line' : 'em-line'), line(pt(a.x, 47), pt(a.x, 63), 'aux'));
            bd.layer('labels').appendChild(text(pt((a.x + b.x) / 2, 40), '√2', 'lbl val small'));
            const hit = line(a, b, 'hitline');
            bd.layer('labels').appendChild(hit);
            explainable(hit, 'o bucată de lungime radical din 2', () => ({
              title: 'o bucată de lungime √2',
              live: `în total ${m + n} bucăți`,
              short: 'Toate bucățile au aceeași lungime, de aceea le poți număra: sunt radicali asemenea.',
            }));
          }
          info.innerHTML = `${mm(`${m}√2 + ${n}√2 = ${m + n}√2`)}. Se numără bucățile de aceeași lungime.`;
        },
      });
    },
  },
  proof: withMeta(linesProof('Aducem radicalii la aceeași formă, apoi adunăm.', [
    [
      { show: '√12 + √27', text: 'Vrem să calculăm √12 + √27. Numerele de sub radical sunt diferite.', why: 'Nu putem aduna direct radicali care nu sunt asemenea.' },
      { show: '2√3 + 3√3', text: 'Scoatem factorii de sub radical.', why: '12 = 4 · 3 și 27 = 9 · 3, iar acum avem radicali asemenea.' },
      { show: '(2 + 3)·√3', text: 'Scoatem factorul comun √3.', why: 'Distributivitatea: m·x + n·x = (m + n)·x.' },
      { show: '5√3', text: 'Adunăm numerele din față.', why: 'Sub radical nu se schimbă nimic.' },
    ],
    [
      { show: '√50 − √8', text: 'O scădere de radicali diferiți.', why: 'Mai întâi îi facem asemenea.' },
      { show: '5√2 − 2√2', text: 'Scoatem factorii.', why: '50 = 25 · 2 și 8 = 4 · 2.' },
      { show: '(5 − 2)·√2', text: 'Factor comun √2.', why: 'Distributivitatea merge și la scădere.' },
      { show: '3√2', text: 'Rezultatul.', why: 'Se scad doar numerele din față.' },
    ],
  ]), {
  hypothesis: `m, n, b naturale (b > 0).`,
  conclusion: `√(m²b) + √(n²b) = (m + n)√b.`,
  academic: [
    {
      title: 'Adunarea radicalilor asemenea',
      teorema: `Pentru m, n, b naturale, b > 0: √(m²b) + √(n²b) = (m + n)√b.`,
      ipoteza: `m, n, b naturale, b > 0.`,
      concluzie: `√(m²b) + √(n²b) = (m + n)√b.`,
      pasi: [
        `Din lecția „Scoaterea factorilor de sub radical”: √(m²b) = m√b și √(n²b) = n√b.`,
        `Distributivitatea: m√b + n√b = (m + n)√b. ∎`,
      ],
    },
  ]
  }),
  example: {
    problem: `<p>Calculează ${mm('√6·√24 − 2^−2·√64')}.</p>`,
    steps: [`Produsul: ${calc('√6·√24 = √144 = 12')}`, `Puterea: ${calc('2^−2 = 1/4')}`, `Radicalul: ${calc('√64 = 8')}`, `Rezultatul: ${calc('12 − 1/4·8 = 12 − 2 = 10')}`],
    why: ['Radicalii se înmulțesc punând numerele sub același radical.', 'Exponentul negativ înseamnă inversul puterii pozitive.', '8 · 8 = 64.', 'Înmulțirea se face înaintea scăderii.'],
    answer: 'Răspuns: <span class="mono">10</span>.',
  },
  pitfalls: [
    { wrong: mm('√2 + √3 = √5'), right: '√2 + √3 rămâne așa', why: '√2 + √3 ≈ 3,15, iar √5 ≈ 2,24. Nu sunt asemenea.' },
    { wrong: mm('2^−2 = −4'), right: mm('2^−2 = 1/4'), why: 'Exponentul negativ nu face numărul negativ: îl pune la numitor.' },
  ],
  exercises: [
    {
      id: 'op-suma',
      make(rng) {
        const b = rng.pick([2, 3, 5, 7]);
        const a = rng.int(2, 5);
        const c = rng.int(2, 5);
        const d = rng.int(1, a + c - 1);
        return { ...expr(`<p>Calculează ${mm(`√${a * a * b} + √${c * c * b} − ${root(d, b)}`)}.</p>`, `√${a * a * b} + √${c * c * b} - ${root(d, b)}`, root(a + c - d, b), `<p>${mm(`${root(a, b)} + ${root(c, b)} − ${root(d, b)} = ${root(a + c - d, b)}`)}</p>`, [[root(a + c + d, b), 'Ultimul termen se scade.']]), hints: ['Scoate factorii de sub fiecare radical.', `Toți devin radicali de forma …√${b}.`, `Calculează ${a} + ${c} − ${d}.`], help: { words: `Scoți factorii de sub fiecare radical. Radicalii asemenea se adună ca termenii.`, life: `Toți termenii devin bucăți de √${b}, ca merele cu merele. Aduni și scazi doar numerele din față.`, steps: [`√${a * a * b} = ${a}√${b} și √${c * c * b} = ${c}√${b}.`, `Toți au √${b}.`, `Calculezi ${a} + ${c} − ${d}.`, `Răspuns: ${root(a + c - d, b)}.`] } };
      },
    },
    {
      id: 'op-produs',
      make(rng) {
        const b = rng.pick([2, 3, 5, 6, 7]);
        const x = rng.int(1, 4);
        const y = rng.int(2, 5);
        const m = rng.int(2, 5);
        const v = m * x * y * b;
        return { ...expr(`<p>Calculează ${mm(`${m}√${x * x * b}·√${y * y * b}`)}.</p>`, `${m}√${x * x * b}·√${y * y * b}`, `${v}`, `<p>${mm(`${m}·√(${x * x * b}·${y * y * b}) = ${m}·${x * y * b} = ${v}`)}</p>`, [[`${m * x * y}√${b}`, `√${b}·√${b} = ${b}, un număr natural: radicalul dispare.`]]), hints: ['Pune cele două numere sub același radical.', 'Sau scoate factorii și folosește √b · √b = b.', `Rezultatul este un număr natural multiplu de ${m}.`], help: { words: `Pui cele două numere sub același radical. Apoi scoți factorii.`, life: `Aria unui dreptunghi cu laturile √${x * x * b} și √${y * y * b} iese un număr întreg.`, steps: [`√${x * x * b} · √${y * y * b} = √(${x * x * b} · ${y * y * b}).`, `√${y * y * b} = ${y}√${b}, iar √${b} · √${b} = ${b}, deci radicalul dispare.`, `${m} · ${x * y * b}.`, `Rezultatul este ${v}.`] } };
      },
    },
    {
      id: 'op-putere',
      make(rng) {
        const a = rng.int(2, 5);
        const e = rng.int(1, a > 3 ? 2 : 3);
        const d = a ** e;
        return { ...expr(`<p>Scrie ca fracție ${mm(`${a}^−${e}`)}.</p>`, `${a}^-${e}`, `1/${d}`, `<p>${mm(`${a}^−${e} = 1/${d}`)}</p>`, [[`-${d}`, 'Exponentul negativ nu schimbă semnul numărului.'], [`${d}`, 'La exponent negativ iei inversul.']]), hints: [`Calculează întâi ${a} la puterea ${e}.`, 'Exponentul negativ înseamnă inversul.', `Răspunsul este 1 supra ${a}${e === 1 ? '' : ` la puterea ${e}`}.`], help: { words: `Exponentul negativ înseamnă inversul numărului. Nu schimbă semnul.`, life: `O pizza tăiată în felii egale, ${d} la număr. O felie e 1/${d} din ea.`, steps: [`${a}^${e} = ${a ** e}.`, `Exponent negativ: iei inversul.`, `${a}^−${e} = 1/${a}^${e}.`, `Răspuns: 1/${d}.`] } };
      },
    },
  ],
  quiz: [
    { id: 'op-q-asem', make: (rng) => { const k = rng.int(2, 6); return expr(`<p>Calculează ${mm(`${k}√5 − √5`)}.</p>`, `${k}√5 - √5`, root(k - 1, 5), `<p>${k} bucăți de √5 minus una: rămân ${root(k - 1, 5)}.</p>`, [[`${k}`, 'Radicalul nu dispare: scazi o bucată de √5.']]); } },
    { id: 'op-q-impartire', make: (rng) => { const k = rng.int(2, 9); const b = rng.pick([2, 3, 5]); return number(`<p>Cât este ${mm(`√${k * k * b} : √${b}`)}?</p>`, k, `<p>√(${k * k * b} : ${b}) = √${k * k} = ${k}.</p>`, [[k * k, 'Ai aflat doar numărul de sub radical. Extrage și radicalul.']]); } },
    { id: 'op-q-regula', make: () => choice('<p>Care egalitate este adevărată?</p>', mm('√2·√8 = 4'), [[mm('√2 + √8 = √10'), 'Radicalii nu se adună sub același radical.'], [mm('√8 − √2 = √6'), 'Corect este 2√2 − √2 = √2.']], '√2 · √8 = √16 = 4.') },
  ],
  links: {
    needs: [{ chapter: 'numere-reale', lesson: 'scoaterea-factorilor', why: ': ca radicalii să devină asemenea.' }],
    next: [{ chapter: 'numere-reale', lesson: 'rationalizarea', why: ': împărțirea la un radical.' }],
  },
};
