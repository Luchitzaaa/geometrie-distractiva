import type { LessonDef, ProofDef } from '../../../core/types';
import { Scene } from '../../../core/scene';
import { line, polygon, text } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { g } from '../../../core/glossary';
import { mm, calc, number, choice, slider, visual, square } from '../kit';

const proof: ProofDef = {
  hypothesis: `n număr natural.`,
  conclusion: `√(n²) = n.`,
  academic: [
    {
      title: 'Radicalul unui pătrat perfect',
      teorema: `Pentru orice număr natural n, √(n²) = n.`,
      ipoteza: `n ∈ ℕ.`,
      concluzie: `√(n²) = n.`,
      pasi: [
        `n ≥ 0, iar pătratul lui n este chiar n².`,
        `√(n²) este singurul număr x ≥ 0 cu x² = n². Cum n ≥ 0 are pătratul n², rezultă √(n²) = n. ∎`,
      ],
    },
  ],
  intro: 'Numărăm pătrățelele unui pătrat cu latura n.',
  otherLabel: 'cu alt pătrat',
  build(variant) {
    const n = [4, 5, 3, 6][variant % 4];
    const sc = new Scene(400, 280, 'pătrat de n pe n pătrățele');
    const S = 200;
    const c = S / n;
    const x0 = 100;
    const y0 = 30;
    sc.add('big', polygon([pt(x0, y0), pt(x0 + S, y0), pt(x0 + S, y0 + S), pt(x0, y0 + S)], 'trap'), 'main', true);
    const cuts: string[] = [];
    for (let i = 1; i < n; i++) {
      sc.add(`v${i}`, line(pt(x0 + i * c, y0), pt(x0 + i * c, y0 + S), 'aux dashed'), 'aux');
      sc.add(`h${i}`, line(pt(x0, y0 + i * c), pt(x0 + S, y0 + i * c), 'aux dashed'), 'aux');
      cuts.push(`v${i}`, `h${i}`);
    }
    sc.add('side', line(pt(x0, y0 + S + 14), pt(x0 + S, y0 + S + 14), 'em-line'), 'main');
    sc.add('sideL', text(pt(x0 + S / 2, y0 + S + 36), `latura ${n}`, 'lbl val em'), 'labels');
    sc.add('area', text(pt(x0 + S / 2, y0 - 10), `aria ${n} · ${n} = ${n * n}`, 'lbl val'), 'labels');
    sc.add('res', text(pt(x0 + S + 48, y0 + S / 2), `√${n * n} = ${n}`, 'lbl hand-lbl em'), 'labels');
    return {
      scene: sc,
      steps: [
        { text: `Un pătrat cu latura ${n} se taie în ${n} rânduri și ${n} coloane de pătrățele.`, why: 'Latura de n unități se împarte în n bucăți de câte o unitate, pe fiecare direcție.', apply: (s, a) => s.show(cuts, a) },
        { text: `Aria lui este numărul de pătrățele: ${mm(`${n}·${n} = ${n * n}`)}.`, why: 'Aria unui pătrat este latura înmulțită cu latura, adică n².', apply: (s, a) => s.show(['area'], a) },
        { text: `Latura pătratului cu aria ${n * n} este ${n}.`, why: 'Radicalul caută latura, când cunoști aria.', apply: (s, a) => s.show(['side', 'sideL'], a) },
        { text: `Scriem ${mm(`√${n * n} = ${n}`)}, și în general ${mm('√(n²) = n')} pentru n natural.`, why: 'n este pozitiv sau zero și ridicat la pătrat dă n², exact definiția radicalului.', apply: (s, a) => s.show(['res'], a) },
      ],
    };
  },
};

