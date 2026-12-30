// Raționalizarea numitorului; media ponderată și media geometrică; ecuația x² = a.
import type { LessonDef, LifeScene, ProofDef } from '../../../core/types';
import { line, polygon, text, s, rightAnglePath } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { g } from '../../../core/glossary';
import { splitSquare } from '../../../math/exact';
import * as X from '../../../math/exact';
import { explainable } from '../../../core/explain';
import { mm, num, calc, expr, number, choice, slider, visual, axis, axisPoint, linesProof } from '../kit';
import { SQUAREFREE } from '../generators';

/** Media ponderată: suma produselor valoare · pondere, împărțită la suma ponderilor. */
const withMeta = (p: ProofDef, extra: Partial<ProofDef>): ProofDef => ({ ...p, ...extra });

export const weightedMean = (values: number[], weights: number[]): number => values.reduce((t, v, i) => t + v * weights[i], 0) / weights.reduce((a, b) => a + b, 0);
/** a / (c·√b) cu numitor rațional, scris simplu. */
export const rationalized = (a: number, c: number, b: number): string => X.show(X.div(X.rational(a), X.surd(c, b)));

export const rationalizareLesson: LessonDef = {
  id: 'rationalizarea',
  title: 'Raționalizarea numitorului',
  short: 'a / (c√b) = a√b / (c·b)',
  kind: 'full',
  scope: 'b > 0, c ≠ 0',
  statement: `<p>${g('rationalizare', 'A raționaliza numitorul')} înseamnă să rescrii o fracție astfel încât la numitor să nu mai fie radical.</p>
    <p>Înmulțești și numărătorul, și numitorul cu același radical: ${mm('a/√b = a√b/b')}, pentru <i>b</i> &gt; 0.</p>
    <p>Fracția își păstrează valoarea, pentru că ai înmulțit-o cu ${mm('√b/√b = 1')}.</p>`,
  formula: mm('a/(c√b) = a√b/(c·b)'),
  margin: { statement: 'La final verifică dacă fracția se mai simplifică.', pitfalls: 'Se înmulțesc amândoi, nu doar numitorul.' },
  explore: {
    title: 'Aceeași valoare, altă scriere',
    intro: 'Mută numerele și compară cele două scrieri: valoarea lor este aceeași.',
    mount(host) {
      let a = 6;
      let b = 3;
      const draw = visual(host, {
        h: 110,
        label: 'cele două scrieri cad în același punct de pe axă',
        hint: 'mută a și b',
        controls: [slider('a', 1, 12, a, (v) => ((a = v), draw())), slider('b', 2, 15, b, (v) => ((b = v), draw()))],
        render(bd, info) {
          const v = a / Math.sqrt(b);
          const X2 = axis(bd, 0, 9, 70);
          axisPoint(bd, X2(Math.min(v, 9)), 70, `≈ ${num(v)}`);
          info.innerHTML = `${mm(`${a}/√${b} = ${a}√${b}/${b}`)}, adică în forma cea mai simplă ${mm(rationalized(a, 1, b))}.`;
        },
      });
    },
  },
  proof: withMeta(linesProof('Înmulțim fracția cu 1, scris într-un fel convenabil.', [
    [
      { show: '6/√3', text: 'Pornim de la fracția 6/√3. La numitor avem un radical.', why: 'Vrem un numitor număr natural.' },
      { show: '(6·√3)/(√3·√3)', text: 'Amplificăm fracția cu √3.', why: 'Înmulțind numărătorul și numitorul cu același număr nenul, valoarea nu se schimbă.' },
      { show: '6√3/3', text: 'La numitor: √3 · √3 = 3.', why: 'Din definiția radicalului, (√3)² = 3.' },
      { show: '2√3', text: 'Simplificăm cu 3.', why: '6 : 3 = 2, iar radicalul rămâne la numărător.' },
    ],
    [
      { show: '5/(2√5)', text: 'Numitorul are și factorul 2, pe lângă √5.', why: 'Radicalul de la numitor este tot ce trebuie scos.' },
      { show: '(5·√5)/(2·√5·√5)', text: 'Amplificăm cu √5.', why: 'Doar radicalul trebuie eliminat; 2 poate rămâne.' },
      { show: '5√5/10', text: 'Numitorul devine 2 · 5.', why: '√5 · √5 = 5.' },
      { show: '√5/2', text: 'Simplificăm cu 5.', why: '5 și 10 au divizorul comun 5.' },
    ],
  ]), {
  hypothesis: `a real, b > 0.`,
  conclusion: `a/√b = a√b/b.`,
  academic: [
    {
      title: 'Raționalizarea numitorului',
      teorema: `Pentru a ∈ ℝ, b > 0: a/√b = (a√b)/b.`,
      ipoteza: `a ∈ ℝ, b > 0.`,
      concluzie: `a/√b = (a√b)/b.`,
      pasi: [
        `√b > 0, deci amplificarea cu √b e permisă: a/√b = (a · √b)/(√b · √b).`,
        `√b · √b = (√b)² = b. Rezultă a/√b = (a√b)/b. ∎`,
      ],
    },
  ]
  }),
  example: {
    problem: `<p>Raționalizează numitorul: ${mm('10/(3√2)')}.</p>`,
    steps: [`Amplificăm cu ${mm('√2')}: ${calc('10√2/(3·2)')}`, `Calculăm numitorul: ${calc('10√2/6')}`, `Simplificăm cu 2: ${calc('5√2/3')}`],
    why: ['Radicalul de la numitor dispare când îl înmulțești cu el însuși.', '3 · √2 · √2 = 3 · 2 = 6.', 'Forma finală are fracția ireductibilă.'],
    answer: `Răspuns: ${mm('5√2/3')}.`,
  },
  pitfalls: [
    { wrong: mm('6/√3 = 6/3'), right: mm('6/√3 = 6√3/3'), why: 'Dacă înmulțești doar numitorul, schimbi valoarea fracției.' },
    { wrong: mm('6√3/3 = 6√1'), right: mm('6√3/3 = 2√3'), why: 'Simplifici numerele din afara radicalului, nu pe cel de sub el.' },
  ],
  exercises: [1, 2, 3].map((kind) => ({
    id: `rat-ex${kind}`,
    make(rng) {
      const b = rng.pick(SQUAREFREE);
      const c = kind === 1 ? 1 : rng.int(2, 4);
      const a = kind === 3 ? b * rng.int(1, 4) : rng.int(2, 12);
      const ans = rationalized(a, c, b);
      const src = `${a}/(${c === 1 ? '' : c}√${b})`;
      return {
        ...expr(`<p>Raționalizează numitorul și scrie cât mai simplu: ${mm(src)}.</p>`, src, ans, `<p>${mm(`${src} = ${a}√${b}/${c * b} = ${ans}`)}</p>`, [[`${a}/${c * b}`, `Ai pierdut radicalul: amplifici și numărătorul cu √${b}.`], [`${a}√${b}/${c}`, `√${b} · √${b} = ${b} trebuie să apară la numitor.`]]),
        hints: [`Amplifică fracția cu √${b}.`, `La numitor obții ${c === 1 ? '' : `${c} · `}${b}.`, 'Simplifică numerele din afara radicalului.'],
        help: { words: `Numitorul nu trebuie să aibă radical. Amplifici fracția cu √${b}.`, life: `Ca la fracții: înmulțești sus și jos cu același număr. Valoarea nu se schimbă.`, steps: [`Amplifici cu √${b}: ${src} = ${a}√${b} / ${c === 1 ? b : `(${c} · ${b})`}.`, `√${b} · √${b} = ${b}, deci radicalul dispare jos.`, `Simplifici numerele din afara radicalului.`, `Răspuns: ${ans}.`] },
      };
    },
  })),
  quiz: [
    { id: 'rat-q1', make: (rng) => { const b = rng.pick([2, 3, 5, 7]); return expr(`<p>Raționalizează: ${mm(`1/√${b}`)}.</p>`, `1/√${b}`, `√${b}/${b}`, `<p>Amplifici cu √${b} și obții √${b}/${b}.</p>`, [[`1/${b}`, 'Numărătorul se înmulțește și el.']]); } },
    { id: 'rat-q2', make: (rng) => { const b = rng.pick([2, 3, 5, 7]); return expr(`<p>Raționalizează: ${mm(`${b}/√${b}`)}.</p>`, `${b}/√${b}`, `√${b}`, `<p>${mm(`${b}√${b}/${b} = √${b}`)}</p>`, [['1', 'Radicalul de la numitor nu se simplifică direct cu numărul de la numărător.']]); } },
    { id: 'rat-q3', make: (rng) => { const b = rng.pick([2, 5, 6, 7, 10, 11]); return choice(`<p>Cu ce amplifici fracția ${mm(`4/(3√${b})`)}?</p>`, mm(`√${b}`), [[mm('3'), 'Factorul 3 nu e radical și poate rămâne.'], [mm(`${b}`), `Înmulțit cu ${b}, radicalul rămâne la numitor.`]], `√${b} · √${b} = ${b}, număr natural.`); } },
  ],
  links: {
    needs: [{ chapter: 'numere-reale', lesson: 'operatii-numere-reale', why: ': √b · √b = b.' }],
    next: [{ chapter: 'numere-reale', lesson: 'mediile', why: ': radicalii apar la media geometrică.' }],
  },
};

