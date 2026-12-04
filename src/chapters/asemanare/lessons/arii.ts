// Raportul ariilor a două triunghiuri asemenea: pătratul raportului de asemănare.
import type { LessonDef, ProofDef, ExerciseGen, QuestionGen } from '../../../core/types';
import { PolyScene } from '../../../core/polyscene';
import { line, polygon } from '../../../core/svg';
import { pt, lerp } from '../../../core/geometry';
import { sketchFig } from '../../../core/sketchfig';
import { num, cuNumar } from '../../../core/format';
import { g } from '../../../core/glossary';
import { slider, visual } from '../../numere-reale/kit';
import { calc, numQ, ex, choiceQ, link, ratioText, gcd } from '../kit';

const proof: ProofDef = {
  hypothesis: `ΔABC ∼ ΔDEF, cu raportul de asemănare k; AM ⊥ BC, DN ⊥ EF.`,
  conclusion: `𝒜(ABC)/𝒜(DEF) = k².`,
  academic: [
    {
      title: 'Raportul ariilor',
      teorema: `Raportul ariilor a două triunghiuri asemenea este pătratul raportului de asemănare.`,
      ipoteza: `ΔABC ∼ ΔDEF cu AB/DE = BC/EF = CA/FD = k; AM ⊥ BC, DN ⊥ EF (M ∈ BC, N ∈ EF).`,
      concluzie: `𝒜(ABC) : 𝒜(DEF) = k².`,
      pasi: [
        `ΔABM și ΔDEN au ∢M ≡ ∢N = 90° și ∢ABM ≡ ∢DEN. Ele sunt ∢B și ∢E sau suplementele lor, după cum M cade pe semidreapta [BC sau în afara ei; suplementele unor unghiuri congruente sunt congruente. Deci ΔABM ∼ ΔDEN (UU).`,
        `Rezultă AM/DN = AB/DE = k.`,
        `𝒜(ABC) = (BC · AM) : 2 și 𝒜(DEF) = (EF · DN) : 2.`,
        `𝒜(ABC) : 𝒜(DEF) = (BC · AM)/(EF · DN) = (BC/EF) · (AM/DN) = k · k = k². ∎`,
        `Dacă ∢B = ∢E = 90°, atunci M = B, N = E, AM = AB, DN = DE și raportul înălțimilor e tot k.`,
      ],
    },
  ],
  intro: 'Comparăm și bazele, și înălțimile celor două triunghiuri.',
  otherLabel: 'pe alt desen',
  build(variant) {
    const r = [0.5, 0.6, 0.4][variant % 3];
    const B = pt(18, 235);
    const C = pt(188, 235);
    const A = pt(75, 85);
    const E = pt(254, 235);
    const F = pt(E.x + r * (C.x - B.x), 235);
    const D = pt(E.x + r * (A.x - B.x), E.y + r * (A.y - B.y));
    const M = pt(A.x, B.y);
    const N = pt(D.x, E.y);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'raportul ariilor a două triunghiuri asemenea' });
    P.poly('DEF', [D, E, F], 'trap');
    const away = pt((D.x + E.x + F.x) / 3, (D.y + E.y + F.y) / 3);
    P.point('D', D, 'D', away, 15).point('E', E, 'E', away, 15).point('F', F, 'F', away, 15);
    P.seg('AM', A, M, 'aux dashed', 'aux').seg('DN', D, N, 'aux dashed', 'aux');
    P.point('M', M, 'M', A, 15).point('N', N, 'N', D, 15);
    P.right('rM', M, A, C).right('rN', N, D, F);
    P.fill('f1', [A, B, M], 'fill-piece blue').fill('f2', [D, E, N], 'fill-piece blue');
    P.arc('aB', B, A, C, 16).arc('aE', E, D, F, 12);
    P.label('k', pt(200, 40), 'AB : DE = BC : EF = k', 'lbl val');
    P.label('form', pt(200, 270), 'Aria(ABC) : Aria(DEF) = k · k', 'lbl hand-lbl em');
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Δ<i>ABC</i> ∼ Δ<i>DEF</i>, cu raportul de asemănare <i>k</i>: <i>AB</i>/<i>DE</i> = <i>BC</i>/<i>EF</i> = <i>k</i>.',
          why: 'Din asemănare, toate laturile omoloage au același raport.',
          apply: (s, a) => s.show(['DEF', 'D-dot', 'D-lbl', 'E-dot', 'E-lbl', 'F-dot', 'F-lbl', 'k'], a),
        },
        {
          text: 'Ducem înălțimile corespunzătoare: <i>AM</i> ⊥ <i>BC</i> și <i>DN</i> ⊥ <i>EF</i>.',
          why: 'Aria se calculează cu o latură și înălțimea dusă pe ea.',
          apply: (s, a) => s.show(['AM', 'DN', 'M-dot', 'M-lbl', 'N-dot', 'N-lbl', 'rM', 'rN'], a),
        },
        {
          text: 'Δ<i>ABM</i> ∼ Δ<i>DEN</i>, deci <i>AM</i>/<i>DN</i> = <i>AB</i>/<i>DE</i> = <i>k</i>. Și înălțimile au raportul <i>k</i>.',
          why: 'Criteriul UU: unghiurile din M și N sunt drepte, iar ∢B = ∢E din asemănare. Dacă ∢B e obtuz, M cade pe prelungirea lui BC, dar unghiurile din B și E ale triunghiurilor mici rămân egale.',
          apply: (s, a) => s.show(['f1', 'f2', 'aB', 'aE'], a),
        },
        {
          text: 'Ariile sunt <i>BC</i> · <i>AM</i> : 2 și <i>EF</i> · <i>DN</i> : 2.',
          why: 'Formula ariei triunghiului: bază ori înălțime, împărțit la 2.',
          apply: () => undefined,
        },
        {
          text: 'Împărțim cele două arii. Împărțirea la 2 se simplifică și rămâne (<i>BC</i>/<i>EF</i>) · (<i>AM</i>/<i>DN</i>) = <i>k</i> · <i>k</i>. Deci <b>raportul ariilor este <i>k</i>²</b>.',
          why: 'BC/EF = k din pasul 1, iar AM/DN = k din pasul 3.',
          apply: (s, a) => s.show(['form'], a),
        },
      ],
    };
  },
};

