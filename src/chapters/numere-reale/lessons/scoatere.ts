// Lecția model de algebră: scoaterea și introducerea factorilor de sub radical.
import type { LessonDef, ExerciseGen, QuestionGen, ProofDef } from '../../../core/types';
import { Scene } from '../../../core/scene';
import { line, polygon, text } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { g, sym } from '../../../core/glossary';
import { mm } from '../../../math/mathml';
import { pickRoot, root, mistake, extractSteps, SQUAREFREE } from '../generators';
import { squareAndAxis, gridSquare, gardenScene } from '../figures';

const calc = (x: string) => ` <span class="calc">${mm(x)}</span> `;

// ——— Demonstrația animată: pătratul de arie k²·b ———

const VARIANTS: [number, number][] = [
  [2, 3],
  [3, 2],
  [2, 5],
  [4, 2],
];

const proof: ProofDef = {
  hypothesis: `n = k² · b, cu k, b naturale (b > 0).`,
  conclusion: `√n = k√b.`,
  academic: [
    {
      title: 'Scoaterea factorilor',
      teorema: `Dacă n = k² · b (k, b naturale), atunci √n = k√b.`,
      ipoteza: `n = k² · b (k, b naturale, b > 0).`,
      concluzie: `√n = k√b.`,
      pasi: [
        `k√b ≥ 0.`,
        `(k√b)² = k² · (√b)² = k² · b = n.`,
        `√n este singurul număr ≥ 0 cu pătratul n, deci √n = k√b. ∎`,
      ],
    },
  ],
  intro: 'Arătăm pe un pătrat de ce √12 și 2√3 sunt același număr.',
  otherLabel: 'cu alte numere',
  build(variant) {
    const [k, b] = VARIANTS[variant % VARIANTS.length];
    const n = k * k * b;
    const sc = new Scene(400, 280, 'pătratul de arie k² · b');
    const S = 200;
    const x0 = 120;
    const y0 = 36;
    const c = S / k;
    sc.add('big', polygon([pt(x0, y0), pt(x0 + S, y0), pt(x0 + S, y0 + S), pt(x0, y0 + S)], 'trap'), 'main', true);
    sc.add('area', text(pt(x0 + S / 2, y0 - 12), `aria ${n}`, 'lbl val'), 'labels', true);
    sc.add('side', line(pt(x0 - 16, y0), pt(x0 - 16, y0 + S), 'em-line'), 'main');
    sc.add('sideL', text(pt(x0 - 24, y0 + S / 2), `√${n}`, 'lbl val em end'), 'labels');
    for (let i = 1; i < k; i++) {
      sc.add(`v${i}`, line(pt(x0 + i * c, y0), pt(x0 + i * c, y0 + S), 'aux dashed'), 'aux');
      sc.add(`h${i}`, line(pt(x0, y0 + i * c), pt(x0 + S, y0 + i * c), 'aux dashed'), 'aux');
    }
    sc.add('small', polygon([pt(x0, y0 + S - c), pt(x0 + c, y0 + S - c), pt(x0 + c, y0 + S), pt(x0, y0 + S)], 'fill-piece em'), 'fill');
    sc.add('smallA', text(pt(x0 + c / 2, y0 + S - c / 2 + 5), `${b}`, 'lbl val'), 'labels');
    sc.add('smallS', line(pt(x0, y0 + S + 12), pt(x0 + c, y0 + S + 12), 'em-line'), 'main');
    sc.add('smallL', text(pt(x0 + c / 2, y0 + S + 32), `√${b}`, 'lbl val em'), 'labels');
    for (let i = 0; i < k; i++) sc.add(`m${i}`, line(pt(x0 - 16, y0 + i * c + 3), pt(x0 - 16, y0 + (i + 1) * c - 3), 'ink-line'), 'main');
    sc.add('res', text(pt(x0 + S + 36, y0 + S / 2), `${root(k, b)}`, 'lbl hand-lbl em'), 'labels');
    const cuts = Array.from({ length: k - 1 }, (_, i) => [`v${i + 1}`, `h${i + 1}`]).flat();
    const parts = Array.from({ length: k }, (_, i) => `m${i}`);
    return {
      scene: sc,
      steps: [
        {
          text: `Luăm un pătrat cu aria ${n}. Latura lui este ${mm(`√${n}`)}, pentru că latura înmulțită cu latura trebuie să dea aria.`,
          why: 'Aceasta e chiar definiția radicalului: √n e numărul pozitiv sau zero care ridicat la pătrat dă n.',
          apply: (s, a) => s.show(['side', 'sideL'], a),
        },
        {
          text: `Scriem ${mm(`${n} = ${k}²·${b}`)} și tăiem pătratul în ${k} × ${k} = ${k * k} pătrate egale.`,
          why: 'Alegem să tăiem după pătratul perfect: dacă latura se împarte în k părți, pătratul se împarte în k² bucăți.',
          apply: (s, a) => s.show(cuts, a),
        },
        {
          text: `Fiecare pătrat mic are aria ${mm(`${n} : ${k * k} = ${b}`)}, deci latura lui este ${mm(`√${b}`)}.`,
          why: 'Pătratele mici sunt egale, deci aria totală se împarte egal între ele. Latura fiecăruia vine iar din definiția radicalului.',
          apply: (s, a) => s.show(['small', 'smallA', 'smallS', 'smallL'], a),
        },
        {
          text: `Pe latura mare încap exact ${k} laturi mici, puse cap la cap.`,
          why: 'Pătratul mare are k pătrate mici pe fiecare rând, deci latura lui e de k ori latura unuia mic.',
          apply: (s, a) => {
            s.hide(['side']);
            return s.show(parts, a);
          },
        },
        {
          text: `Aceeași latură, scrisă în două feluri: ${mm(`√${n} = ${root(k, b)}`)}. Factorul ${k} a ieșit de sub radical.`,
          why: 'Un segment are o singură lungime. Dacă îl măsurăm în două moduri corecte, cele două rezultate sunt egale.',
          apply: (s, a) => s.show(['res'], a),
        },
      ],
    };
  },
};

