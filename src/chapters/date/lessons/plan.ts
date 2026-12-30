import { cuNumar, approx } from '../../../core/format';
// Produsul cartezian, sistemul de axe și distanța dintre două puncte.
import type { LessonDef, LifeScene, ProofDef } from '../../../core/types';
import { Scene } from '../../../core/scene';
import { s, line, text } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { dragFig, segOv, pathOv, textOv, type Ov } from '../../../core/dragfig';
import { explainable } from '../../../core/explain';
import { g } from '../../../core/glossary';
import { splitSquare } from '../../../math/exact';
import { mm, num, calc, expr, number, choice, slider, visual } from '../../numere-reale/kit';
import { W, H, toSvg, fromSvg, dist2, pair, axesOv, drawAxes, planeSketch } from '../plane';

/** Elementele produsului cartezian A × B, în ordine. */
export const product = <A, B>(a: A[], b: B[]): [A, B][] => a.flatMap((x) => b.map((y) => [x, y] as [A, B]));
/** √d², simplificat: „5”, „2√5”. */
export const rootText = (d2: number): string => {
  const { k, r } = splitSquare(d2);
  return r === 1 ? `${k}` : `${k === 1 ? '' : k}√${r}`;
};

function pairsScene(a: number, b: number): { scene: Scene; ids: string[][] } {
  const sc = new Scene(400, 96 + b * 40, 'tabelul perechilor');
  const cw = Math.min(70, 280 / a);
  const ids: string[][] = [];
  for (let j = 0; j < b; j++) sc.add(`row${j}`, text(pt(56, 92 + j * 40), `${j + 1}`, 'lbl val em'), 'labels', true);
  for (let i = 0; i < a; i++) {
    sc.add(`col${i}`, text(pt(110 + i * cw, 46), `${'abcde'[i]}`, 'lbl val em'), 'labels', true);
    const column: string[] = [];
    for (let j = 0; j < b; j++) {
      sc.add(`p${i}_${j}`, text(pt(110 + i * cw, 92 + j * 40), `(${'abcde'[i]}; ${j + 1})`, 'lbl val'), 'labels');
      column.push(`p${i}_${j}`);
    }
    ids.push(column);
  }
  return { scene: sc, ids };
}

const productProof: ProofDef = {
  intro: 'Numărăm perechile coloană cu coloană, pentru două mulțimi A și B.',
  otherLabel: 'cu alte mulțimi',
  build(variant) {
    const [a, b] = [
      [3, 2],
      [2, 4],
      [4, 3],
    ][variant % 3];
    const { scene, ids } = pairsScene(a, b);
    return {
      scene,
      steps: [
        ...ids.map((column, i) => ({
          text: `Elementul „${'abcde'[i]}” din A formează câte o pereche cu fiecare element din B: ${i ? 'încă ' : ''}${b} perechi.`,
          why: i ? 'La fel ca pentru „a”: alegem un element din A și îl combinăm cu fiecare element din B.' : 'În pereche, primul element vine din A, al doilea din B. Pentru un element fixat din A, avem atâtea alegeri câte elemente are B.',
          apply: (sc: Scene, an: boolean) => sc.show(column, an),
        })),
        { text: `În total sunt ${a} coloane de câte ${b} perechi: ${mm(`${a}·${b} = ${a * b}`)}.`, why: 'Coloanele nu au perechi comune, deci se adună: același număr de atâtea ori înseamnă înmulțire.', apply: () => undefined },
      ],
    };
  },
};

const outfits: LifeScene = {
  title: 'Câte ținute ies?',
  intro: 'Fiecare ținută e o pereche (tricou, pantaloni). Mulțimea tuturor ținutelor este produsul cartezian al celor două mulțimi.',
  mount(host) {
    let a = 3;
    let b = 2;
    const draw = visual(host, {
      h: 220,
      label: 'tabel cu toate combinațiile de tricou și pantaloni',
      hint: 'mută numărul de haine',
      controls: [slider('tricouri', 1, 6, a, (v) => ((a = v), draw())), slider('pantaloni', 1, 4, b, (v) => ((b = v), draw()))],
      render(bd, info) {
        for (let i = 0; i < a; i++)
          for (let j = 0; j < b; j++) {
            const x = 40 + i * 56;
            const y = 20 + j * 48;
            bd.layer('main').appendChild(s('rect', { x, y, width: 46, height: 38, class: 'box' }));
            bd.layer('labels').appendChild(text(pt(x + 23, y + 24), `T${i + 1}P${j + 1}`, 'lbl val small'));
          }
        info.innerHTML = `${mm(`${a}·${b} = ${a * b}`)} ${a * b === 1 ? 'ținută' : `${a * b >= 20 ? 'de ' : ''}ținute diferite`}.`;
      },
    });
  },
};

