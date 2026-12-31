import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, rightOv, BOUNDS } from '../../../core/dragfig';
import { PolyScene, tr } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, snap, clamp } from '../../../core/geometry';
import { SQUARE, num } from '../../../core/format';
import { calc, lenCm, cmText, scaledTriple } from '../../common';
import { ipotenuza, cateta } from '../formulas';
import { figPitIso, figPitRelatie, rightFig } from '../figs';

const SHAPES: [number, number][] = [
  [80, 120],
  [60, 140],
  [100, 100],
  [70, 130],
];

const proof: ProofDef = {
  intro: 'O demonstrație fără calcule: mutăm patru triunghiuri într-un pătrat și comparăm ce rămâne liber.',
  hypothesis: 'Un triunghi dreptunghic cu catetele <i>a</i>, <i>b</i> și ipotenuza <i>c</i>. Demonstrația folosește patru copii ale triunghiului.',
  conclusion: '<i>c</i>² = <i>a</i>² + <i>b</i>².',
  academic: [
    {
      title: 'Teorema lui Pitagora',
      teorema: 'Într-un triunghi dreptunghic, pătratul ipotenuzei este egal cu suma pătratelor catetelor.',
      ipoteza: 'Δ<i>ABC</i>, m(∢<i>A</i>) = 90°; <i>AB</i> = <i>a</i>, <i>AC</i> = <i>b</i> (catete), <i>BC</i> = <i>c</i> (ipotenuză).',
      concluzie: '<i>c</i>² = <i>a</i>² + <i>b</i>².',
      pasi: [
        'Construim un pătrat de latură <i>a</i> + <i>b</i>. Aria lui este (<i>a</i> + <i>b</i>)². Ținem minte că aria unui triunghi dreptunghic este <i>ab</i> : 2 (jumătate din dreptunghiul cu aceleași catete).',
        '<i>Așezarea 1.</i> Pe fiecare latură a pătratului marcăm, în sensul acelor de ceasornic, un punct la distanța <i>a</i> de colț. Unind punctele obținem patru triunghiuri dreptunghice congruente (L.U.L.), cu catetele <i>a</i> și <i>b</i>, și un patrulater interior cu laturile de lungime <i>c</i> (ipotenuzele, congruente).',
        'Într-un punct marcat, unghiul patrulaterului se află între două triunghiuri vecine. Unul are acolo unghiul opus catetei <i>b</i>, celălalt unghiul opus catetei <i>a</i>; fie α și β aceste unghiuri ascuțite. Atunci m(α) + m(β) = 90° (suma unghiurilor în triunghiul dreptunghic), iar unghiul patrulaterului are 180° − (m(α) + m(β)) = 90°. Patrulaterul interior are patru laturi congruente și patru unghiuri drepte, deci este pătrat de latură <i>c</i>.',
        'Calculând aria în <i>așezarea 1</i>: (<i>a</i> + <i>b</i>)² = 4 · (<i>ab</i> : 2) + <i>c</i>².',
        '<i>Așezarea 2.</i> Același pătrat se împarte în două pătrate, de laturi <i>a</i> și <i>b</i>, și două dreptunghiuri <i>a</i> × <i>b</i>. Fiecare dreptunghi se împarte prin diagonală în două triunghiuri dreptunghice congruente cu cele de mai sus: (<i>a</i> + <i>b</i>)² = 4 · (<i>ab</i> : 2) + <i>a</i>² + <i>b</i>².',
        'Comparând relațiile din pașii 4 și 5: <i>c</i>² = <i>a</i>² + <i>b</i>². ∎',
      ],
    },
  ],
  otherLabel: 'cu alte catete',
  build(variant) {
    const [a, b] = SHAPES[variant % SHAPES.length];
    const s = a + b;
    const x0 = 100;
    const y0 = 34;
    const X = (u: number) => x0 + u;
    const Y = (v: number) => y0 + v;
    const P = new PolyScene({}, { label: 'teorema lui Pitagora, prin mutarea triunghiurilor', center: pt(X(s / 2), Y(s / 2)) });
    P.poly('outer', [pt(X(0), Y(0)), pt(X(s), Y(0)), pt(X(s), Y(s)), pt(X(0), Y(s))], 'ink-line no-fill');
    const E = pt(X(a), Y(0));
    const F = pt(X(s), Y(a));
    const G = pt(X(b), Y(s));
    const H = pt(X(0), Y(b));
    P.fill('TL', [pt(X(0), Y(0)), E, H], 'fill-piece blue');
    P.fill('TR', [E, pt(X(s), Y(0)), F], 'fill-piece blue');
    P.fill('BR', [F, pt(X(s), Y(s)), G], 'fill-piece blue');
    P.fill('BL', [H, G, pt(X(0), Y(s))], 'fill-piece blue');
    P.fill('inner', [E, F, G, H], 'fill-piece em');
    P.label('c2', pt(X(s / 2), Y(s / 2) + 6), 'c²', 'lbl hand-lbl');
    P.label('cl', pt((E.x + F.x) / 2 - 10, (E.y + F.y) / 2 + 14), 'c', 'lbl val');
    P.label('ta', pt(X(a / 2), Y(0) - 8), 'a', 'lbl val');
    P.label('tb', pt(X(a + b / 2), Y(0) - 8), 'b', 'lbl val');
    P.label('lb', pt(X(0) - 14, Y(b / 2) + 5), 'b', 'lbl val');
    P.label('la', pt(X(0) - 14, Y(b + a / 2) + 5), 'a', 'lbl val');
    P.label('la2', pt(X(0) - 14, Y(a / 2) + 5), 'a', 'lbl val');
    P.label('lb2', pt(X(0) - 14, Y(a + b / 2) + 5), 'b', 'lbl val');
    P.fill('sqA', [pt(X(0), Y(0)), pt(X(a), Y(0)), pt(X(a), Y(a)), pt(X(0), Y(a))], 'fill-piece em');
    P.fill('sqB', [pt(X(a), Y(a)), pt(X(s), Y(a)), pt(X(s), Y(s)), pt(X(a), Y(s))], 'fill-piece em');
    P.label('a2', pt(X(a / 2), Y(a / 2) + 6), 'a²', 'lbl hand-lbl');
    P.label('b2', pt(X(a + b / 2), Y(a + b / 2) + 6), 'b²', 'lbl hand-lbl');
    P.label('eq', pt(X(s) + 52, Y(s / 2)), 'c² = a² + b²', 'lbl hand-lbl em');
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Luăm patru triunghiuri dreptunghice la fel, cu catetele <i>a</i>, <i>b</i> și ipotenuza <i>c</i>. Le punem în colțurile unui pătrat cu latura <i>a</i> + <i>b</i>.',
          because: "ipoteza e punctul de plecare; pe fiecare latură a pătratului mare stau alăturate o catetă a și o catetă b, deci latura are a + b",
          focus: ['TL','TR','BR','BL'],
          apply: (sc, an) => sc.show(['outer', 'TL', 'TR', 'BR', 'BL', 'ta', 'tb', 'lb', 'la'], an),
        },
        {
          text: 'În mijloc rămâne un pătrat cu latura <i>c</i>. Laturile lui sunt ipotenuze, deci egale. Fiecare colț are 90°, pentru că lângă el stau cele două unghiuri ascuțite ale unui triunghi, care au împreună 90°. Aria lui e <i>c</i>².',
          because: "laturile lui sunt ipotenuze, deci egale, iar unghiurile lui au 90° (cele două unghiuri ascuțite ale unui triunghi dreptunghic au împreună 90°)",
          focus: ['inner'],
          apply: (sc, an) => sc.show(['inner', 'cl', 'c2'], an),
        },
        {
          text: 'Mutăm trei dintre triunghiuri, fără să le rotim, în altă așezare în același pătrat mare.',
          because: "mutarea fără rotire nu schimbă forma și mărimea triunghiurilor; ele rămân tot patru și nu se suprapun",
          apply: async (sc, an) => {
            sc.hide(['inner', 'cl', 'c2', 'lb', 'la']);
            await Promise.all([sc.move('TL', tr(0, a), an, 1100), sc.move('BR', tr(-b, 0), an, 1100), sc.move('BL', tr(a, -b), an, 1100)]);
            await sc.show(['la2', 'lb2'], an);
          },
        },
        {
          text: 'Acum rămân libere două pătrate: unul cu latura <i>a</i> și unul cu latura <i>b</i>. Aria lor la un loc e <i>a</i>² + <i>b</i>².',
          because: "aria unui pătrat cu latura x este x²",
          focus: ['sqA','sqB'],
          apply: (sc, an) => sc.show(['sqA', 'sqB', 'a2', 'b2'], an),
        },
        {
          text: 'De fiecare dată am scos din același pătrat mare aceleași patru triunghiuri. Deci ce a rămas liber are aceeași arie: <b><i>c</i>² = <i>a</i>² + <i>b</i>²</b>.',
          because: "din aceeași arie, scăzând aceeași arie, rămân arii egale",
          apply: (sc, an) => sc.show(['eq'], an),
        },
      ],
    };
  },
};