// ——— Problema rezolvată ———

const ex = {
  problem: `<p>Scoate factorii de sub radical: ${mm('√72')}.</p>`,
  steps: [
    `Căutăm cel mai mare pătrat perfect care îl împarte pe 72: ${calc('72 = 36·2')}`,
    `Radicalul unui produs de numere pozitive se desface: ${calc('√(36·2) = √36·√2')}`,
    `Radicalul pătratului perfect e număr natural: ${calc('√36 = 6')}`,
    `Scriem rezultatul: ${calc('√72 = 6√2')} Sub radical a rămas 2, care nu mai are alt pătrat perfect în el.`,
  ],
  why: [
    'Cu cât scoatem un pătrat mai mare dintr-o dată, cu atât avem mai puțini pași. 4 și 9 merg și ele, dar mai trebuie un pas.',
    'Regula √(x·y) = √x·√y e adevărată când x și y sunt pozitive sau zero. Aici 36 și 2 sunt pozitive.',
    '6 · 6 = 36, iar radicalul e numărul pozitiv care dă 36 la pătrat.',
    'Verificare: 6√2 la pătrat este 36 · 2 = 72, exact numărul de sub radicalul de la început.',
  ],
  answer: `Răspuns: ${mm('6√2')}.`,
};

// ——— Exerciții ———