export const produsLesson: LessonDef = {
  id: 'produsul-cartezian',
  title: 'Produsul cartezian a două mulțimi',
  short: 'toate perechile (a; b)',
  kind: 'full',
  scope: 'mulțimi nevide',
  statement: `<p>${g('produs-cartezian', 'Produsul cartezian')} al mulțimilor nevide <i>A</i> și <i>B</i>, notat <i>A</i> × <i>B</i>, conține toate ${g('pereche-ordonata', 'perechile ordonate')} (<i>a</i>; <i>b</i>) cu <i>a</i> din <i>A</i> și <i>b</i> din <i>B</i>.</p>
    <p>Ordinea contează: (1; 2) și (2; 1) sunt perechi diferite. De aceea, în general, <i>A</i> × <i>B</i> nu este <i>B</i> × <i>A</i>.</p>
    <p>Dacă <i>A</i> are <i>m</i> elemente și <i>B</i> are <i>n</i> elemente, produsul are <b><i>m</i> · <i>n</i></b> perechi.</p>`,
  formula: 'card(A × B) = card A · card B',
  margin: { statement: '„card” înseamnă numărul de elemente.', pitfalls: 'Perechea nu e mulțime: ordinea contează.' },
  explore: {
    title: 'Tabelul perechilor',
    intro: 'Alege câte elemente au mulțimile și urmărește câte perechi se formează.',
    mount(host) {
      let a = 3;
      let b = 3;
      const draw = visual(host, {
        h: 240,
        label: 'perechile produsului cartezian ca puncte într-un tabel',
        hint: 'mută m și n',
        controls: [slider('elemente în A', 1, 6, a, (v) => ((a = v), draw())), slider('elemente în B', 1, 5, b, (v) => ((b = v), draw()))],
        render(bd, info) {
          bd.layer('labels').append(text(pt(372, 226), 'A', 'lbl vlbl'), text(pt(50, 18), 'B', 'lbl vlbl'));
          for (let i = 1; i <= a; i++) bd.layer('labels').appendChild(text(pt(40 + i * 54, 226), `${i}`, 'lbl val small'));
          for (let j = 1; j <= b; j++) bd.layer('labels').appendChild(text(pt(50, 226 - j * 38), `${j}`, 'lbl val small'));
          for (const [i, j] of product(range(a), range(b))) {
            const dot = s('circle', { cx: 40 + i * 54, cy: 222 - j * 38, r: 8, class: 'ball' });
            bd.layer('marks').appendChild(dot);
            explainable(dot, `perechea ${i}, ${j}`, () => ({ title: 'o pereche', live: `(${i}; ${j})`, short: 'Primul număr vine din A, al doilea din B. Ordinea lor contează.' }));
          }
          info.innerHTML = `A × B are ${mm(`${a}·${b} = ${a * b}`)} ${a * b === 1 ? 'pereche' : `${a * b >= 20 ? 'de ' : ''}perechi`}.`;
        },
      });
    },
  },
  proof: productProof,
  example: {
    problem: '<p>Fie A = {1; 2} și B = {3; 4; 5}. Scrie A × B și află câte elemente are.</p>',
    steps: ['Pentru 1: (1; 3), (1; 4), (1; 5).', 'Pentru 2: (2; 3), (2; 4), (2; 5).', `Numărul de perechi: ${calc('2·3 = 6')}`],
    why: ['Fixăm primul element și îl combinăm cu toate elementele din B.', 'Repetăm pentru al doilea element din A.', 'Verificare: am scris două grupe de câte trei perechi.'],
    answer: 'Răspuns: A × B = {(1; 3), (1; 4), (1; 5), (2; 3), (2; 4), (2; 5)}, 6 elemente.',
  },
  pitfalls: [
    { wrong: '(1; 3) este același lucru cu (3; 1)', right: 'sunt perechi diferite', why: 'Într-o pereche ordonată, locul fiecărui număr contează.' },
    { wrong: 'A are 3 elemente și B are 4, deci A × B are 3 + 4 = 7 elemente.', right: 'A × B are 3 · 4 = 12 elemente, adică 12 perechi.', why: 'Fiecare element din A formează câte o pereche cu fiecare element din B.' },
  ],
  exercises: [
    { id: 'pc-card', make: (rng) => { const m = rng.int(2, 9); const n = rng.int(2, 9); return { ...number(`<p><i>A</i> are ${m} elemente, iar <i>B</i> are ${n}. Câte elemente are <i>A</i> × <i>B</i>?</p>`, m * n, `<p>${m} · ${n} = ${m * n}.</p>`, [[m + n, 'Ai adunat numerele de elemente. Fiecare element din A face pereche cu toate cele din B.']]), hints: ['Fiecare element din A face pereche cu toate din B.', `Pentru un element din A sunt ${n} perechi.`, `${m} · ${n}.`], help: { words: `Produsul cartezian A × B e format din perechi. Fiecare element din A se leagă de toate cele din B.`, life: `Ai ${m} tricouri și ${n} perechi de pantaloni. Fiecare tricou merge cu fiecare pereche.`, steps: [`Un element din A face ${n} perechi.`, `Sunt ${m} elemente în A.`, `${m} · ${n}.`, `Numărul de elemente: ${m * n}.`] } }; } },
    { id: 'pc-invers', make: (rng) => { const m = rng.int(2, 8); const n = rng.int(2, 9); return { ...number(`<p><i>A</i> × <i>B</i> are ${cuNumar(m * n, 'elemente')}, iar <i>A</i> are ${m}. Câte elemente are <i>B</i>?</p>`, n, `<p>${m * n} : ${m} = ${n}.</p>`, [[m * n - m, 'Operația inversă înmulțirii este împărțirea.']]), hints: ['card(A × B) = card A · card B.', `${m * n} = ${m} · card B.`, 'Împarte.'], help: { words: `Numărul de perechi = card A · card B. Cunoști produsul și un factor.`, life: `Ai ${m} tricouri și câteva perechi de pantaloni. Știi câte ținute sunt.`, steps: [`card(A × B) = card A · card B.`, `${m * n} = ${m} · card B.`, `card B = ${m * n} : ${m}.`, `B are ${n} elemente.`] } }; } },
    { id: 'pc-interval', make: (rng) => { const a = rng.int(3, 8); const b = rng.int(4, 8); return { ...number(`<p>Fie <i>A</i> mulțimea numerelor naturale mai mici decât ${a}. <i>B</i> este mulțimea numerelor naturale de la 1 la ${b}. Câte perechi are <i>A</i> × <i>B</i>?</p>`, a * b, `<p><i>A</i> = {0; …; ${a - 1}} are ${a} elemente: ${a} · ${b} = ${a * b}.</p>`, [[(a - 1) * b, 'Zero este și el număr natural: numără-l.']]), hints: ['Scrie întâi elementele lui A.', 'Nu-l uita pe 0.', 'Înmulțește numerele de elemente.'], help: { words: `Scrie întâi elementele lui A. Zero e număr natural.`, life: `Ai o listă care începe de la 0. Îl numeri și pe 0.`, steps: [`A = {0; …; ${a - 1}} are ${a} elemente.`, `B are ${b} elemente.`, `${a} · ${b}.`, `Numărul de perechi: ${a * b}.`] } }; } },
  ],
  quiz: [
    { id: 'pc-q-apartine', make: (rng) => { const a = rng.int(1, 4); const b = rng.int(6, 9); return choice(`<p>Fie <i>A</i> = {${a}; ${a + 1}} și <i>B</i> = {${b}; ${b + 1}}. Care pereche este în <i>A</i> × <i>B</i>?</p>`, `(${a}; ${b})`, [[`(${b}; ${a})`, 'Primul element trebuie să fie din A.'], [`(${a}; ${a + 1})`, 'Al doilea element trebuie să fie din B.']], 'Primul din A, al doilea din B.'); } },
    { id: 'pc-q-nr', make: (rng) => { const m = rng.int(2, 6); return number(`<p>Câte elemente are <i>A</i> × <i>A</i> dacă <i>A</i> are ${m} elemente?</p>`, m * m, `<p>${m} · ${m} = ${m * m}.</p>`, [[2 * m, `Ai adunat ${m} + ${m}. Fiecare element face pereche cu toate cele ${m} elemente.`]]); } },
    { id: 'pc-q-ordine', make: () => choice('<p>Când este (x; y) egală cu (y; x)?</p>', 'doar când x = y', [['mereu', 'De exemplu (1; 2) și (2; 1) diferă.'], ['niciodată, ordinea diferă', '(3; 3) este egală cu ea însăși inversată.']], 'Două perechi sunt egale când au elementele egale pe aceleași locuri.') },
  ],
  lifeScene: outfits,
  links: { next: [{ chapter: 'date', lesson: 'sistemul-de-axe', why: ': perechile devin puncte.' }] },
};