const rightSketch = (c1: number, c2: number, labels: { AB?: string; AC?: string; BC?: string; em?: 'AB' | 'AC' | 'BC' }) =>
  sketchFig({
    pts: { A: pt(0, 0), B: pt(c1, 0), C: pt(0, c2) },
    shape: ['A', 'B', 'C'],
    rights: [['A', 'B', 'C']],
    sides: (['AB', 'AC', 'BC'] as const)
      .filter((k) => labels[k])
      .map((k) => ({ a: k[0], b: k[1], t: labels[k]!, em: labels.em === k })),
  });

const ex = (() => {
  return {
    problem: '<p>a) Un triunghi dreptunghic are catetele de 6 cm și 8 cm. Cât are ipotenuza?<br>b) Alt triunghi dreptunghic are ipotenuza de 13 cm și o catetă de 5 cm. Cât are cealaltă catetă?</p>',
    figure: () => rightSketch(8, 6, { AB: '8 cm', AC: '6 cm', BC: '?', em: 'BC' }),
    steps: [
      `a) Ipotenuza e <i>BC</i>: ${calc('BC² = 6² + 8² = 36 + 64 = 100')} ${calc('BC = √100 = 10 cm')}`,
      `b) Cateta lipsă: din ipotenuză² scazi cateta cunoscută²: ${calc('x² = 13² − 5² = 169 − 25 = 144')} ${calc('x = √144 = 12 cm')}`,
      'Verificare: ipotenuza iese de fiecare dată cea mai lungă latură.',
    ],
    answer: 'Răspuns: <span class="mono">a) 10 cm, b) 12 cm</span>.',
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'tr-pit-ip',
    make(rng) {
      const [a, b, c] = scaledTriple(rng, 30);
      return {
        type: 'numeric',
        prompt: `<p>Triunghiul <i>ABC</i> are ∢<i>A</i> = 90°, <i>AB</i> = ${a} cm și <i>AC</i> = ${b} cm. Cât are <i>BC</i>?</p>`,
        figure: () => rightSketch(a, b, { AB: `${a} cm`, AC: `${b} cm`, BC: '?', em: 'BC' }),
        answer: ipotenuza(a, b),
        unit: 'cm',
        mistakes: [
          { value: a + b, msg: 'Nu se adună laturile, ci pătratele lor: BC² = AB² + AC².' },
          { value: a * a + b * b, msg: `${a * a + b * b} e BC². Extrage radicalul.` },
        ],
        hints: ['BC e ipotenuza, opusă unghiului drept.', 'BC² = AB² + AC².', `BC² = ${a * a} + ${b * b} = ${a * a + b * b}.`],
        help: { words: `Ipotenuza e latura opusă unghiului drept, cea mai lungă. Pitagora: ipotenuza² = cateta² + cateta².`, life: `O scară sprijinită de un perete. Peretele și podeaua fac 90°. Scara e ipotenuza.`, steps: [`BC² = AB² + AC² = ${a}² + ${b}².`, `BC² = ${a * a} + ${b * b} = ${c * c}.`, `BC = √${c * c}.`, `BC = ${c} cm.`] },
        explain: `<p>${calc(`BC² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}`)}${calc(`BC = √${c * c} = ${c} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tr-pit-cat',
    make(rng) {
      const [a, b, c] = scaledTriple(rng, 30);
      return {
        type: 'numeric',
        prompt: `<p>Triunghiul <i>ABC</i> are ∢<i>A</i> = 90°, ipotenuza <i>BC</i> = ${c} cm și <i>AB</i> = ${a} cm. Cât are <i>AC</i>?</p>`,
        figure: () => rightFig(a, b, { AB: `${a} cm`, AC: '?', BC: `${c} cm`, em: 'AC' }),
        answer: cateta(c, a),
        unit: 'cm',
        mistakes: [
          { value: c - a, msg: 'Nu se scad laturile, ci pătratele lor: AC² = BC² − AB².' },
          { value: c * c - a * a, msg: `${c * c - a * a} e AC². Extrage radicalul.` },
          { value: Math.sqrt(c * c + a * a), msg: 'Ai adunat pătratele. Când cauți o catetă, din ipotenuză² scazi cealaltă catetă².' },
        ],
        hints: ['Care latură e ipotenuza? Cea opusă unghiului drept: BC.', 'AB² + AC² = BC², deci AC² = BC² − AB².', `AC² = ${c * c} − ${a * a}.`],
        help: { words: `Pitagora: ipotenuza² = cateta² + cateta². Știi ipotenuza și o catetă, deci scazi.`, life: `O scară de jucărie, de ${c} cm, stă sprijinită de un perete. Știi cât de departe de perete e piciorul ei și afli cât de sus ajunge.`, steps: [`AC² = BC² − AB² = ${c}² − ${a}².`, `AC² = ${c * c} − ${a * a} = ${b * b}.`, `AC = √${b * b}.`, `AC = ${b} cm.`] },
        explain: `<p>${calc(`AC² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}`)}${calc(`AC = √${b * b} = ${b} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tr-pit-iso',
    make(rng) {
      const [x, y, l] = scaledTriple(rng, 26);
      const [p, h] = rng.next() < 0.5 ? [x, y] : [y, x];
      return {
        type: 'numeric',
        prompt: `<p>Triunghiul isoscel <i>ABC</i> are <i>AB</i> = <i>AC</i> = ${l} cm și baza <i>BC</i> = ${2 * p} cm. Cât are înălțimea dusă din <i>A</i>?</p>`,
        figure: () => figPitIso(l, p),
        answer: h,
        unit: 'cm',
        mistakes: [
          { value: l * l - p * p, msg: `${l * l - p * p} e pătratul înălțimii. Extrage radicalul.` },
          { value: l - p, msg: 'Nu se scad laturile, ci pătratele lor.' },
        ],
        hints: [
          'Înălțimea din A cade în mijlocul bazei (triunghiul e isoscel). Fie M piciorul ei.',
          `Triunghiul ABM e dreptunghic în M, cu ipotenuza AB = ${l} și cateta BM = ${p}.`,
          `AM² = ${l}² − ${p}².`,
        ],
        help: { words: `Înălțimea din A cade în mijlocul bazei BC. Se formează două triunghiuri dreptunghice.`, life: `Un acoperiș în două ape. Înălțimea îl taie în două triunghiuri dreptunghice egale.`, steps: [`Triunghiul e isoscel, deci AM e mediană. BM = ${2 * p} : 2 = ${p} cm.`, `În triunghiul ABM: AM² = ${l}² − ${p}².`, `AM² = ${l * l} − ${p * p} = ${h * h}.`, `AM = ${h} cm.`] },
        explain: `<p><i>BM</i> = ${2 * p} : 2 = ${p} cm. ${calc(`AM² = ${l}² − ${p}² = ${l * l} − ${p * p} = ${h * h}`)}${calc(`AM = ${h} cm`)}</p>`,
      };
    },
  },
];

const NOT_RIGHT: [number, number, number][] = [
  [4, 5, 6],
  [5, 6, 7],
  [2, 3, 4],
  [6, 7, 9],
  [5, 11, 13],
  [7, 8, 10],
  [3, 5, 7],
];

const quiz: QuestionGen[] = [
  {
    id: 'tr-pit-q-ip',
    make(rng) {
      const [a, b, c] = scaledTriple(rng, 20);
      return {
        type: 'numeric',
        prompt: `<p>Catetele unui triunghi dreptunghic au ${a} cm și ${b} cm. Cât are ipotenuza?</p>`,
        figure: () => rightFig(a, b, { AB: `${a} cm`, AC: `${b} cm`, BC: '?', em: 'BC' }),
        answer: c,
        unit: 'cm',
        mistakes: [
          { value: a + b, msg: 'Se adună pătratele catetelor, apoi se extrage radicalul.' },
          { value: c * c, msg: 'Acesta e pătratul ipotenuzei. Extrage radicalul.' },
        ],
        idea: [`Pătratul ipotenuzei e suma pătratelor catetelor. Apoi extragi rădăcina pătrată.`, `Calculează ${a}², apoi ${b}², și adună-le. Ce număr, înmulțit cu el însuși, dă suma?`],
        explain: `<p>${calc(`${a}² + ${b}² = ${c * c}`)}${calc(`√${c * c} = ${c} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tr-pit-q-cat',
    make(rng) {
      const [a, b, c] = scaledTriple(rng, 20);
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi dreptunghic are ipotenuza de ${c} cm și o catetă de ${b} cm. Cât are cealaltă catetă?</p>`,
        figure: () => rightSketch(a, b, { AB: '?', AC: `${b} cm`, BC: `${c} cm`, em: 'AB' }),
        answer: a,
        unit: 'cm',
        mistakes: [
          { value: c - b, msg: 'Scazi pătratele, nu laturile.' },
          { value: Math.sqrt(c * c + b * b), msg: 'Când cauți o catetă, scazi din pătratul ipotenuzei.' },
        ],
        explain: `<p>${calc(`${c}² − ${b}² = ${c * c - b * b}`)}${calc(`√${a * a} = ${a} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tr-pit-q-reciproca',
    make(rng) {
      const good = scaledTriple(rng, 20);
      const bad = rng.shuffle(NOT_RIGHT).slice(0, 3);
      const fmt = (t: number[]) => `${t[0]} cm, ${t[1]} cm, ${t[2]} cm`;
      return {
        type: 'choice',
        prompt: '<p>Care dintre triunghiurile cu laturile de mai jos e dreptunghic?</p>',
        options: rng.shuffle([
          { text: fmt(good), correct: true },
          ...bad.map((t) => ({ text: fmt(t), why: `${t[0]}² + ${t[1]}² = ${t[0] ** 2 + t[1] ** 2}, iar ${t[2]}² = ${t[2] ** 2}. Nu sunt egale.` })),
        ]),
        idea: ['Verifică dacă pătratul laturii celei mai mari e suma pătratelor celorlalte două.', 'Pune laturile în ordine, cea mare la urmă. Ridică-le la pătrat și compară suma celor mici cu cea mare.'],
        explain: `Verifici dacă suma pătratelor celor două laturi mici dă pătratul celei mari: ${good[0]}² + ${good[1]}² = ${good[2] ** 2} = ${good[2]}². Asta e reciproca teoremei lui Pitagora.`,
      };
    },
  },
  {
    id: 'tr-pit-q-relatie',
    make: () => ({
      type: 'choice',
      prompt: '<p>Triunghiul <i>ABC</i> are ∢<i>B</i> = 90°. Care relație e adevărată?</p>',
      figure: () => figPitRelatie(),
      options: [
        { text: 'AB² + BC² = AC²', correct: true },
        { text: 'AB² + AC² = BC²', why: 'Ipotenuza e opusă unghiului drept din B, deci e AC, nu BC.' },
        { text: 'AC² + BC² = AB²', why: 'AB e o catetă: atinge vârful unghiului drept.' },
        { text: 'AB + BC = AC', why: 'Teorema lui Pitagora e despre pătratele laturilor, nu despre laturi.' },
      ],
      idea: ['Ipotenuza e latura din fața unghiului drept. Pătratul ei stă singur de o parte a egalității.', 'Găsește unghiul de 90°. Pătratul laturii din fața lui stă singur de o parte a egalității.'],
      explain: 'Ipotenuza e latura opusă unghiului drept. Cu unghiul drept în B, ipotenuza e AC.',
    }),
  },
];

export const pitagoraLesson: LessonDef = {
  id: 'teorema-lui-pitagora',
  title: 'Teorema lui Pitagora',
  short: 'ipotenuza² = cateta² + cateta²',
  kind: 'full',
  scope: 'doar la triunghiul dreptunghic',
  statement: `
    <p>Într-un triunghi dreptunghic, <b>pătratul ipotenuzei e egal cu suma pătratelor catetelor</b>.</p>
    <p>Cu ∢<i>A</i> = 90°: <i>BC</i>² = <i>AB</i>² + <i>AC</i>².</p>
    <p><b>Reciproca:</b> dacă într-un triunghi pătratul unei laturi e egal cu suma pătratelor celorlalte două, triunghiul e dreptunghic. Unghiul drept e opus laturii celei mai mari.</p>`,
  formula: 'BC² = AB² + AC²',
  margin: {
    statement: 'În clasa a VI-a Pitagora se învață fără demonstrație. Mai jos vezi totuși una, cu patru triunghiuri.',
    explore: 'Pe pătrățele, catetele ies din jumătate în jumătate de cm. Ipotenuza iese rar „rotundă”.',
    pitfalls: 'Ridici la pătrat, aduni, apoi extragi radicalul. Nu aduni laturile.',
  },
  explore: {
    title: 'Încearcă pe orice triunghi dreptunghic',
    intro: 'Trage de <i>B</i> sau de <i>C</i>. Compară suma pătratelor catetelor cu pătratul ipotenuzei.',
    mount(host) {
      const fig = dragFig({
        start: { A: pt(80, 230), B: pt(320, 230), C: pt(80, 90) },
        movable: ['B', 'C'],
        drag(p, name, to) {
          if (name === 'B') return { ...p, B: pt(clamp(snap(to.x, SQUARE), 120, BOUNDS.maxX), 230) };
          return { ...p, C: pt(80, clamp(snap(to.y, SQUARE), BOUNDS.minY, 190)) };
        },
        shape: ['A', 'B', 'C'],
        overlays: [rightOv('A', 'B', 'C')],
        readout: (p) => {
          const ab = lenCm(p.A, p.B);
          const ac = lenCm(p.A, p.C);
          const bc = lenCm(p.B, p.C);
          return [
            { label: 'AB² + AC²', value: `${num(ab * ab, 4)} + ${num(ac * ac, 4)} = ${num(ab * ab + ac * ac, 4)}` },
            { label: 'BC²', value: num(bc * bc, 4), em: true },
            { label: 'BC', value: cmText(bc) },
          ];
        },
        check: (p) => {
          const ab = lenCm(p.A, p.B);
          const ac = lenCm(p.A, p.C);
          const bc = Math.hypot(ab, ac);
          return Number.isInteger(Math.round(bc * 1e6) / 1e6)
            ? `Aici ipotenuza iese număr întreg: ${num(bc)} cm. Ai găsit trei numere întregi care verifică teorema lui Pitagora.`
            : 'Cele două valori sunt mereu egale. Încearcă să găsești catete pentru care BC iese număr întreg.';
        },
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Reciproca teoremei lui Pitagora',
      tag: 'reciprocă',
      ipoteza: 'Δ<i>ABC</i> cu <i>BC</i>² = <i>AB</i>² + <i>AC</i>²',
      concluzie: '∢<i>A</i> = 90°',
      pasi: [
        'Construim un triunghi <i>A′B′C′</i> cu ∢<i>A′</i> = 90°, <i>A′B′</i> = <i>AB</i> și <i>A′C′</i> = <i>AC</i>.',
        'Din teorema lui Pitagora în Δ<i>A′B′C′</i>: <i>B′C′</i>² = <i>A′B′</i>² + <i>A′C′</i>² = <i>AB</i>² + <i>AC</i>² = <i>BC</i>², deci <i>B′C′</i> = <i>BC</i>.',
        'Δ<i>ABC</i> ≡ Δ<i>A′B′C′</i> (cazul LLL), deci ∢<i>A</i> = ∢<i>A′</i> = 90°.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'AB = 3 cm și AC = 4 cm, deci BC = 3 + 4 = 7 cm.',
      why: 'Se adună pătratele catetelor, nu catetele. Ipotenuza e mai scurtă decât suma lor.',
      right: 'BC² = 3² + 4² = 25, deci BC = 5 cm.',
    },
    {
      wrong: 'BC² = 6² + 8² = 100, deci BC = 100 cm.',
      why: 'Ai aflat pătratul ipotenuzei. Extrage radicalul.',
      right: 'BC = √100 = 10 cm.',
    },
    {
      wrong: '∢A = 90°, BC = 13 cm și AB = 5 cm, deci AC² = 13² + 5² = 194.',
      why: 'Se caută o catetă, care e mai scurtă decât ipotenuza, deci aici se scade.',
      right: 'AC² = 13² − 5² = 144, deci AC = 12 cm.',
    },
  ],
  exercises,
  quiz,
};