const exercises: ExerciseGen[] = [
  {
    id: 'rad-scoate',
    make(rng) {
      const { a, b, n } = pickRoot(rng);
      return {
        type: 'expr',
        prompt: `<p>Scoate factorii de sub radical: ${mm(`√${n}`)}.</p>`,
        of: `√${n}`,
        answer: root(a, b),
        form: 'simplest',
        mistakes: [
          mistake(root(a * a, b), `Ai scos ${a * a} în loc de √${a * a} = ${a}. Din sub radical iese rădăcina pătratului, nu pătratul.`),
          mistake(`${a}·${b}`, `Radicalul lui ${b} nu dispare: ${b} nu e pătrat perfect, deci rămâne sub radical.`),
          mistake(root(b, a), 'Ai inversat numerele: afară iese rădăcina pătratului perfect, sub radical rămâne ce nu e pătrat.'),
        ],
        hints: [
          `Caută un pătrat perfect (4, 9, 16, 25, 36, 49, 64, 81) care îl împarte pe ${n}.`,
          `${n} = ${a * a} · ${b}.`,
          `√(${a * a} · ${b}) = √${a * a} · √${b}. Cât e √${a * a}?`,
        ],
        help: { words: `Cauți un pătrat perfect care îl împarte pe ${n}. Scoți rădăcina lui în fața radicalului.`, life: `Un teren pătrat de ${n} m². Latura lui nu e întreagă, dar poate fi scrisă simplu.`, steps: [`${n} = ${a * a} · ${b}.`, `√${n} = √${a * a} · √${b}.`, `√${a * a} = ${a}.`, `Răspuns: ${root(a, b)}.`] },
        explain: extractSteps(a, b),
      };
    },
  },
  {
    id: 'rad-coef',
    make(rng) {
      const { a, b, n } = pickRoot(rng, 6, 300);
      const k = rng.int(2, 5);
      return {
        type: 'expr',
        prompt: `<p>Scrie cât mai simplu: ${mm(`${k}√${n}`)}.</p>`,
        of: `${k}√${n}`,
        answer: root(k * a, b),
        form: 'simplest',
        mistakes: [
          mistake(root(k + a, b), `Numărul scos de sub radical se înmulțește cu ${k}, nu se adună.`),
          mistake(root(a, b), `Ai uitat factorul ${k} care era deja în fața radicalului.`),
          mistake(root(k * a * a, b), `De sub radical iese √${a * a} = ${a}, nu ${a * a}.`),
        ],
        hints: [`Scoate întâi factorul din ${mm(`√${n}`)}, ca și cum ${k} n-ar fi acolo.`, `${n} = ${a * a} · ${b}, deci √${n} = ${a}√${b}.`, `Acum înmulțește: ${k} · ${a}.`],
        help: { words: `Scoți factorul din radical. Apoi îl înmulțești cu numărul din fața radicalului.`, life: `Ai ${k} scânduri, fiecare cât latura unui teren pătrat de ${n} m². Pui cap la cap: lungimea totală e de ${k} ori latura.`, steps: [`${n} = ${a * a} · ${b}, deci √${n} = ${a}√${b}.`, `Înmulțești ${k} cu ${a}.`, `${k} · ${a} = ${k * a}.`, `Răspuns: ${root(k * a, b)}.`] },
        explain: `<p>${mm(`${k}√${n} = ${k}·${a}√${b} = ${root(k * a, b)}`)}</p>`,
      };
    },
  },
  {
    id: 'rad-introdu',
    make(rng) {
      const { a, b, n } = pickRoot(rng, 9, 700);
      return {
        type: 'expr',
        prompt: `<p>Introdu factorul sub radical: ${mm(root(a, b))}.</p>`,
        of: root(a, b),
        answer: `√${n}`,
        form: 'entire',
        mistakes: [
          mistake(`√${a * b}`, `Factorul ${a} intră sub radical ridicat la pătrat: ${a}² = ${a * a}, nu ${a}.`),
          mistake(`√${a + b}`, 'Sub radical se înmulțește, nu se adună.'),
          mistake(`√${a * a + b}`, `${a * a} se înmulțește cu ${b}, nu se adună cu el.`),
        ],
        hints: ['Orice număr pozitiv se poate scrie ca radicalul pătratului lui.', `${a} = √${a * a}.`, `√${a * a} · √${b} = √(${a * a} · ${b}).`],
        help: { words: `Orice număr pozitiv e radicalul pătratului lui. Îl bagi sub radical ca ${a}².`, life: `Un teren de latură ${a}. Aria lui e ${a}², apoi o înmulțești cu ${b}.`, steps: [`${a} = √${a * a}.`, `√${a * a} · √${b} = √(${a * a} · ${b}).`, `${a * a} · ${b} = ${n}.`, `Răspuns: √${n}.`] },
        explain: `<p>${mm(`${root(a, b)} = √(${a}²·${b}) = √${n}`)}</p>`,
      };
    },
  },
];