function range(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i + 1);
}

const projections: Ov[] = [
  segOv((p) => [p.A, pt(p.A.x, p.O.y)], 'aux dashed', 'aux'),
  segOv((p) => [p.A, pt(p.O.x, p.A.y)], 'aux dashed', 'aux'),
];

const axesProof: ProofDef = {
  intro: 'Cum citești coordonatele unui punct.',
  otherLabel: 'cu alt punct',
  build(variant) {
    const [x, y] = [
      [4, 3],
      [-3, 2],
      [5, -4],
      [-4, -3],
    ][variant % 4];
    const sc = new Scene(W, H, 'coordonatele unui punct', false);
    drawAxes({ aux: sc.b.layer('aux'), labels: sc.b.layer('labels') });
    const q = toSvg(x, y);
    sc.add('A', s('circle', { cx: q.x, cy: q.y, r: 5, class: 'pt' }), 'marks', true);
    sc.add('An', text(pt(q.x + 12, q.y - 10), 'A', 'lbl vlbl'), 'labels', true);
    sc.add('vx', line(q, toSvg(x, 0), 'aux dashed'), 'main');
    sc.add('px', s('circle', { cx: toSvg(x, 0).x, cy: toSvg(x, 0).y, r: 5, class: 'pt' }), 'marks');
    sc.add('vy', line(q, toSvg(0, y), 'aux dashed'), 'main');
    sc.add('py', s('circle', { cx: toSvg(0, y).x, cy: toSvg(0, y).y, r: 5, class: 'pt' }), 'marks');
    sc.add('res', text(pt(q.x + (x > 3 ? -46 : 46), q.y + (y > 0 ? 22 : -14)), `A${pair(x, y)}`, 'lbl val em'), 'labels');
    return {
      scene: sc,
      steps: [
        { text: 'Vrem coordonatele punctului <i>A</i>.', why: 'Într-un reper, fiecare punct are o singură pereche de numere.', apply: () => undefined },
        { text: `Din <i>A</i> coborâm perpendiculara pe axa <i>Ox</i>. Cade la ${num(x)}: aceasta e <b>abscisa</b>.`, why: 'Abscisa spune cât te deplasezi orizontal de la origine: la dreapta cu plus, la stânga cu minus.', apply: (sc2, an) => sc2.show(['vx', 'px'], an) },
        { text: `Apoi ducem perpendiculara din <i>A</i> pe axa <i>Oy</i>: cade la ${num(y)}, aceasta e <b>ordonata</b>.`, why: 'Ordonata spune cât urci sau cobori: în sus cu plus, în jos cu minus.', apply: (sc2, an) => sc2.show(['vy', 'py'], an) },
        { text: `Scriem întâi abscisa, apoi ordonata: <b>A${pair(x, y)}</b>.`, why: 'Perechea e ordonată: schimbând ordinea obții, în general, alt punct.', apply: (sc2, an) => sc2.show(['res'], an) },
      ],
    };
  },
};