export const patrateLesson: LessonDef = {
  id: 'radical-din-patrat-perfect',
  title: 'Rădăcina pătrată a unui pătrat perfect',
  short: '√(n²) = n',
  kind: 'full',
  scope: 'n număr natural',
  statement: `<p>Un ${g('patrat-perfect', 'pătrat perfect')} este un număr de forma <i>n</i>², cu <i>n</i> natural.</p>
    <p>${g('radical', 'Radicalul')} lui este chiar <i>n</i>: ${mm('√(n²) = n')}. De exemplu, ${mm('√49 = 7')}.</p>
    <p>Pentru numere mari, descompui în factori primi: dacă fiecare factor prim apare de un număr par de ori, numărul e pătrat perfect.</p>`,
  formula: mm('√(n²) = n'),
  margin: { statement: 'Ține minte primele pătrate perfecte, ca pe tabla înmulțirii.', pitfalls: 'Radicalul nu înseamnă „jumătate”.' },
  explore: {
    title: 'Pătratul de n pe n',
    intro: 'Mută <i>n</i> și numără: latura este radicalul ariei.',
    mount(host) {
      let n = 5;
      const draw = visual(host, {
        h: 250,
        label: 'pătrat de n pe n pătrățele',
        hint: 'mută n',
        controls: [slider('n', 1, 12, n, (v) => ((n = v), draw()))],
        render(bd, info) {
          const c = Math.min(24, 200 / n);
          square(bd, 100, 225, c * n);
          for (let i = 1; i < n; i++) {
            bd.layer('aux').append(line(pt(100 + i * c, 225), pt(100 + i * c, 225 - c * n), 'aux dashed'), line(pt(100, 225 - i * c), pt(100 + c * n, 225 - i * c), 'aux dashed'));
          }
          bd.layer('labels').append(text(pt(100 + (c * n) / 2, 244), `${n}`, 'lbl val em'));
          info.innerHTML = `Aria: ${mm(`${n}² = ${n * n}`)} ${n === 1 ? 'pătrățel' : `${n * n >= 20 ? 'de ' : ''}pătrățele`}. Latura: ${mm(`√${n * n} = ${n}`)}.`;
        },
      });
    },
  },
  proof,
  example: {
    problem: `<p>Calculează ${mm('√1296')} folosind descompunerea în factori.</p>`,
    steps: [`Descompunem: ${calc('1296 = 16·81')}`, `Fiecare factor e un pătrat: ${calc('16 = 4², 81 = 9²')}`, `Așadar ${calc('1296 = (4·9)² = 36²')}`, `Radicalul e baza pătratului: ${calc('√1296 = 36')}`],
    why: [
      'Descompunerea în factori mai mici face pătratele ușor de văzut.',
      'Recunoaștem pătratele perfecte din tabla lor, fără calcul lung.',
      'Un produs de pătrate este pătratul produsului: 4² · 9² = (4 · 9)².',
      'Din definiție, radicalul lui n² este n.',
    ],
    answer: 'Răspuns: <span class="mono">36</span>.',
  },
  pitfalls: [
    { wrong: mm('√16 = 8'), right: mm('√16 = 4'), why: 'Radicalul nu e jumătatea. Cauți numărul care înmulțit cu el însuși dă 16.' },
    { wrong: mm('√(25 + 144) = 5 + 12'), right: mm('√169 = 13'), why: 'Radicalul nu se desface pe adunare. Întâi aduni.' },
  ],
  exercises: [
    {
      id: 'pp-calc',
      make(rng) {
        const n = rng.int(11, 40);
        return { ...number(`<p>Calculează ${mm(`√${n * n}`)}.</p>`, n, `<p>${mm(`${n}·${n} = ${n * n}`)}, deci ${mm(`√${n * n} = ${n}`)}.</p>`, [[(n * n) / 2, 'Radicalul nu e jumătatea numărului.'], [n * n, 'Ai lăsat numărul de sub radical.']]), hints: ['Cauți numărul care ridicat la pătrat dă numărul de sub radical.', `Încearcă numere între ${n - 3} și ${n + 3}.`, `Ultima cifră a răspunsului: pătratul ei se termină în ${(n * n) % 10}.`], help: { words: `Radicalul lui ${n * n} e numărul care, ridicat la pătrat, dă ${n * n}.`, life: `Un teren pătrat are aria ${n * n} m². Latura lui e radicalul ariei.`, steps: [`Cauți un număr cu pătratul ${n * n}.`, `Încearcă numere între ${n - 3} și ${n + 3}.`, `${n} · ${n} = ${n * n}.`, `√${n * n} = ${n}.`] } };
      },
    },
    {
      id: 'pp-produs',
      make(rng) {
        const a = rng.int(2, 9);
        const b = rng.int(2, 9);
        return { ...number(`<p>Calculează ${mm(`√(${a * a}·${b * b})`)}.</p>`, a * b, `<p>${mm(`√(${a * a}·${b * b}) = ${a}·${b} = ${a * b}`)}</p>`, [[a + b, 'Radicalii factorilor se înmulțesc, nu se adună.'], [a * a * b * b, 'Ai calculat numărul de sub radical, dar n-ai mai scos radicalul.']]), hints: ['Radicalul unui produs de pătrate se desface în produs.', `√${a * a} = ?`, `Înmulțește ${a} cu ${b}.`], help: { words: `Radicalul unui produs de pătrate e produsul radicalilor.`, life: `Un teren pătrat are aria ${a * a * b * b} m². Latura lui e ${a} · ${b} metri.`, steps: [`√${a * a} = ${a} și √${b * b} = ${b}.`, `Radicalul produsului = produsul radicalilor.`, `${a} · ${b}.`, `Rezultatul este ${a * b}.`] } };
      },
    },
    {
      id: 'pp-latura',
      make(rng) {
        const l = rng.int(6, 30);
        return { ...number(`<p>Un teren pătrat are aria ${l * l} m². Cât are latura?</p>`, l, `<p>Latura este ${mm(`√${l * l} = ${l}`)} m.</p>`, [[(l * l) / 4, 'Împărțirea la 4 ar ajuta dacă ai avea perimetrul, nu aria.']], 'm'), hints: ['Aria pătratului = latura · latura.', 'Latura este radicalul ariei.', `Caută numărul cu pătratul ${l * l}.`], help: { words: `Aria pătratului = latura · latura. Latura e radicalul ariei.`, life: `Pui un gard în jurul unui teren pătrat de ${l * l} m². Afli cât are fiecare latură.`, steps: [`Aria = l · l = ${l * l}.`, `Cauți numărul cu pătratul ${l * l}.`, `${l} · ${l} = ${l * l}.`, `Latura are ${l} m.`] } };
      },
    },
  ],
  quiz: [
    { id: 'pp-q-calc', make: (rng) => { const n = rng.int(2, 20); return number(`<p>Cât este ${mm(`√${n * n}`)}?</p>`, n, `<p>${n} · ${n} = ${n * n}.</p>`, [[(n * n) / 2, `Ai împărțit ${n * n} la 2. Radicalul nu înseamnă jumătate.`]]); } },
    { id: 'pp-q-care', make: (rng) => { const n = rng.int(5, 14); const bad = [n * n + 1, n * n + 2 * n, n * n - 2]; return choice('<p>Care număr este pătrat perfect?</p>', `${n * n}`, bad.map((b) => [`${b}`, `${b} stă între două pătrate consecutive, deci nu e pătrat perfect.`] as [string, string]), `${n * n} = ${n} · ${n}.`); } },
    { id: 'pp-q-unu', make: () => number(`<p>Cât este ${mm('√1')}?</p>`, 1, '<p>1 · 1 = 1.</p>', [[0.5, 'Radicalul nu e jumătatea.']]) },
  ],
  links: {
    needs: [{ chapter: 'dreptunghi-patrat', lesson: 'patratul', why: ': aria pătratului e latura la pătrat.' }],
    next: [{ chapter: 'numere-reale', lesson: 'numere-irationale', why: ': ce faci când numărul nu e pătrat perfect.' }, { chapter: 'numere-reale', lesson: 'scoaterea-factorilor', why: ': pătratele perfecte ies de sub radical.' }],
  },
};