// ——— Mini-quiz ———

export const radQuiz: QuestionGen[] = [
  {
    id: 'rad-q-scoate',
    make(rng) {
      const { a, b, n } = pickRoot(rng, 7, 400);
      return {
        type: 'expr',
        prompt: `<p>Scrie ${mm(`√${n}`)} în forma cea mai simplă.</p>`,
        of: `√${n}`,
        answer: root(a, b),
        form: 'simplest',
        mistakes: [mistake(root(a * a, b), `Afară iese √${a * a} = ${a}.`), mistake(`${a}·${b}`, `${b} rămâne sub radical.`)],
        explain: extractSteps(a, b),
      };
    },
  },
  {
    id: 'rad-q-suma',
    make(rng) {
      const b = rng.pick([2, 3, 5]);
      const a = rng.int(2, 4);
      const c = rng.int(a + 1, 6);
      return {
        type: 'expr',
        prompt: `<p>Calculează: ${mm(`√${a * a * b} + √${c * c * b}`)}.</p>`,
        of: `√${a * a * b} + √${c * c * b}`,
        answer: root(a + c, b),
        form: 'simplest',
        mistakes: [
          mistake(`√${(a * a + c * c) * b}`, 'Nu poți aduna radicalii punând numerele sub un singur radical: √(x + y) nu e √x + √y.'),
          mistake(root(a + c, 2 * b), `Când aduni radicali la fel, sub radical rămâne ${b}. Se adună doar numerele din față.`),
          mistake(root(a * c, b), 'Numerele din față se adună, nu se înmulțesc.'),
        ],
        explain: `<p>${mm(`√${a * a * b} + √${c * c * b} = ${a}√${b} + ${c}√${b} = ${root(a + c, b)}`)}</p>`,
      };
    },
  },
  {
    id: 'rad-q-introdu',
    make(rng) {
      const { a, b, n } = pickRoot(rng, 7, 400);
      return {
        type: 'expr',
        prompt: `<p>Scrie ${mm(root(a, b))} ca un singur radical.</p>`,
        of: root(a, b),
        answer: `√${n}`,
        form: 'entire',
        mistakes: [mistake(`√${a * b}`, `${a} intră ridicat la pătrat.`)],
        explain: `<p>${mm(`${root(a, b)} = √(${a * a}·${b}) = √${n}`)}</p>`,
      };
    },
  },
  {
    id: 'rad-q-suma-regula',
    make(rng) {
      const [x, y, z] = rng.pick([
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [9, 12, 15],
      ]);
      return {
        type: 'choice',
        prompt: `<p>Cât este ${mm(`√(${x * x} + ${y * y})`)}?</p>`,
        options: [
          { text: `${z}`, correct: true },
          { text: `${x + y}`, why: `Ai desfăcut radicalul pe o sumă. √(${x * x} + ${y * y}) nu e √${x * x} + √${y * y}: întâi aduni, apoi scoți radicalul.` },
          { text: `${x * x + y * y}`, why: 'Ai adunat, dar n-ai mai scos radicalul.' },
          { text: `${x * y}`, why: 'Regula cu înmulțirea se folosește la produs, nu la sumă.' },
        ],
        explain: `Întâi suma: ${x * x} + ${y * y} = ${z * z}, apoi radicalul: ${z}.`,
      };
    },
  },
  {
    id: 'rad-q-compara',
    make(rng) {
      for (;;) {
        const p = pickRoot(rng, 6, 250);
        const q = pickRoot(rng, 6, 250);
        if (p.n === q.n || p.b === q.b) continue;
        const [big, small] = p.n > q.n ? [p, q] : [q, p];
        return {
          type: 'choice',
          prompt: `<p>Care număr este mai mare?</p>`,
          options: [
            { text: mm(root(big.a, big.b)), correct: true },
            { text: mm(root(small.a, small.b)), why: `Introdu factorii sub radical: ${mm(`√${small.n} < √${big.n}`)}.` },
            { text: 'sunt egale', why: `Sub radical ies numere diferite: ${small.n} și ${big.n}.` },
          ],
          explain: `Compari numerele de sub radical: ${mm(`${root(big.a, big.b)} = √${big.n}`)} și ${mm(`${root(small.a, small.b)} = √${small.n}`)}.`,
        };
      }
    },
  },
  {
    id: 'rad-q-intre',
    make(rng) {
      let n = rng.int(5, 98);
      while (Number.isInteger(Math.sqrt(n))) n = rng.int(5, 98);
      const lo = Math.floor(Math.sqrt(n));
      return {
        type: 'numeric',
        prompt: `<p>${mm(`√${n}`)} se află între două numere naturale consecutive. Care este cel mai mic dintre ele?</p>`,
        answer: lo,
        unit: '',
        mistakes: [
          { value: lo + 1, msg: `${lo + 1} e cel mai mare dintre cele două: ${lo + 1}² = ${(lo + 1) ** 2} depășește ${n}.` },
          { value: n / 2, msg: 'Radicalul nu e jumătatea numărului. Caută pătratele perfecte din jur.' },
        ],
        explain: `<p>${lo}² = ${lo * lo} &lt; ${n} &lt; ${(lo + 1) ** 2} = ${lo + 1}², deci √${n} e între ${lo} și ${lo + 1}.</p>`,
      };
    },
  },
  {
    id: 'rad-q-patrat',
    make(rng) {
      const k = rng.int(2, 15);
      return {
        type: 'numeric',
        prompt: `<p>Cât este ${mm(`√${k * k}`)}?</p>`,
        answer: k,
        unit: '',
        mistakes: [
          { value: (k * k) / 2, msg: 'Radicalul nu e jumătatea. Caută numărul care ridicat la pătrat dă numărul de sub radical.' },
          { value: k * k, msg: 'Ai lăsat numărul de sub radical.' },
          // la √4, jumătatea este chiar răspunsul corect
        ].filter((m) => m.value !== k),
        explain: `<p>${k} · ${k} = ${k * k}, deci √${k * k} = ${k}.</p>`,
      };
    },
  },
];