const quadrant = (x: number, y: number): string => (x === 0 || y === 0 ? 'pe o axă' : x > 0 ? (y > 0 ? 'în cadranul I' : 'în cadranul IV') : y > 0 ? 'în cadranul II' : 'în cadranul III');

const treasure: LifeScene = {
  title: 'Comoara pe hartă',
  intro: 'Într-un joc, harta e un reper: fiecare loc are coordonate. Comoara este ascunsă în (3; −2). Trage steagul până o găsești.',
  mount(host) {
    const goal = { x: 3, y: -2 };
    const fig = dragFig({
      w: W,
      h: H,
      start: { O: toSvg(0, 0), S: toSvg(-2, 2) },
      movable: ['S'],
      noLabel: ['O', 'S'],
      drag: (p, _n, to) => {
        const c = fromSvg(to);
        return { ...p, S: toSvg(c.x, c.y) };
      },
      grid: false,
      overlays: [axesOv],
      readout: (p) => {
        const c = fromSvg(p.S);
        return [{ label: 'ești în', value: pair(c.x, c.y), em: true }];
      },
      check: (p) => {
        const c = fromSvg(p.S);
        return c.x === goal.x && c.y === goal.y ? '<b>Ai găsit comoara!</b>' : `Mai ai de mers: ${Math.abs(goal.x - c.x)} pe orizontală și ${Math.abs(goal.y - c.y)} pe verticală.`;
      },
    });
    host.appendChild(fig.el);
  },
};