/** Două triunghiuri asemenea, unul lângă altul, cu o latură scrisă pe fiecare. */
const twins = (big: string, small: string) =>
  sketchFig({
    pts: { A: pt(2, 5), B: pt(0, 0), C: pt(6, 0), D: pt(9.2, 3), E: pt(8, 0), F: pt(11.6, 0) },
    shape: ['A', 'B', 'C'],
    segs: [
      { a: 'D', b: 'E', cls: 'ink-line' },
      { a: 'E', b: 'F', cls: 'ink-line' },
      { a: 'F', b: 'D', cls: 'ink-line' },
    ],
    notes: [
      { at: pt(3, -0.6), t: big },
      { at: pt(9.8, -0.6), t: small },
    ],
  });

/** Două numere diferite, prime între ele, cu p > q: raportul de asemănare p/q. */
function ratio(rng: Parameters<QuestionGen['make']>[0]): [number, number] {
  const pairs: [number, number][] = [];
  for (let q = 2; q <= 5; q++) for (let p = q + 1; p <= 7; p++) if (gcd(p, q) === 1) pairs.push([p, q]);
  return rng.pick(pairs);
}

const exercises: ExerciseGen[] = [
  {
    id: 'ar-aria',
    make(rng) {
      const [p, q] = ratio(rng);
      const u = rng.int(1, 3);
      const m = rng.int(2, 6);
      const big = p * p * m;
      return ex(
        {
          ...numQ(
            `<p>Δ<i>ABC</i> ∼ Δ<i>DEF</i>, <i>AB</i> = ${p * u} cm, <i>DE</i> = ${q * u} cm, iar aria triunghiului <i>DEF</i> este ${q * q * m} cm². Cât este aria triunghiului <i>ABC</i>?</p>`,
            big,
            `<p>${calc(`k = ${u > 1 ? `${p * u}/${q * u} = ` : ''}${p}/${q}`)}<br>${calc(`Aria = ${q * q * m} · ${p * p}/${q * q} = ${big} cm²`)}</p>`,
            [[p * q * m, 'Ai înmulțit cu raportul laturilor. Aria se înmulțește cu pătratul lui.']],
            'cm²',
            () => twins(`${p * u} cm`, `${q * u} cm`),
          ),
        },
        'Află raportul de asemănare din laturile date.',
        `k = ${p}/${q}. Aria se înmulțește cu k².`,
        `Aria = ${q * q * m} · ${p * p} : ${q * q}.`,
        { words: `La triunghiuri asemenea, aria se înmulțește cu pătratul raportului de asemănare.`, life: `O poză e mărită pe fiecare latură. Pe hârtie acoperă mult mai mult loc.`, steps: [`Raportul laturilor: k = ${p}/${q}.`, `Raportul ariilor: k² = ${p * p}/${q * q}.`, `Aria = ${q * q * m} · ${p * p} : ${q * q}.`, `Aria este ${big} cm².`] },
      );
    },
  },
  {
    id: 'ar-latura',
    make(rng) {
      const [p, q] = ratio(rng);
      const u = rng.int(1, 4);
      const m = rng.int(1, 4);
      return ex(
        numQ(
          `<p>Două triunghiuri asemenea au ariile ${p * p * m} cm² și ${q * q * m} cm². O latură a celui mic are ${q * u} cm. Cât are latura omoloagă din cel mare?</p>`,
          p * u,
          `<p>${calc(`k² = ${m > 1 ? `${p * p * m}/${q * q * m} = ` : ''}${p * p}/${q * q}, deci k = ${p}/${q}`)}<br>${calc(`${q * u} · ${p}/${q} = ${p * u} cm`)}</p>`,
          [[(q * u * p * p) / (q * q), 'Raportul ariilor este k². Pentru laturi îți trebuie k, adică radicalul lui.']],
        ),
        `Scrie raportul ariilor, în ordinea în care sunt date: ${p * p * m}/${q * q * m}.`,
        `k² = ${p * p}/${q * q}, deci k = ${p}/${q}.`,
        `Latura = ${q * u} · ${p} : ${q}.`,
        { words: `Raportul ariilor e k². Pentru laturi ai nevoie de k.`, life: `Două fotografii, una mai mare. Știi cât acoperă fiecare pe hârtie. Din asta afli de câte ori e mai lungă fiecare latură.`, steps: [`Raportul ariilor: ${p * p * m}/${q * q * m} = ${p * p}/${q * q}.`, `k = ${p}/${q}.`, `Latura = ${q * u} · ${p} : ${q}.`, `Latura mare are ${p * u} cm.`] },
      );
    },
  },
  {
    id: 'ar-perimetru',
    make(rng) {
      const [p, q] = ratio(rng);
      const u = rng.int(3, 8);
      const m = rng.int(1, 5);
      return ex(
        numQ(
          `<p>Două triunghiuri asemenea au perimetrele ${p * u} cm și ${q * u} cm. Aria celui mic este ${q * q * m} cm². Cât este aria celui mare?</p>`,
          p * p * m,
          `<p>Perimetrele au raportul de asemănare: ${calc(`k = ${p}/${q}`)}<br>${calc(`Aria = ${q * q * m} · ${p * p}/${q * q} = ${p * p * m} cm²`)}</p>`,
          [[p * q * m, 'Perimetrele au raportul k, dar ariile au raportul k².']],
          'cm²',
        ),
        'Ce raport au perimetrele a două triunghiuri asemenea?',
        `Perimetrele dau k = ${p}/${q}.`,
        `Aria = ${q * q * m} · ${p * p} : ${q * q}.`,
        { words: `Perimetrele au raportul k. Ariile au raportul k².`, life: `Dacă dublezi laturile unui teren, gardul se dublează, dar suprafața se împătrește.`, steps: [`Raportul perimetrelor: k = ${p}/${q}.`, `Raportul ariilor: k² = ${p * p}/${q * q}.`, `Aria = ${q * q * m} · ${p * p} : ${q * q}.`, `Aria celui mare este ${p * p * m} cm².`] },
      );
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'ar-q-ori',
    make(rng) {
      const k = rng.int(3, 9);
      return numQ(
        `<p>Toate laturile unui triunghi se măresc de ${k} ori. De câte ori crește aria?</p>`,
        k * k,
        `<p>Raportul ariilor este pătratul raportului de asemănare: ${calc(`${k}² = ${k * k}`)}</p>`,
        [
          [k, `De ${k} ori cresc laturile și perimetrul. Aria crește cu pătratul.`],
          [2 * k, 'Pătratul lui k înseamnă k · k, nu 2 · k.'],
        ],
        '',
      );
    },
  },
  {
    id: 'ar-q-raport',
    make(rng) {
      const [p, q] = ratio(rng);
      return choiceQ(
        `<p>Raportul de asemănare a două triunghiuri este ${q}/${p}. Care este raportul ariilor lor, în aceeași ordine?</p>`,
        `${q * q}/${p * p}`,
        [
          [ratioText(q, p), 'Acesta e raportul laturilor și al perimetrelor.'],
          [`${q * q}/${p}`, 'Ai ridicat la pătrat doar numărătorul. Se ridică ambii termeni.'],
        ],
        `(${q}/${p})² = ${q * q}/${p * p}.`,
      );
    },
  },
  {
    id: 'ar-q-invers',
    make(rng) {
      const n = rng.int(3, 8);
      return numQ(
        `<p>Un triunghi are aria de ${cuNumar(n * n, 'ori')} mai mare decât un triunghi asemenea cu el. De câte ori sunt mai lungi laturile lui?</p>`,
        n,
        `<p>${calc(`k² = ${n * n}, deci k = ${n}`)}</p>`,
        [[n * n, 'De atâtea ori e mai mare aria. Pentru laturi ia radicalul.']],
        '',
      );
    },
  },
];

export const ariiLesson: LessonDef = {
  id: 'raportul-ariilor',
  title: 'Raportul ariilor a două triunghiuri asemenea',
  short: 'raportul ariilor este k²',
  kind: 'full',
  scope: 'doar la triunghiuri asemenea',
  statement: `<p>Dacă două triunghiuri sunt asemenea, cu raportul de asemănare <i>k</i>, atunci ${g('raport-arii', 'raportul ariilor')} lor este <b>pătratul raportului de asemănare</b>.</p>
    <p>Pentru Δ<i>ABC</i> ∼ Δ<i>DEF</i> și <i>k</i> = <i>AB</i>/<i>DE</i>, aria triunghiului <i>ABC</i> împărțită la aria triunghiului <i>DEF</i> este <i>k</i>².</p>
    <p>Perimetrele au raportul <i>k</i>, nu <i>k</i>².</p>`,
  formula: 'Aria(ABC) : Aria(DEF) = k²',
  margin: {
    statement: 'Laturi de 3 ori mai lungi dau o arie de 9 ori mai mare.',
    explore: 'Numără triunghiurile mici din desenul mare.',
    pitfalls: 'Perimetrul se înmulțește cu k, aria cu k².',
  },
  explore: {
    title: 'Câte triunghiuri mici încap',
    intro: 'Schimbă raportul de asemănare: 2, 3 sau 4. Triunghiul mare se împarte în <i>k</i> · <i>k</i> triunghiuri egale cu cel mic, unele așezate cu vârful în jos.',
    mount(host) {
      let k = 3;
      const draw = visual(host, {
        h: 240,
        label: 'un triunghi mic și unul mare, împărțit în triunghiuri egale cu cel mic',
        hint: 'schimbă raportul',
        grid: false,
        controls: [slider('raportul de asemănare', 2, 4, k, (v) => ((k = v), draw()), num, 1)],
        render(bd, info) {
          const u = 48; // baza triunghiului mic
          const shift = pt(15, -44); // de la colțul din stânga jos până la vârf
          const tri = (x: number, f: number) => {
            const B = pt(x, 232);
            return { A: pt(B.x + shift.x * f, B.y + shift.y * f), B, C: pt(B.x + u * f, 232) };
          };
          const small = tri(18, 1);
          const big = tri(110, k);
          bd.layer('fill').append(polygon([small.A, small.B, small.C], 'fill-piece blue'));
          bd.layer('main').append(polygon([small.A, small.B, small.C], 'ink-line no-fill'), polygon([big.A, big.B, big.C], 'trap'));
          const { A, B, C } = big;
          for (let i = 1; i < k; i++)
            for (const [o, x, y] of [[A, B, C], [B, A, C], [C, A, B]] as const) bd.layer('aux').appendChild(line(lerp(o, x, i / k), lerp(o, y, i / k), 'aux'));
          info.innerHTML = `Laturile și perimetrul: de <b>${num(k)}</b> ori cât la cel mic. Aria: de <b>${num(k * k)}</b> ori cât la cel mic, pentru că încap ${num(k)} · ${num(k)} triunghiuri mici.`;
        },
      });
    },
  },
  proof,
  example: {
    problem: '<p>Δ<i>ABC</i> ∼ Δ<i>DEF</i>, <i>AB</i> = 6 cm, <i>DE</i> = 4 cm, iar aria triunghiului <i>DEF</i> este 20 cm². Află aria triunghiului <i>ABC</i>.</p>',
    figure: () => twins('6 cm', '4 cm'),
    steps: [`${calc('k = AB/DE = 6/4 = 3/2')}`, `Raportul ariilor: ${calc('k² = 9/4')}`, `${calc('Aria(ABC) = 20 · 9 : 4 = 45 cm²')}`],
    why: ['Raportul de asemănare se ia din două laturi omoloage.', 'Raportul ariilor este pătratul raportului de asemănare.', 'Aria(ABC) : Aria(DEF) = 9/4, iar Aria(DEF) = 20, deci Aria(ABC) = 20 · 9/4.'],
    answer: 'Răspuns: <span class="mono">45 cm²</span>.',
  },
  pitfalls: [
    {
      wrong: 'Raportul de asemănare este 3, deci și aria este de 3 ori mai mare.',
      why: 'Aria se calculează cu baza și înălțimea, iar amândouă cresc de 3 ori.',
      right: 'Aria este de 3 · 3 = 9 ori mai mare.',
    },
    {
      wrong: 'Ariile au raportul 16/25, deci și laturile au raportul 16/25.',
      why: 'Raportul ariilor este pătratul raportului laturilor.',
      right: 'Laturile au raportul 4/5, pentru că (4/5)² = 16/25.',
    },
    {
      wrong: 'Perimetrul celui mare este dublu, deci și aria lui este dublă.',
      why: 'Raportul perimetrelor este chiar raportul de asemănare, k = 2. Ariile au raportul k² = 2 · 2 = 4.',
      right: 'Aria este de 4 ori mai mare.',
    },
  ],
  exercises,
  quiz,
  links: {
    needs: [link('criterii-de-asemanare', ': criteriul UU intră în demonstrație.'), link('aria-triunghiului', ': formula ariei.', 'triunghi')],
    next: [link('teorema-inaltimii', ': alte triunghiuri asemenea, în triunghiul dreptunghic.', 'relatii-metrice')],
  },
};