export const scoatereLesson: LessonDef = {
  id: 'scoaterea-factorilor',
  title: 'Scoaterea factorilor de sub radical',
  short: '√(a²·b) = a√b',
  kind: 'full',
  scope: 'a ≥ 0, b ≥ 0',
  statement: `
    <p>${g('radical', 'Radicalul')} din <i>n</i>, scris ${mm('√n')}, e numărul pozitiv sau zero care ridicat la pătrat dă <i>n</i>.</p>
    <p>Dacă ${g('radicand', 'numărul de sub radical')} are un ${g('patrat-perfect', 'pătrat perfect')} ca ${g('factor', 'factor')}, îl poți scoate afară: aceasta e ${g('scoatere-factor', 'scoaterea factorilor de sub radical')}. Drumul înapoi e ${g('introducere-factor', 'introducerea factorilor sub radical')}.</p>
    <p>Apasă pe <i>a</i> și <i>b</i> din formulă ca să le vezi pe pătratul de mai jos.</p>`,
  formula: `${mm('√(a²·b) = a√b')}<br><small>${sym('a', 'a', 'factor')} iese din radical, ${sym('b', 'b', 'radicand')} rămâne sub el; ambele pozitive sau zero</small>`,
  margin: {
    statement: 'Pătratele perfecte pe care merită să le știi: 4, 9, 16, 25, 36, 49, 64, 81, 100.',
    explore: 'Când n e pătrat perfect, latura iese număr natural.',
    pitfalls: 'Regula merge la înmulțire, nu la adunare.',
  },
  explore: {
    title: 'Latura unui pătrat de arie n',
    intro: 'Mută <i>n</i> și urmărește pătratul și locul lui pe axa numerelor. Apoi, mai jos, vezi cum un pătrat mare se taie în pătrate mici.',
    mount(host) {
      squareAndAxis(host);
      host.append(Object.assign(document.createElement('h3'), { className: 'life-scene-title', textContent: 'Taie pătratul' }));
      gridSquare(host);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'De ce √(a²·b) = a√b',
      ipoteza: '<i>a</i> ≥ 0, <i>b</i> ≥ 0',
      concluzie: `${mm('√(a²·b) = a√b')}`,
      pasi: [
        `${mm('a√b')} este un număr pozitiv sau zero, fiind produs de numere pozitive sau zero.`,
        `Îl ridicăm la pătrat: ${mm('(a√b)² = a²·(√b)² = a²·b')}.`,
        'Radicalul din <i>a</i>²<i>b</i> este singurul număr pozitiv sau zero al cărui pătrat este <i>a</i>²<i>b</i>.',
        `Deci ${mm('√(a²·b) = a√b')}.`,
      ],
    },
    {
      title: 'De ce √2 nu e o fracție',
      tag: 'în plus',
      ipoteza: 'Presupunem √2 = <i>p</i>/<i>q</i>, cu fracția ireductibilă.',
      concluzie: 'Contradicție: √2 nu se poate scrie ca fracție.',
      pasi: [
        'Ridicăm la pătrat: <i>p</i>² = 2<i>q</i>².',
        '<i>p</i>² e par, deci și <i>p</i> e par (pătratul unui număr impar e impar). Scriem <i>p</i> = 2<i>k</i>.',
        'Atunci 4<i>k</i>² = 2<i>q</i>², deci <i>q</i>² = 2<i>k</i>², iar <i>q</i> e par.',
        'Atunci <i>p</i> și <i>q</i> se împart amândouă la 2, ceea ce contrazice faptul că fracția e ireductibilă.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: mm('√(9 + 16) = 3 + 4'),
      right: mm('√(9 + 16) = √25 = 5'),
      why: 'Radicalul nu se desface pe adunare. 3 + 4 = 7, dar radicalul lui 25 este 5.',
    },
    {
      wrong: mm('3√2 = √6'),
      right: mm('3√2 = √18'),
      why: 'Factorul intră sub radical ridicat la pătrat: 3² = 9, apoi 9 · 2 = 18.',
    },
    {
      wrong: mm('√72 = 3√8'),
      right: mm('√72 = 6√2'),
      why: '3√8 e egal cu √72, dar nu e gata: 8 mai conține pătratul perfect 4. Scoate mereu cel mai mare pătrat.',
    },
  ],
  exercises,
  quiz: radQuiz,
  lifeScene: {
    title: 'O grădină pătrată',
    intro: 'Ai o grădină pătrată cu aria dată și vrei să-i pui gard. Cât are o latură și câți metri de gard îți trebuie? Radicalul dă lungimea exactă, iar rotunjirea îți spune cât cumperi.',
    mount: gardenScene,
  },
  links: {
    needs: [
      { chapter: 'dreptunghi-patrat', lesson: 'patratul', why: ': aria pătratului e latura la pătrat, iar radicalul face drumul invers.' },
    ],
    next: [{ chapter: 'numere-reale', lesson: 'compararea-numerelor', why: ': acolo introduci factorul sub radical ca să compari radicali.' }],
    related: [
      { chapter: 'triunghi', lesson: 'teorema-lui-pitagora', why: ': acolo apar lungimi ca √50, pe care le scrii 5√2.' },
      { chapter: 'dreptunghi-patrat', lesson: 'patratul', why: ': diagonala pătratului este l√2.' },
    ],
  },
};

export const SQUAREFREE_USED = SQUAREFREE;