export const axeLesson: LessonDef = {
  id: 'sistemul-de-axe',
  title: 'Sistemul de axe ortogonale',
  short: 'A(x; y): abscisa, apoi ordonata',
  kind: 'full',
  scope: 'plan',
  statement: `<p>${g('sistem-de-axe', 'Un sistem de axe ortogonale')} e format din două axe ale numerelor perpendiculare, cu aceeași origine <i>O</i>: <i>Ox</i> orizontală și <i>Oy</i> verticală.</p>
    <p>Fiecare punct are o pereche de coordonate <i>A</i>(<i>x</i>; <i>y</i>): <i>x</i> este ${g('abscisa', 'abscisa')}, iar <i>y</i> este ${g('ordonata', 'ordonata')}.</p>
    <p>Punctele de pe <i>Ox</i> au ordonata 0, iar cele de pe <i>Oy</i> au abscisa 0.</p>`,
  formula: 'A(x; y)',
  margin: { statement: 'Cadranele se numără în sens invers acelor de ceasornic, începând din dreapta-sus.', pitfalls: 'Întâi pe orizontală, apoi pe verticală.' },
  explore: {
    title: 'Trage punctul',
    intro: 'Trage punctul <i>A</i> și urmărește coordonatele lui și cadranul.',
    mount(host) {
      const fig = dragFig({
        w: W,
        h: H,
        start: { O: toSvg(0, 0), A: toSvg(4, 3) },
        movable: ['A'],
        noLabel: ['O'],
        drag: (p, _n, to) => {
          const c = fromSvg(to);
          return { ...p, A: toSvg(c.x, c.y) };
        },
        grid: false,
        overlays: [axesOv, ...projections],
        readout: (p) => {
          const c = fromSvg(p.A);
          return [
            { label: 'punctul', value: `A${pair(c.x, c.y)}`, em: true },
            { label: 'abscisa', value: num(c.x) },
            { label: 'ordonata', value: num(c.y) },
          ];
        },
        check: (p) => {
          const c = fromSvg(p.A);
          return `<i>A</i> este ${quadrant(c.x, c.y)}.`;
        },
      });
      host.appendChild(fig.el);
    },
  },
  proof: axesProof,
  example: {
    problem: '<p>În ce cadran sau pe ce axă se află punctele A(−3; 2), B(4; 0) și C(−1; −5)?</p>',
    figure: () => planeSketch([{ x: -3, y: 2, name: 'A' }, { x: 4, y: 0, name: 'B' }, { x: -1, y: -5, name: 'C' }]),
    steps: ['A are abscisa negativă și ordonata pozitivă.', 'B are ordonata 0.', 'C are ambele coordonate negative.'],
    why: ['Stânga și sus înseamnă cadranul II.', 'Ordonata 0 înseamnă că punctul nu urcă și nu coboară: e pe Ox.', 'Stânga și jos înseamnă cadranul III.'],
    answer: 'Răspuns: A în cadranul II, B pe axa Ox, C în cadranul III.',
  },
  pitfalls: [
    { wrong: 'A(2; 5): 2 în sus și 5 la dreapta', right: '2 la dreapta și 5 în sus', why: 'Primul număr este mereu abscisa, deplasarea orizontală.' },
    { wrong: 'punctul (0; 3) este pe Ox', right: '(0; 3) este pe Oy', why: 'Abscisa 0 înseamnă că nu te deplasezi orizontal.' },
  ],
  exercises: [
    { id: 'ax-abscisa', make: (rng) => { const x = rng.int(1, 7); let y = rng.int(1, 5); if (y === x) y = y === 5 ? 1 : y + 1; return { ...number('<p>Care este abscisa punctului <i>A</i> din desen?</p>', x, `<p><i>A</i>${pair(x, y)}, deci abscisa este ${x}.</p>`, [[y, 'Aceasta este ordonata, citită pe axa verticală.']]), figure: () => planeSketch([{ x, y, name: 'A' }]), hints: ['Abscisa se citește pe axa orizontală.', 'Coboară perpendiculara din A pe Ox.', 'Citește numărul de sub A.'], help: { words: `Abscisa e prima coordonată. O citești pe axa orizontală.`, life: `Pe o hartă, întâi mergi spre dreapta, apoi în sus. Abscisa e drumul spre dreapta.`, steps: [`Abscisa se citește pe axa orizontală.`, `Cobori perpendiculara din A pe Ox.`, `Citești numărul de sub A.`, `Abscisa este ${x}.`] } }; } },
    { id: 'ax-cadran', make: (rng) => { const x = rng.pick([-1, 1]) * rng.int(1, 7); const y = rng.pick([-1, 1]) * rng.int(1, 5); const n = x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3; return { ...number(`<p>În al câtelea cadran este punctul <i>M</i>${pair(x, y)}? Scrie 1, 2, 3 sau 4.</p>`, n, `<p>Abscisa ${x > 0 ? 'pozitivă' : 'negativă'}, ordonata ${y > 0 ? 'pozitivă' : 'negativă'}: cadranul ${['I', 'II', 'III', 'IV'][n - 1]}, deci răspunsul este ${n}.</p>`, [[[0, 1, 4, 3, 2][n], 'Ai numărat cadranele în sensul acelor de ceasornic. Se numără în sens invers.']]), hints: ['Uită-te la semnele coordonatelor.', 'Cadranul I are ambele pozitive.', 'Se numără în sens invers acelor de ceasornic.'], help: { words: `Cadranul depinde de semnele coordonatelor. Cadranele se numără în sens invers acelor de ceasornic.`, life: `Harta are patru colțuri în jurul centrului. Fiecare colț are alte semne.`, steps: [`Abscisa e ${x > 0 ? 'pozitivă' : 'negativă'}.`, `Ordonata e ${y > 0 ? 'pozitivă' : 'negativă'}.`, `Cadranul I are ambele coordonate pozitive.`, `Punctul e în cadranul ${n}.`] } }; } },
    { id: 'ax-simetric', make: (rng) => { const x = rng.int(1, 9); const y = rng.int(1, 9); return { ...number(`<p>Simetricul punctului <i>A</i>(${x}; ${y}) față de axa <i>Ox</i> are ordonata −<i>k</i>. Cât este <i>k</i>?</p>`, y, `<p>Simetricul este <i>A′</i>${pair(x, -y)}, deci k = ${y}.</p>`, [...(x === y ? [] : [[x, 'Ai luat abscisa lui A. Ordonata este a doua coordonată din paranteză.'] as [number, string]]), [-y, 'Ai oglindit față de Oy, nu față de Ox. Așa ordonata nu își schimbă semnul.'] as [number, string]]), hints: ['Oglindește punctul față de axa orizontală.', 'Abscisa rămâne aceeași.', 'Ordonata își schimbă semnul.'], help: { words: `Simetricul față de Ox se obține oglindind punctul peste axa orizontală.`, life: `Te uiți într-o oglindă așezată pe axa Ox. Imaginea e de partea cealaltă.`, steps: [`Abscisa rămâne ${x}.`, `Ordonata își schimbă semnul: ${y} devine −${y}.`, `Simetricul este A′(${x}; −${y}).`, `k = ${y}.`] } }; } },
  ],
  quiz: [
    { id: 'ax-q-axa', make: (rng) => { const k = rng.int(1, 7); return choice(`<p>Unde se află punctul (0; ${k})?</p>`, 'pe axa Oy', [['pe axa Ox', 'Pe Ox ordonata este 0.'], ['în cadranul I', 'În cadrane ambele coordonate sunt diferite de 0.']], 'Abscisa 0: punctul e pe Oy.'); } },
    { id: 'ax-q-origine', make: () => choice('<p>Ce coordonate are originea?</p>', '(0; 0)', [['(1; 1)', 'Originea nu e deplasată pe nicio axă.'], ['(0; 1)', 'Acela e un punct pe Oy.']], 'O(0; 0).') },
    { id: 'ax-q-semn', make: (rng) => { const a = rng.int(1, 7); const b = rng.int(1, 5); return choice(`<p>Care punct este în cadranul III?</p>`, pair(-a, -b), [[pair(a, -b), 'Abscisa pozitivă: cadranul IV.'], [pair(-a, b), 'Ordonata pozitivă: cadranul II.']], 'În cadranul III ambele sunt negative.'); } },
  ],
  lifeScene: treasure,
  links: { needs: [{ chapter: 'date', lesson: 'produsul-cartezian', why: ': coordonatele sunt perechi ordonate.' }], next: [{ chapter: 'date', lesson: 'distanta-dintre-puncte', why: ': cât de departe sunt două puncte.' }] },
};