const noteScene: LifeScene = {
  title: 'Media la un test care contează dublu',
  intro: 'Într-un model simplificat, un profesor face media a două note. Testul mare contează de două ori mai mult decât cel mic. Mută notele și vezi cum se schimbă media. Regulile reale de la școala ta pot fi altele.',
  mount(host) {
    let small = 10;
    let big = 7;
    const draw = visual(host, {
      h: 110,
      label: 'cele două note și media lor ponderată pe axă',
      hint: 'mută notele',
      controls: [slider('test mic', 4, 10, small, (v) => ((small = v), draw())), slider('test mare', 4, 10, big, (v) => ((big = v), draw()))],
      render(bd, info) {
        const m = weightedMean([small, big], [1, 2]);
        const X2 = axis(bd, 4, 10, 70);
        axisPoint(bd, X2(small), 70, 'mic', 'lbl val', 34);
        axisPoint(bd, X2(big), 70, 'mare', 'lbl val', 14);
        bd.layer('main').appendChild(line(pt(X2(m), 56), pt(X2(m), 86), 'em-line'));
        // „=” doar când împărțirea iese exact
        const sign = (small + 2 * big) % 3 === 0 ? '=' : '≈';
        info.innerHTML = `Media: ${mm(`(${small}·1 + ${big}·2) : 3`)} ${sign} <b>${num(m)}</b>. Verificare: media e între cele două note și mai aproape de nota de la testul mare.`;
      },
    });
  },
};