const distOvs: Ov[] = [
  segOv((p) => [p.A, pt(p.B.x, p.A.y)], 'aux dashed', 'aux'),
  segOv((p) => [pt(p.B.x, p.A.y), p.B], 'aux dashed', 'aux'),
  segOv((p) => [p.A, p.B], 'em-line'),
  textOv((p) => ({ at: pt(Math.abs((p.A.x + p.B.x) / 2 - p.O.x) < 16 ? p.O.x + 22 : (p.A.x + p.B.x) / 2, p.A.y + (p.B.y < p.A.y ? 18 : -10)), t: `${Math.abs(fromSvg(p.B).x - fromSvg(p.A).x) || ''}` }), 'lbl val small'),
  textOv((p) => ({ at: pt(p.B.x + 14, (p.A.y + p.B.y) / 2), t: `${Math.abs(fromSvg(p.B).y - fromSvg(p.A).y) || ''}` }), 'lbl val small'),
  pathOv((p) => (fromSvg(p.A).x === fromSvg(p.B).x || fromSvg(p.A).y === fromSvg(p.B).y ? '' : `M ${p.B.x + (p.A.x < p.B.x ? -9 : 9)} ${p.A.y} v ${p.B.y < p.A.y ? -9 : 9} h ${p.A.x < p.B.x ? 9 : -9}`)),
];

function distFig(a: [number, number], b: [number, number]) {
  return dragFig({
    w: W,
    h: H,
    start: { O: toSvg(0, 0), A: toSvg(...a), B: toSvg(...b) },
    movable: ['A', 'B'],
    noLabel: ['O'],
    drag: (p, name, to) => {
      const c = fromSvg(to);
      return { ...p, [name]: toSvg(c.x, c.y) };
    },
    grid: false,
    overlays: [axesOv, ...distOvs],
    readout: (p) => {
      const A = fromSvg(p.A);
      const B = fromSvg(p.B);
      const d2 = dist2(A, B);
      return [
        { label: 'A și B', value: `${pair(A.x, A.y)} și ${pair(B.x, B.y)}` },
        { label: 'pe orizontală', value: `${Math.abs(B.x - A.x)}` },
        { label: 'pe verticală', value: `${Math.abs(B.y - A.y)}` },
        { label: 'AB', value: `√${d2}${splitSquare(d2).k > 1 ? ` = ${rootText(d2)}` : ''} ≈ ${num(Math.sqrt(d2))}`, em: true },
      ];
    },
    check: () => 'Cele două segmente punctate sunt catetele unui triunghi dreptunghic, iar <i>AB</i> este ipotenuza.',
  });
}

const distProof: ProofDef = {
  intro: 'Formula vine din teorema lui Pitagora.',
  otherLabel: 'cu alte puncte',
  build(variant) {
    const [A, B] = [
      [
        [-3, -1],
        [3, 3],
      ],
      [
        [-4, 3],
        [2, -3],
      ],
      [
        [-2, -4],
        [4, 4],
      ],
    ][variant % 3] as [[number, number], [number, number]];
    const sc = new Scene(W, H, 'distanța dintre două puncte', false);
    drawAxes({ aux: sc.b.layer('aux'), labels: sc.b.layer('labels') });
    const a = toSvg(...A);
    const b = toSvg(...B);
    const c = toSvg(B[0], A[1]);
    for (const [id, q] of [['A', a], ['B', b]] as const) {
      sc.add(id, s('circle', { cx: q.x, cy: q.y, r: 5, class: 'pt' }), 'marks', true);
      sc.add(`${id}n`, text(pt(q.x + (id === 'A' ? -16 : 14), q.y + ((id === 'A') === A[1] < B[1] ? 20 : -12)), id, 'lbl vlbl'), 'labels', true);
    }
    const clearOfAxis = (x: number) => (Math.abs(x - toSvg(0, 0).x) < 16 ? toSvg(0, 0).x + 22 : x);
    const dx = Math.abs(B[0] - A[0]);
    const dy = Math.abs(B[1] - A[1]);
    sc.add('ab', line(a, b, 'em-line'), 'main');
    sc.add('ac', line(a, c, 'ink-line'), 'main');
    sc.add('cb', line(c, b, 'ink-line'), 'main');
    sc.add('C', s('circle', { cx: c.x, cy: c.y, r: 4, class: 'pt' }), 'marks');
    sc.add('Cn', text(pt(c.x + 12, c.y + 16), 'C', 'lbl vlbl'), 'labels');
    sc.add('dx', text(pt(clearOfAxis((a.x + c.x) / 2), a.y + (b.y < a.y ? 18 : -10)), `${dx}`, 'lbl val em'), 'labels');
    sc.add('dy', text(pt(c.x + 16, (c.y + b.y) / 2), `${dy}`, 'lbl val em'), 'labels');
    return {
      scene: sc,
      steps: [
        { text: `Unim punctele <i>A</i>${pair(...A)} și <i>B</i>${pair(...B)}.`, why: 'Distanța dintre două puncte este lungimea segmentului care le unește.', apply: (s2, an) => s2.show(['ab'], an) },
        { text: 'Ducem prin <i>A</i> o paralelă la <i>Ox</i> și prin <i>B</i> o paralelă la <i>Oy</i>. Se întâlnesc în <i>C</i>.', why: 'Axele sunt perpendiculare, deci triunghiul ABC are unghi drept în C.', apply: (s2, an) => s2.show(['ac', 'cb', 'C', 'Cn'], an) },
        { text: `Catetele se citesc din coordonate: ${mm(`AC = ${dx}`)} și ${mm(`CB = ${dy}`)}.`, why: 'Pe un segment paralel cu o axă, lungimea este modulul diferenței coordonatelor.', apply: (s2, an) => s2.show(['dx', 'dy'], an) },
        { text: `Pitagora: ${mm(`AB² = ${dx}² + ${dy}² = ${dx * dx + dy * dy}`)}, deci ${mm(`AB = ${rootText(dx * dx + dy * dy)}`)}.`, why: 'AB este ipotenuza triunghiului dreptunghic ABC.', apply: () => undefined },
      ],
    };
  },
};

const park: LifeScene = {
  title: 'Scurtătura prin parc',
  intro: 'Pe străzi mergi întâi spre est, apoi spre nord. Prin parc mergi drept. Model simplificat: străzile sunt perpendiculare, iar un pătrat de pe hartă are latura de 100 m.',
  mount(host) {
    let e = 4;
    let n = 3;
    const draw = visual(host, {
      h: 240,
      label: 'harta cu drumul pe străzi și drumul prin parc',
      hint: 'mută destinația',
      grid: false,
      controls: [slider('spre est (pătrate)', 1, 8, e, (v) => ((e = v), draw())), slider('spre nord (pătrate)', 1, 6, n, (v) => ((n = v), draw()))],
      render(bd, info) {
        const k = 30;
        const A = pt(60, 210);
        const C = pt(A.x + e * k, A.y);
        const B = pt(C.x, A.y - n * k);
        for (let i = 0; i <= 9; i++) bd.layer('aux').appendChild(line(pt(60 + i * k, 210), pt(60 + i * k, 30), 'plane-grid'));
        for (let j = 0; j <= 6; j++) bd.layer('aux').appendChild(line(pt(60, 210 - j * k), pt(330, 210 - j * k), 'plane-grid'));
        bd.layer('main').append(line(A, C, 'ink-line'), line(C, B, 'ink-line'), line(A, B, 'em-line'));
        for (const [q, name] of [[A, 'tu'], [B, 'școala']] as const) {
          bd.layer('marks').appendChild(s('circle', { cx: q.x, cy: q.y, r: 5, class: 'pt' }));
          bd.layer('labels').appendChild(text(pt(q.x, q.y + (name === 'tu' ? 20 : -10)), name, 'lbl val'));
        }
        const d2 = e * e + n * n;
        info.innerHTML = `Pe străzi: ${(e + n) * 100} m. Prin parc: de ${rootText(d2)} ori latura unui pătrat, adică <b>${approx(Math.sqrt(d2) * 100, 0)} m</b>.`;
      },
    });
  },
};