export const mediiLesson: LessonDef = {
  id: 'mediile',
  title: 'Media ponderată și media geometrică',
  short: 'ponderi; √(a·b)',
  kind: 'full',
  scope: 'a, b pozitive la media geometrică',
  statement: `<p>La ${g('medie-ponderata', 'media aritmetică ponderată')} fiecare număr are o <b>pondere</b>: cât de mult contează. Înmulțești fiecare număr cu ponderea lui, aduni și împarți la suma ponderilor.</p>
    <p>${g('medie-geometrica', 'Media geometrică')} a două numere pozitive <i>a</i> și <i>b</i> este ${mm('√(a·b)')}.</p>`,
  formula: `m<sub>p</sub> = ${mm('(x·p + y·q) : (p + q)')}<br>m<sub>g</sub> = ${mm('√(a·b)')}`,
  margin: { statement: 'Cu ponderi egale, media ponderată este media obișnuită.', explore: 'Media geometrică nu depășește niciodată raza semicercului.' },
  explore: {
    title: 'Media geometrică, ca înălțime',
    intro: 'Pe un semicerc cu diametrul <i>a</i> + <i>b</i>, perpendiculara ridicată între cele două bucăți are lungimea ' + mm('√(a·b)') + '. Mută a și b.',
    mount(host) {
      let a = 2;
      let b = 8;
      const draw = visual(host, {
        h: 210,
        label: 'semicerc cu diametrul a plus b și înălțimea care este media geometrică',
        hint: 'mută a și b',
        controls: [slider('a', 1, 9, a, (v) => ((a = v), draw())), slider('b', 1, 9, b, (v) => ((b = v), draw()))],
        render(bd, info) {
          const u = 340 / (a + b);
          const k = Math.min(u, 2 * 160 / (a + b));
          const x0 = 200 - ((a + b) * k) / 2;
          const y = 180;
          const R = ((a + b) * k) / 2;
          const H = pt(x0 + a * k, y);
          const T = pt(H.x, y - Math.sqrt(a * b) * k);
          const A = pt(x0, y);
          const B = pt(x0 + (a + b) * k, y);
          bd.layer('main').append(s('path', { d: `M ${A.x} ${y} A ${R} ${R} 0 0 1 ${B.x} ${y} Z`, class: 'trap' }), polygon([A, B, T], 'ink-line no-fill'), line(H, T, 'em-line'));
          const hit = line(H, T, 'hitline');
          bd.layer('labels').appendChild(hit);
          explainable(hit, 'înălțimea h', () => ({
            title: 'înălțimea h',
            live: `h² = ${a} · ${b} = ${a * b}`,
            short: 'Perpendiculara pe diametru, până la semicerc. Lungimea ei este media geometrică a celor două bucăți.',
          }));
          bd.layer('marks').appendChild(s('path', { d: rightAnglePath(H, T, B, 8), class: 'mark' }));
          bd.layer('labels').append(text(pt((A.x + H.x) / 2, y + 20), `a = ${a}`, 'lbl val small'), text(pt((H.x + B.x) / 2, y + 20), `b = ${b}`, 'lbl val small'), text(pt(T.x, T.y - 8), 'h', 'lbl val em'));
          const { k: w, r } = splitSquare(a * b);
          const exact = r === 1 ? `${w}` : `${w === 1 ? '' : w}√${r}`;
          info.innerHTML = `${mm(`h = √(${a}·${b}) = ${exact}`)}. Media aritmetică este ${num((a + b) / 2)}, cât raza.`;
        },
      });
    },
  },
  lifeScene: noteScene,
  proof: {
  hypothesis: `triunghi dreptunghic înscris în semicercul cu diametrul a + b; înălțimea h cade pe diametru și îl împarte în segmentele a și b. c și d sunt catetele triunghiului.`,
    conclusion: `h = √(ab).`,
    academic: [
      {
        title: 'Media geometrică',
        teorema: `Într-un triunghi dreptunghic, înălțimea dusă din vârful unghiului drept este media geometrică a proiecțiilor catetelor pe ipotenuză.`,
        ipoteza: `ΔABC, ∢A = 90°, AH ⊥ BC, H ∈ (BC), BH = a, HC = b, AH = h; AB = c, AC = d.`,
        concluzie: `h = √(ab).`,
        pasi: [
          `ΔABC dreptunghic în A: (a + b)² = c² + d² (Pitagora).`,
          `ΔAHB și ΔAHC sunt dreptunghice în H: c² = h² + a², d² = h² + b².`,
          `Adunând: c² + d² = 2h² + a² + b². Cu pasul 1: a² + 2ab + b² = 2h² + a² + b², deci h² = ab.`,
          `h > 0, deci h = √(ab). ∎`,
        ],
      },
    ],
    ...linesProof('În triunghiul din semicerc (unghiul din vârf este drept) aplicăm Pitagora de trei ori.', [
      [
        { show: '(a + b)² = c² + d²', text: 'Triunghiul mare este dreptunghic, cu ipotenuza a + b. Catetele lui, cele care pleacă din vârful de sus, le notăm c și d.', why: 'Unghiul înscris într-un semicerc este drept.' },
        { show: 'c² = h² + a²,  d² = h² + b²', text: 'Cele două triunghiuri mici sunt și ele dreptunghice.', why: 'h este perpendiculară pe diametru, deci Pitagora se aplică în fiecare.' },
        { show: '(a + b)² = 2h² + a² + b²', text: 'Adunăm ultimele două relații.', why: 'Înlocuim c² și d² în prima egalitate.' },
        { show: '2ab = 2h²', text: 'Desfacem pătratul din stânga și reducem.', why: '(a + b) · (a + b) = a² + 2ab + b², prin distributivitate.' },
        { show: 'h = √(a·b)', text: 'Înălțimea este media geometrică a lui a și b.', why: 'h este pozitiv, deci h² = ab dă h = √(ab).' },
      ],
    ]),
  },
  example: {
    problem: `<p>a) Notele 8, 6 și 9 au ponderile 1, 2 și 1. Află media ponderată.<br>b) Află media geometrică a numerelor 4 și 9.</p>`,
    steps: [`Produsele: ${calc('8·1 + 6·2 + 9·1 = 29')}`, `Suma ponderilor: ${calc('1 + 2 + 1 = 4')}`, `Media: ${calc('29 : 4 = 7,25')}`, `Geometrică: ${calc('√(4·9) = √36 = 6')}`],
    why: ['Fiecare notă contează de atâtea ori cât arată ponderea ei.', 'Împarți la numărul total de „voturi”, nu la numărul de note.', 'Rezultatul stă între cea mai mică și cea mai mare notă.', 'Definiția mediei geometrice a două numere pozitive.'],
    answer: 'Răspuns: <span class="mono">7,25 și 6</span>.',
  },
  pitfalls: [
    { wrong: '(8 + 6·2 + 9) : 3', right: '(8 + 6·2 + 9) : 4', why: 'Se împarte la suma ponderilor, 1 + 2 + 1.' },
    { wrong: mm('m = (4·9) : 2'), right: mm('m = √(4·9) = 6'), why: 'La media geometrică se extrage radicalul din produs.' },
  ],
  exercises: [
    {
      id: 'med-pond',
      make(rng) {
        for (;;) {
          const v = [rng.int(4, 10), rng.int(4, 10), rng.int(4, 10)];
          const p = [rng.int(1, 3), rng.int(1, 3), rng.int(1, 3)];
          const tot = p[0] + p[1] + p[2];
          if (![4, 5].includes(tot)) continue;
          const m = weightedMean(v, p);
          const plain = Math.round(((v[0] + v[1] + v[2]) / 3) * 100) / 100;
          return { ...number(`<p>Numerele ${v.join(', ')} au ponderile ${p.join(', ')}. Cât este media ponderată?</p>`, m, `<p>(${v.map((x, i) => `${x}·${p[i]}`).join(' + ')}) : ${tot} = ${num(m)}.</p>`, [[plain, 'Ai ignorat ponderile.'], [Math.round(((v[0] * p[0] + v[1] * p[1] + v[2] * p[2]) / 3) * 100) / 100, 'Împarte la suma ponderilor, nu la 3.']]), hints: ['Înmulțește fiecare număr cu ponderea lui.', 'Adună produsele.', `Împarte la ${tot}.`], help: { words: `Media ponderată: înmulțești fiecare număr cu ponderea lui. Apoi împarți la suma ponderilor.`, life: `La școală, un test valorează mai mult decât o temă. Notele nu cântăresc la fel.`, steps: [`Produsele: ${v.map((x, i) => `${x}·${p[i]}`).join(' + ')}.`, `Le aduni.`, `Împarți la suma ponderilor, ${tot}.`, `Media ponderată este ${num(m)}.`] } };
        }
      },
    },
    {
      id: 'med-geom',
      make(rng) {
        let a = 0;
        let b = 0;
        do {
          a = rng.int(2, 18);
          b = rng.int(2, 32);
        } while (a === b);
        const ans = X.show(X.sqrt(X.rational(a * b)));
        return { ...expr(`<p>Află media geometrică a numerelor ${a} și ${b}.</p>`, `√(${a}·${b})`, ans, `<p>${mm(`√(${a}·${b}) = √${a * b}${ans === `√${a * b}` ? '' : ` = ${ans}`}`)}</p>`, [[`${a * b}`, 'Ai aflat produsul. Extrage și radicalul.']]), hints: ['Înmulțește numerele.', `Produsul este ${a * b}.`, 'Scoate factorii de sub radical.'], help: { words: `Media geometrică a lui a și b e √(a · b). Înmulțești numerele, apoi iei radicalul.`, life: `Un pătrat cu aceeași arie ca un dreptunghi a × b. Latura lui e media geometrică.`, steps: [`Înmulțești: ${a} · ${b} = ${a * b}.`, `Iei radicalul: √${a * b}.`, `Scoți factorii pătrați de sub radical.`, `Răspuns: ${ans}.`] } };
      },
    },
    {
      id: 'med-lipsa',
      make(rng) {
        const x = rng.int(2, 6);
        const k = rng.int(2, 5);
        const a = x;
        const b = x * k * k;
        const mg = x * k;
        return { ...number(`<p>Media geometrică a numerelor ${a} și <i>y</i> este ${mg}. Cât este <i>y</i>?</p>`, b, `<p>${mg}² = ${a} · y, deci y = ${mg * mg} : ${a} = ${b}.</p>`, [[2 * mg - a, 'Aceasta ar fi pentru media aritmetică.'], [mg * mg, 'Ai ridicat media la pătrat. Împarte și la numărul cunoscut.']]), hints: ['Ridică la pătrat media geometrică.', `${a} · y = ${mg * mg}.`, `Împarte la ${a}.`], help: { words: `Media geometrică la pătrat e produsul numerelor. Din el afli y.`, life: `Un pătrat cu latura ${mg} are aria ${mg * mg}. Ea e produsul laturilor dreptunghiului.`, steps: [`${mg}² = ${a} · y.`, `${mg * mg} = ${a} · y.`, `y = ${mg * mg} : ${a}.`, `y = ${b}.`] } };
      },
    },
  ],
  quiz: [
    { id: 'med-q-geom', make: (rng) => { const k = rng.int(2, 6); const a = rng.int(1, 4); return number(`<p>Media geometrică a numerelor ${a} și ${a * k * k} este:</p>`, a * k, `<p>√(${a} · ${a * k * k}) = ${a * k}.</p>`, [[(a + a * k * k) / 2, 'Aceasta este media aritmetică.']]); } },
    { id: 'med-q-pond', make: (rng) => { const a = rng.int(5, 9); const b = a + 1; return number(`<p>Media ponderată a numerelor ${a} (pondere 1) și ${b} (pondere 3) este:</p>`, weightedMean([a, b], [1, 3]), `<p>(${a} + ${b} · 3) : 4 = ${a + 3 * b} : 4 = ${num(weightedMean([a, b], [1, 3]))}.</p>`, [[(a + b) / 2, 'Ai ignorat ponderile.']]); } },
    { id: 'med-q-ordine', make: () => choice('<p>Pentru două numere pozitive diferite, care medie este mai mare?</p>', 'media aritmetică', [['media geometrică', 'Media geometrică nu depășește media aritmetică: pentru 2 și 8, prima e 4, iar a doua e 5.'], ['sunt egale', 'Sunt egale doar când numerele sunt egale.']], 'Media geometrică ≤ media aritmetică, iar egalitatea are loc doar când numerele sunt egale.') },
  ],
  links: {
    needs: [{ chapter: 'numere-reale', lesson: 'scoaterea-factorilor', why: ': radicalul produsului.' }, { chapter: 'cerc', lesson: 'unghiul-inscris', why: ': unghiul înscris în semicerc este drept.' }],
    next: [{ chapter: 'numere-reale', lesson: 'ecuatia-x-patrat', why: ': h² = ab este o ecuație de forma x² = a.' }],
  },
};