export const distantaLesson: LessonDef = {
  id: 'distanta-dintre-puncte',
  title: 'Distanța dintre două puncte',
  short: 'AB = √((x₂ − x₁)² + (y₂ − y₁)²)',
  kind: 'full',
  scope: 'puncte într-un reper',
  statement: `<p>${g('distanta-puncte', 'Distanța')} dintre <i>A</i>(<i>x</i>₁; <i>y</i>₁) și <i>B</i>(<i>x</i>₂; <i>y</i>₂) este lungimea segmentului <i>AB</i>.</p>
    <p>Ea se află cu teorema lui Pitagora: pe orizontală mergi |<i>x</i>₂ − <i>x</i>₁|, pe verticală |<i>y</i>₂ − <i>y</i>₁|.</p>`,
  formula: 'AB² = (x₂ − x₁)² + (y₂ − y₁)²',
  margin: { statement: 'După ridicarea la pătrat, semnul diferenței nu mai contează.', pitfalls: 'Scăderea unui număr negativ devine adunare.' },
  explore: { title: 'Trage punctele', intro: 'Trage <i>A</i> și <i>B</i> și compară distanța cu cele două catete punctate.', mount: (host) => host.appendChild(distFig([-3, -1], [3, 3]).el) },
  proof: distProof,
  example: {
    problem: '<p>Află distanța dintre A(−2; 1) și B(4; 5).</p>',
    figure: () => planeSketch([{ x: -2, y: 1, name: 'A' }, { x: 4, y: 5, name: 'B' }], [[0, 1]]),
    steps: [`Diferența absciselor: ${calc('4 − (−2) = 6')}`, `Diferența ordonatelor: ${calc('5 − 1 = 4')}`, `Pitagora: ${calc('AB² = 36 + 16 = 52')}`, `Radical: ${calc('AB = √52 = 2√13')}`],
    why: ['Scăderea lui −2 înseamnă adunarea lui 2.', 'Cât urci de la A la B.', 'Catetele la pătrat, adunate.', '52 = 4 · 13.'],
    answer: `Răspuns: ${mm('2√13')}.`,
  },
  pitfalls: [
    { wrong: '4 − (−2) = 2', right: '4 − (−2) = 6', why: 'Minus în fața unui număr negativ îl face pozitiv.' },
    { wrong: 'AB = 6 + 4 = 10', right: 'AB = √(36 + 16)', why: 'Se adună pătratele, apoi se extrage radicalul. Suma catetelor e drumul pe colț.' },
  ],
  exercises: [
    {
      id: 'dist-intreg',
      make(rng) {
        const [dx, dy, d] = rng.pick([
          [3, 4, 5],
          [4, 3, 5],
          [6, 8, 10],
          [5, 12, 13],
          [8, 6, 10],
          [12, 5, 13],
        ]);
        const x = rng.int(-5, 5);
        const y = rng.int(-5, 5);
        const sx = rng.pick([-1, 1]);
        const sy = rng.pick([-1, 1]);
        const B = pair(x + sx * dx, y + sy * dy);
        return { ...expr(`<p>Află distanța dintre <i>A</i>${pair(x, y)} și <i>B</i>${B}.</p>`, `√((${sx * dx})² + (${sy * dy})²)`, `${d}`, `<p>${mm(`AB² = ${dx}² + ${dy}² = ${d * d}`)}, deci AB = ${d}.</p>`, [[`${dx + dy}`, 'Se adună pătratele, nu lungimile.']], 'any'), hints: ['Află diferența absciselor și a ordonatelor.', `Catetele sunt ${dx} și ${dy}.`, 'Pitagora.'], help: { words: `Distanța dintre două puncte se află cu teorema lui Pitagora. Diferențele coordonatelor sunt catetele.`, life: `Pe o hartă mergi ${dx} spre est și ${dy} spre nord. Distanța în linie dreaptă e ipotenuza.`, steps: [`Diferența absciselor: ${dx}. Diferența ordonatelor: ${dy}.`, `AB² = ${dx}² + ${dy}² = ${d * d}.`, `AB = √${d * d}.`, `AB = ${d}.`] } };
      },
    },
    {
      id: 'dist-radical',
      make(rng) {
        let dx = 0;
        let dy = 0;
        do {
          dx = rng.int(1, 8);
          dy = rng.int(1, 8);
        } while (Number.isInteger(Math.sqrt(dx * dx + dy * dy)));
        const x = rng.int(-4, 4);
        const y = rng.int(-4, 4);
        const d2 = dx * dx + dy * dy;
        return { ...expr(`<p>Află distanța dintre <i>M</i>${pair(x, y)} și <i>N</i>${pair(x + dx, y - dy)}. Scrie cât mai simplu.</p>`, `√(${dx}² + ${dy}²)`, rootText(d2), `<p>${mm(`MN = √(${dx * dx} + ${dy * dy}) = ${rootText(d2)}`)}</p>`, [[`${d2}`, 'Ai aflat pătratul distanței. Extrage și radicalul.'], [`${dx + dy}`, 'Se adună pătratele.']]), hints: ['Catetele sunt diferențele coordonatelor.', `MN² = ${d2}.`, 'Scoate factorii de sub radical, dacă se poate.'], help: { words: `Diferențele coordonatelor sunt catetele unui triunghi dreptunghic. Distanța e ipotenuza.`, life: `Pe o hartă mergi ${dx} spre est și ${dy} spre sud. Distanța în linie dreaptă nu e întreagă.`, steps: [`Catetele sunt ${dx} și ${dy}.`, `MN² = ${dx * dx} + ${dy * dy} = ${d2}.`, `MN = √${d2}.`, rootText(d2) === `√${d2}` ? `${d2} nu are factori pătrați, deci rămâne √${d2}.` : `Scoți factorii pătrați: ${rootText(d2)}.`] } };
      },
    },
    {
      id: 'dist-orizontala',
      make(rng) {
        const x1 = rng.int(-9, -1);
        const x2 = rng.int(1, 9);
        const y = rng.int(-5, 5);
        return { ...expr(`<p>Cât este distanța dintre <i>C</i>${pair(x1, y)} și <i>D</i>${pair(x2, y)}?</p>`, `${x2} - (${x1})`, `${x2 - x1}`, `<p>Ordonatele sunt egale, deci CD = ${mm(`|${x2} − (${x1})| = ${x2 - x1}`)}.</p>`, [...(x2 + x1 === x2 - x1 ? [] : ([[`${x2 + x1}`, 'Scăderea unui număr negativ înseamnă adunare.']] as [string, string][]))], 'any'), hints: ['Punctele sunt pe aceeași orizontală.', 'Distanța e diferența absciselor.', 'Atenție la semnul minus.'], help: { words: `Punctele sunt pe aceeași orizontală. Distanța e diferența absciselor.`, life: `Doi copii pe aceeași stradă. Distanța e câți pași îi despart.`, steps: [`Ordonatele sunt egale: ${num(y)}.`, `Distanța = ${x2 < 0 ? `−${-x2}` : x2} − (${x1 < 0 ? `−${-x1}` : x1}).`, `Minus cu minus dă plus: ${x2} + ${-x1}.`, `Distanța este ${x2 - x1}.`] } };
      },
    },
  ],
  quiz: [
    { id: 'dist-q-origine', make: (rng) => { const [a, b, c] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return expr(`<p>Distanța de la origine la <i>P</i>(${a}; ${b}) este:</p>`, `√(${a}² + ${b}²)`, `${c}`, `<p>${mm(`√(${a * a} + ${b * b}) = ${c}`)}</p>`, [[`${a + b}`, 'Pitagora, nu sumă.']], 'any'); } },
    { id: 'dist-q-verticala', make: (rng) => { const a = rng.int(1, 5); const b = rng.int(1, 5); return number(`<p>Distanța dintre (2; −${a}) și (2; ${b}) este:</p>`, a + b, `<p>Abscisele sunt egale: ${b} − (−${a}) = ${a + b}.</p>`, [[Math.abs(b - a), 'Punctele sunt de o parte și de alta a axei Ox.']]); } },
    { id: 'dist-q-formula', make: () => choice('<p>Pentru A(1; 2) și B(4; 6), care calcul dă AB?</p>', '√(3² + 4²)', [['3 + 4', 'Aceasta e suma catetelor.'], ['√(5² + 8²)', 'Se scad coordonatele, nu se adună.']], 'Diferențele sunt 3 și 4.') },
  ],
  lifeScene: park,
  links: { needs: [{ chapter: 'triunghi', lesson: 'teorema-lui-pitagora', why: ': formula vine din ea.' }, { chapter: 'date', lesson: 'sistemul-de-axe', why: ': coordonatele.' }] },
};