export const ecuatiaLesson: LessonDef = {
  id: 'ecuatia-x-patrat',
  title: 'Ecuația x² = a',
  short: 'a > 0: x = ±√a',
  kind: 'full',
  scope: 'a număr real',
  statement: `<p>${g('ecuatie', 'Ecuația')} ${mm('x² = a')} cere toate numerele care ridicate la pătrat dau <i>a</i>.</p>
    <p>Dacă <i>a</i> &gt; 0, are <b>două soluții</b>: ${mm('√a')} și ${mm('−√a')}. Dacă <i>a</i> = 0, singura soluție este 0. Dacă <i>a</i> &lt; 0, <b>nu are soluții</b> reale.</p>`,
  formula: `${mm('x² = a')}, <i>a</i> &gt; 0 ⇒ ${mm('x = ±√a')}`,
  margin: { statement: 'Scrii mulțimea soluțiilor: S = {−√a, √a}.', pitfalls: 'Nu uita soluția negativă.' },
  explore: {
    title: 'Care numere au pătratul a?',
    intro: 'Alege pentru <i>a</i> întâi o valoare pozitivă, apoi una negativă, și urmărește soluțiile.',
    mount(host) {
      let a = 9;
      const draw = visual(host, {
        h: 120,
        label: 'soluțiile ecuației pe axa numerelor',
        hint: 'mută a',
        controls: [slider('a', -9, 36, a, (v) => ((a = v), draw()))],
        render(bd, info) {
          const X2 = axis(bd, -6, 6, 70);
          if (a < 0) {
            info.innerHTML = `${mm(`x² = −${-a}`)} nu are soluții: un pătrat nu este niciodată negativ.`;
            return;
          }
          const r = Math.sqrt(a);
          const { k, r: rest } = splitSquare(a);
          const exact = a === 0 ? '0' : rest === 1 ? `${k}` : `${k === 1 ? '' : k}√${rest}`;
          axisPoint(bd, X2(r), 70, exact);
          if (a > 0) axisPoint(bd, X2(-r), 70, `−${exact}`);
          info.innerHTML = a === 0 ? `${mm('x² = 0')} are o singură soluție: 0.` : `Două soluții: ${mm(`x = ±${exact}`)}.`;
        },
      });
    },
  },
  proof: withMeta(linesProof('Arătăm de ce sunt exact două soluții când a > 0.', [
    [
      { show: 'x² = 25', text: 'Căutăm numerele cu pătratul 25.', why: 'Acesta este sensul ecuației.' },
      { show: '|x|² = 25', text: 'Pătratul unui număr este pătratul modulului său.', why: 'x² și (−x)² sunt egale.' },
      { show: '|x| = √25 = 5', text: 'Modulul este pozitiv, deci este radicalul.', why: 'Singurul număr pozitiv cu pătratul 25 este √25.' },
      { show: 'x = 5 sau x = −5', text: 'Două numere au modulul 5.', why: 'Pe axă, două puncte sunt la distanța 5 de zero.' },
    ],
    [
      { show: 'x² = 7', text: 'Rezolvăm la fel, chiar dacă 7 nu e pătrat perfect.', why: 'Regula e aceeași pentru orice a pozitiv.' },
      { show: '|x| = √7', text: 'Modulul soluției este √7.', why: '√7 este singurul număr pozitiv cu pătratul 7.' },
      { show: 'x = ±√7', text: 'Soluțiile sunt opuse.', why: 'Au aceeași distanță față de zero.' },
    ],
  ]), {
  hypothesis: `a > 0.`,
  conclusion: `x² = a ⟺ x = √a sau x = −√a.`,
  academic: [
    {
      title: 'Ecuația x² = a',
      teorema: `Pentru a > 0, ecuația x² = a are în ℝ exact două soluții: √a și −√a.`,
      ipoteza: `a > 0.`,
      concluzie: `x² = a ⟺ x = √a sau x = −√a.`,
      pasi: [
        `x² = |x|² (dacă x ≥ 0, |x| = x; dacă x < 0, |x|² = (−x)² = x²).`,
        `Deci |x|² = a. Cum |x| ≥ 0, unicitatea radicalului dă |x| = √a.`,
        `Dacă x ≥ 0: x = √a; dacă x < 0: x = −√a.`,
        `Reciproc, (√a)² = a și (−√a)² = a, deci ambele sunt soluții.`,
        `Notă: dacă a = 0, singura soluție e x = 0. Dacă a < 0, nu există nicio soluție reală, pentru că x² ≥ 0. ∎`,
      ],
    },
  ]
  }),
  example: {
    problem: `<p>Rezolvă în ℝ ecuația ${mm('3·x² = 60')}.</p>`,
    steps: [`Împărțim la 3: ${calc('x² = 20')}`, `Cum 20 este pozitiv: ${calc('x = ±√20')}`, `Scoatem factorul: ${calc('√20 = 2√5')}`, `Soluțiile: ${calc('x = ±2√5')}`],
    why: ['Împărțirea ambilor membri la același număr nenul păstrează soluțiile.', 'Ecuația x² = a cu a > 0 are două soluții opuse.', '20 = 4 · 5.', 'Verificare: (2√5)² = 4 · 5 = 20, apoi 3 · 20 = 60.'],
    answer: 'Răspuns: S = {−2√5, 2√5}.',
  },
  pitfalls: [
    { wrong: 'x² = 16, deci x = 4', right: 'x = −4 sau x = 4', why: 'Și (−4)² = 16.' },
    { wrong: 'x² = −9 are soluția −3', right: 'x² = −9 nu are soluții', why: '(−3)² = 9, nu −9.' },
  ],
  exercises: [
    {
      id: 'ec-patrat',
      make(rng) {
        const k = rng.int(2, 20);
        return { ...expr(`<p>Rezolvă: ${mm(`x² = ${k * k}`)}.</p>`, `${k}`, `±${k}`, `<p>${mm(`x = ±√${k * k} = ±${k}`)}</p>`, [[`${k}`, 'Ai scris doar soluția pozitivă. Mai e una, cea negativă.'], ...(k === 2 ? [] : [[`±${(k * k) / 2}`, 'Radicalul nu e jumătatea.'] as [string, string]])]), hints: ['Sunt două soluții.', `Una este radicalul lui ${k * k}.`, 'Cealaltă este opusul ei.'], help: { words: `Ecuația x² = ${k * k} are două soluții. Una pozitivă și una negativă.`, life: `Un teren pătrat cu aria ${k * k} m² are latura ${k} m. Ecuația mai are și soluția −${k}, chiar dacă ea nu e o lungime.`, steps: [`x = √${k * k} sau x = −√${k * k}.`, `√${k * k} = ${k}.`, `Cele două soluții sunt opuse.`, `x = ${k} sau x = −${k}.`] } };
      },
    },
    {
      id: 'ec-radical',
      make(rng) {
        const q = rng.pick([2, 3, 4, 5]);
        const b = rng.pick(SQUAREFREE);
        const k = rng.int(2, 5);
        const ans = `${k}√${b}`;
        return { ...expr(`<p>Rezolvă: ${mm(`${q}·x² = ${q * k * k * b}`)}.</p>`, ans, `±${ans}`, `<p>${mm(`x² = ${k * k * b}`)}, deci ${mm(`x = ±${ans}`)}.</p>`, [[ans, 'Ai scris doar soluția pozitivă. Mai e una, cea negativă.'], [`±√${q * k * k * b}`, `Împarte întâi la ${q}.`]]), hints: [`Împarte ambii membri la ${q}.`, `Obții x² = ${k * k * b}.`, 'Scoate factorii de sub radical și pune ±.'], help: { words: `Împarți întâi ambii membri la ${q}. Apoi iei radicalul, cu ±.`, life: `Ai ${q} terenuri pătrate la fel. Împarți aria totală la ${q}.`, steps: [`${q} · x² = ${q * k * k * b}, deci x² = ${k * k * b}.`, `x = ±√${k * k * b}.`, `Scoți factorii pătrați de sub radical.`, `x = ±${ans}.`] } };
      },
    },
    {
      id: 'ec-termen',
      make(rng) {
        const k = rng.int(2, 12);
        const c = rng.int(1, 30);
        return { ...expr(`<p>Rezolvă: ${mm(`x² + ${c} = ${k * k + c}`)}.</p>`, `${k}`, `±${k}`, `<p>${mm(`x² = ${k * k}`)}, deci ${mm(`x = ±${k}`)}.</p>`, [[`${k}`, 'Lipsește soluția negativă.']]), hints: ['Izolează x².', `Scade ${c} din ambii membri.`, `x² = ${k * k}.`], help: { words: `Izolezi x². Treci numărul de lângă el în partea cealaltă, cu semn schimbat.`, life: `Ca la o balanță: scazi aceeași greutate din ambele părți.`, steps: [`x² + ${c} = ${k * k + c}.`, `Scazi ${c} din ambele părți: x² = ${k * k}.`, `x = ±√${k * k}.`, `x = ${k} sau x = −${k}.`] } };
      },
    },
  ],
  quiz: [
    { id: 'ec-q-nr', make: (rng) => { const a = rng.int(2, 40); return choice(`<p>Câte soluții reale are ${mm(`x² = −${a}`)}?</p>`, 'niciuna', [['una', 'Un pătrat nu poate fi negativ.'], ['exact două', 'Două soluții apar când a > 0.']], 'x² ≥ 0 pentru orice x real.'); } },
    { id: 'ec-q-sol', make: (rng) => { const b = rng.pick([2, 3, 5, 7]); return expr(`<p>Rezolvă: ${mm(`x² = ${b}`)}.</p>`, `√${b}`, `±√${b}`, `<p>${mm(`x = ±√${b}`)}</p>`, [[`√${b}`, 'Sunt două soluții.']]); } },
    { id: 'ec-q-zero', make: () => choice('<p>Ecuația x² = 0 are:</p>', 'o singură soluție', [['două soluții diferite', '0 și −0 sunt același număr.'], ['niciuna', '0² = 0, deci 0 este soluție.']], 'Singura soluție este 0.') },
  ],
  links: {
    needs: [{ chapter: 'numere-reale', lesson: 'modulul', why: ': soluțiile au același modul.' }, { chapter: 'numere-reale', lesson: 'scoaterea-factorilor', why: ': soluțiile se scriu simplificat.' }],
    related: [{ chapter: 'triunghi', lesson: 'teorema-lui-pitagora', why: ': afli o latură din pătratul ei.' }],
  },
};
