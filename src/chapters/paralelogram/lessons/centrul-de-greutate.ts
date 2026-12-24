// Centrul de greutate al triunghiului, demonstrat cu un paralelogram (cum cere programa).
import type { LessonDef, ProofDef, LifeScene } from '../../../core/types';
import { dragFig, segOv, dotOv, pathOv } from '../../../core/dragfig';
import { PolyScene } from '../../../core/polyscene';
import { sketchFig, type SideLabel } from '../../../core/sketchfig';
import { type Pt, mid, pt, dist } from '../../../core/geometry';
import { ticksPath } from '../../../core/svg';
import { num } from '../../../core/format';
import { calc, dragTriangle, lenCm, cmText } from '../../common';
import { figMediana } from '../figs';

/** G = media vârfurilor: pe fiecare mediană, la două treimi de vârf. */
export const centroid = (a: Pt, b: Pt, c: Pt): Pt => pt((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3);

const TRIS: [Pt, Pt, Pt][] = [
  [pt(170, 40), pt(50, 235), pt(330, 235)],
  [pt(100, 45), pt(45, 230), pt(345, 235)],
  [pt(250, 40), pt(55, 235), pt(320, 225)],
];

const proof: ProofDef = {
  intro: 'Luăm două mediane și găsim un paralelogram în jurul punctului în care se taie.',
  hypothesis: 'Δ<i>ABC</i>; medianele <i>BM</i> și <i>CN</i> (<i>M</i> mijlocul lui <i>AC</i>, <i>N</i> mijlocul lui <i>AB</i>), <i>BM</i> ∩ <i>CN</i> = {<i>G</i>}.',
  conclusion: '<i>BG</i> = 2 · <i>GM</i>, <i>CG</i> = 2 · <i>GN</i> și a treia mediană trece prin <i>G</i>.',
  academic: [
    {
      title: 'Centrul de greutate al triunghiului',
      teorema: 'Medianele unui triunghi sunt concurente, iar punctul lor comun (centrul de greutate) se află pe fiecare mediană la două treimi de vârf.',
      ipoteza: 'Δ<i>ABC</i>; [<i>BM</i>], [<i>CN</i>], [<i>AD</i>] mediane; <i>BM</i> ∩ <i>CN</i> = {<i>G</i>}.',
      concluzie: '<i>BG</i> = 2 · <i>GM</i>; <i>CG</i> = 2 · <i>GN</i>; <i>G</i> ∈ <i>AD</i>.',
      pasi: [
        '<i>MN</i> este linie mijlocie în Δ<i>ABC</i> (lecția 3): <i>MN</i> ∥ <i>BC</i>, <i>MN</i> = <i>BC</i> : 2.',
        'Fie <i>P</i> mijlocul lui [<i>BG</i>], <i>Q</i> mijlocul lui [<i>CG</i>]. În Δ<i>GBC</i>, <i>PQ</i> este linie mijlocie: <i>PQ</i> ∥ <i>BC</i>, <i>PQ</i> = <i>BC</i> : 2.',
        '<i>MN</i> ∥ <i>PQ</i>, <i>MN</i> = <i>PQ</i>, iar <i>NM</i> și <i>PQ</i> au același sens (cel al lui <i>BC</i>), deci patrulaterul <i>MNPQ</i> (vârfurile în ordinea <i>M</i>, <i>N</i>, <i>P</i>, <i>Q</i>) este paralelogram.',
        'Diagonalele [<i>MP</i>] și [<i>NQ</i>] se înjumătățesc (lecția 2). Ele se află pe dreptele <i>BM</i> și <i>CN</i>, care se taie în <i>G</i>, deci [<i>MP</i>] ∩ [<i>NQ</i>] = {<i>G</i>}: <i>G</i> este mijlocul lui [<i>MP</i>] și al lui [<i>NQ</i>]. Rezultă <i>GM</i> = <i>GP</i>.',
        '<i>P</i> este mijlocul lui [<i>BG</i>], deci <i>GP</i> = <i>PB</i>, adică <i>BG</i> = 2 · <i>GP</i> = 2 · <i>GM</i>. La fel, <i>CG</i> = 2 · <i>GN</i>.',
        'Aplicând pașii 1–5 medianelor <i>BM</i> și <i>AD</i>, punctul <i>G′</i> în care <i>AD</i> taie <i>BM</i> satisface <i>BG′</i> = 2 · <i>G′M</i>. Pe [<i>BM</i>] există un singur punct cu această proprietate, deci <i>G′</i> = <i>G</i>, adică <i>G</i> ∈ <i>AD</i>. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt triunghi',
  build(variant) {
    const [A, B, C] = TRIS[variant % TRIS.length];
    const M = mid(A, C);
    const N = mid(A, B);
    const G = centroid(A, B, C);
    const Pp = mid(B, G);
    const Q = mid(C, G);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'centrul de greutate' });
    P.point('M', M, 'M', B, 14).point('N', N, 'N', C, 14);
    P.seg('BM', B, M).seg('CN', C, N);
    P.ticks('tAN', A, N, 1).ticks('tNB', N, B, 1).ticks('tAM', A, M, 2).ticks('tMC', M, C, 2);
    P.point('G', G, 'G', mid(B, C), 16);
    P.point('P', Pp, 'P', C, 14).point('Q', Q, 'Q', B, 14);
    P.fill('par', [N, M, Q, Pp], 'fill-piece');
    P.seg('MN', N, M, 'em-line').seg('PQ', Pp, Q, 'em-line');
    P.seg('NP', N, Pp, 'aux dashed', 'aux').seg('MQ', M, Q, 'aux dashed', 'aux');
    P.seg('AA', A, mid(B, C), 'em-line');
    P.point('D', mid(B, C), 'D', A, 14);
    return {
      scene: P.sc,
      steps: [
        {
          text: '<i>BM</i> și <i>CN</i> sunt mediane: <i>M</i> e mijlocul lui <i>AC</i>, <i>N</i> e mijlocul lui <i>AB</i>. Ele se taie în <i>G</i>.',
          because: 'ipoteza ne spune ce avem și ce trebuie arătat',
          focus: ['BM', 'CN', 'G-dot'],
          why: 'O mediană unește un vârf cu mijlocul laturii opuse.',
          apply: (s, a) => s.show(['M-dot', 'M-lbl', 'N-dot', 'N-lbl', 'BM', 'CN', 'tAN', 'tNB', 'tAM', 'tMC', 'G-dot', 'G-lbl'], a),
        },
        {
          text: '<i>MN</i> e linie mijlocie în Δ<i>ABC</i>: <i>MN</i> ∥ <i>BC</i> și <i>MN</i> = <i>BC</i> : 2.',
          because: 'linia mijlocie unește mijloacele a două laturi, e paralelă cu a treia și are jumătate din ea (lecția 3)',
          focus: ['MN'],
          why: 'M și N sunt mijloacele a două laturi.',
          apply: (s, a) => s.show(['MN'], a),
        },
        {
          text: 'Luăm <i>P</i> mijlocul lui <i>BG</i> și <i>Q</i> mijlocul lui <i>CG</i>. În Δ<i>GBC</i>: <i>PQ</i> ∥ <i>BC</i> și <i>PQ</i> = <i>BC</i> : 2.',
          because: 'același motiv: în Δ<i>GBC</i>, <i>PQ</i> e linie mijlocie',
          focus: ['P-dot', 'Q-dot', 'PQ'],
          why: 'PQ e linie mijlocie în triunghiul GBC.',
          apply: (s, a) => s.show(['P-dot', 'P-lbl', 'Q-dot', 'Q-lbl', 'PQ'], a),
        },
        {
          text: '<i>MN</i> și <i>PQ</i> sunt paralele și egale, deci <i>MNPQ</i> e paralelogram.',
          because: 'un patrulater cu două laturi opuse paralele, egale și de același sens este paralelogram',
          focus: ['par', 'NP', 'MQ'],
          why: 'Un patrulater cu două laturi opuse paralele și egale e paralelogram.',
          apply: (s, a) => s.show(['par', 'NP', 'MQ'], a),
        },
        {
          text: 'Diagonalele lui, <i>MP</i> și <i>NQ</i>, se înjumătățesc în <i>G</i>: <i>MG</i> = <i>GP</i> = <i>PB</i>. Deci <b><i>BG</i> = 2 · <i>GM</i></b>, și la fel <i>CG</i> = 2 · <i>GN</i>.',
          because: 'diagonalele paralelogramului se înjumătățesc (lecția 2); <i>MP</i> e pe <i>BM</i>, <i>NQ</i> e pe <i>CN</i>, iar acestea se taie în <i>G</i>; apoi <i>GP</i> = <i>PB</i> (<i>P</i> e mijlocul lui <i>BG</i>), deci <i>BG</i> = 2 · <i>GP</i> = 2 · <i>GM</i>',
          focus: ['NP', 'MQ', 'G-dot'],
          why: 'P e mijlocul lui BG, iar G e mijlocul lui MP: mediana BM e tăiată în trei părți egale.',
          apply: () => undefined,
        },
        {
          text: 'A treia mediană, <i>AD</i>, taie și ea <i>BM</i> la două treimi de <i>B</i>, deci trece tot prin <i>G</i>. <b>Cele trei mediane sunt concurente.</b>',
          because: 'aceeași demonstrație, aplicată pentru <i>BM</i> și <i>AD</i>, dă pe <i>BM</i> un punct cu aceeași proprietate; pe <i>BM</i> există un singur astfel de punct',
          focus: ['AA', 'D-dot'],
          why: 'Repetăm raționamentul pentru BM și AD: punctul lor comun e la două treimi de B pe BM, iar acolo e un singur punct.',
          apply: (s, a) => s.show(['D-dot', 'D-lbl', 'AA'], a),
        },
      ],
    };
  },
};

const sketch = (labels: SideLabel[]) => {
  const A = pt(4, 6);
  const B = pt(0, 0);
  const C = pt(9, 0);
  const M = mid(A, C);
  return sketchFig({
    pts: { A, B, C, M, G: centroid(A, B, C) },
    shape: ['A', 'B', 'C'],
    segs: [{ a: 'B', b: 'M', cls: 'em-line' }],
    dots: ['M', 'G'],
    ticks: [
      ['A', 'M', 1],
      ['M', 'C', 1],
    ],
    // lungimea stă deasupra medianei, spre capătul B, ca să nu acopere litera G
    sides: labels.map((l) => ({ at: 0.36, flip: true, ...l })),
  });
};

const plate: LifeScene = {
  title: 'Triunghiul în echilibru',
  intro: 'Imaginează-ți un triunghi decupat dintr-un carton la fel de gros peste tot. Trage de vârfuri și vezi unde ar trebui pus vârful creionului ca să-l ții în echilibru.',
  mount(host) {
    const G = (p: Record<string, Pt>) => centroid(p.A, p.B, p.C);
    host.appendChild(
      dragFig({
        start: { A: pt(200, 50), B: pt(60, 220), C: pt(340, 220) },
        movable: ['A', 'B', 'C'],
        drag: dragTriangle,
        shape: ['A', 'B', 'C'],
        overlays: [
          segOv((p) => [p.A, mid(p.B, p.C)], 'aux dashed', 'aux'),
          segOv((p) => [p.B, mid(p.A, p.C)], 'aux dashed', 'aux'),
          segOv((p) => [p.C, mid(p.A, p.B)], 'aux dashed', 'aux'),
          pathOv((p) => `M ${G(p).x} ${G(p).y + 6} l -9 26 h 18 Z`, 'em-line no-fill', 'main'),
          dotOv(G, 'G', pt(16, -6)),
        ],
        check: () => 'Punctul de sprijin e mereu în interiorul triunghiului. E un model simplificat: cartonul trebuie să fie la fel de gros peste tot.',
      }).el,
    );
  },
};

export const centrulDeGreutateLesson: LessonDef = {
  id: 'centrul-de-greutate',
  title: 'Centrul de greutate al triunghiului',
  short: 'AG = 2 · GD',
  kind: 'full',
  scope: 'orice triunghi',
  statement: `
    <p>Cele trei <b>mediane</b> ale unui triunghi trec prin același punct, notat <i>G</i> și numit <b>centrul de greutate</b>.</p>
    <p>Pe fiecare mediană, <i>G</i> stă la <b>două treimi</b> din lungimea ei față de vârf și la o treime față de mijlocul laturii.</p>`,
  formula: 'AG = ⅔ · AD, GD = ⅓ · AD',
  margin: { statement: 'Partea dinspre vârf e cea lungă.', pitfalls: 'Mediana, nu înălțimea.' },
  explore: {
    title: 'Trage de vârfuri',
    intro: 'Urmărește cele două bucăți ale medianei <i>BM</i>.',
    mount(host) {
      const M = (p: Record<string, Pt>) => mid(p.A, p.C);
      const G = (p: Record<string, Pt>) => centroid(p.A, p.B, p.C);
      host.appendChild(
        dragFig({
          start: { A: pt(170, 50), B: pt(50, 230), C: pt(340, 230) },
          movable: ['A', 'B', 'C'],
          drag: dragTriangle,
          shape: ['A', 'B', 'C'],
          overlays: [
            segOv((p) => [p.A, mid(p.B, p.C)], 'aux dashed', 'aux'),
            segOv((p) => [p.C, mid(p.A, p.B)], 'aux dashed', 'aux'),
            segOv((p) => [p.B, M(p)], 'em-line'),
            dotOv(M, 'M', pt(14, -6)),
            dotOv(G, 'G', pt(14, -8)),
            pathOv((p) => ticksPath(p.A, M(p), 1) + ' ' + ticksPath(M(p), p.C, 1)),
          ],
          readout: (p) => [
            { label: 'BG', value: cmText(lenCm(p.B, G(p))), em: true },
            { label: 'GM', value: cmText(lenCm(G(p), M(p))) },
            { label: 'BG : GM', value: num(dist(p.B, G(p)) / dist(G(p), M(p))), em: true },
          ],
          check: () => 'Raportul <i>BG</i> : <i>GM</i> rămâne 2, oricum ai trage.',
        }).el,
      );
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Medianele și centrul de greutate',
      ipoteza: 'Δ<i>ABC</i>, medianele <i>BM</i> și <i>CN</i>, <i>BM</i> ∩ <i>CN</i> = {<i>G</i>}.',
      concluzie: '<i>BG</i> = 2 · <i>GM</i>, <i>CG</i> = 2 · <i>GN</i> și a treia mediană trece prin <i>G</i>.',
      pasi: [
        '<i>MN</i> e linie mijlocie în Δ<i>ABC</i>: <i>MN</i> ∥ <i>BC</i> și <i>MN</i> = <i>BC</i> : 2.',
        '<i>P</i> mijlocul lui <i>BG</i>, <i>Q</i> mijlocul lui <i>CG</i>. În Δ<i>GBC</i>: <i>PQ</i> ∥ <i>BC</i> și <i>PQ</i> = <i>BC</i> : 2.',
        '<i>MN</i> ∥ <i>PQ</i>, <i>MN</i> = <i>PQ</i> și același sens, deci <i>MNPQ</i> e paralelogram.',
        'Diagonalele <i>MP</i> și <i>NQ</i> se înjumătățesc în <i>G</i>: <i>GM</i> = <i>GP</i> = <i>PB</i>. Deci <i>BG</i> = 2 · <i>GM</i> și la fel <i>CG</i> = 2 · <i>GN</i>.',
        'Aceeași demonstrație pentru <i>BM</i> și <i>AD</i> arată că și <i>AD</i> trece prin <i>G</i>.',
      ],
    },
  ],
  example: {
    problem: '<p>În triunghiul <i>ABC</i>, mediana <i>BM</i> are 12 cm, iar <i>G</i> e centrul de greutate. Află <i>BG</i> și <i>GM</i>.</p>',
    figure: () => sketch([{ a: 'B', b: 'M', t: '12 cm' }]),
    steps: [`${calc('GM = 12 : 3 = 4 cm')}`, `${calc('BG = 2 · 4 = 8 cm')}`, `Verificare: ${calc('8 + 4 = 12 cm')}`],
    why: ['GM este o treime din mediană.', 'BG este dublul lui GM.', 'Cele două bucăți formează mediana.'],
    answer: 'Răspuns: <span class="mono">BG = 8 cm, GM = 4 cm</span>.',
  },
  pitfalls: [
    {
      wrong: 'Mediana AD = 12 cm, iar G e la mijlocul ei, deci AG = 12 : 2 = 6 cm.',
      why: 'G nu e la mijlocul medianei: bucata dinspre vârf e dublă față de cealaltă.',
      right: 'AG = 2 · 12 : 3 = 8 cm, iar GD = 4 cm.',
    },
    {
      wrong: 'GD = 4 cm, deci AG = 4 : 2 = 2 cm.',
      why: 'AG este bucata lungă, dinspre vârf.',
      right: 'AG = 2 · 4 = 8 cm.',
    },
    {
      wrong: 'Centrul de greutate este punctul unde se taie înălțimile.',
      why: 'În general, înălțimile se taie în alt punct.',
      right: 'Centrul de greutate este punctul unde se taie medianele.',
    },
  ],
  exercises: [
    {
      id: 'cg-vf',
      make(rng) {
        const k = rng.int(2, 12);
        return {
          type: 'numeric',
          prompt: `<p>Mediana <i>AD</i> a triunghiului <i>ABC</i> are ${3 * k} cm. <i>G</i> e centrul de greutate. Cât are <i>AG</i>?</p>`,
          figure: () => figMediana([{ a: 'A', b: 'D', t: `${3 * k} cm`, at: 0.9 }, { a: 'A', b: 'G', t: '?', em: true, at: 0.3 }]),
          answer: 2 * k,
          unit: 'cm',
          mistakes: [
            { value: k, msg: 'Aceasta e bucata scurtă, GD.' },
            { value: 1.5 * k, msg: 'G nu e la mijlocul medianei.' },
          ],
          hints: ['Gândește mediana ca pe trei părți egale. G e după primele două, de la vârf.', `O parte are ${k} cm.`, 'AG are două părți.'],
          help: { words: `Gândește mediana ca pe 3 părți egale. AG are 2 părți, iar GD are 1.`, life: `O riglă tăiată în trei bucăți egale. Punctul G e după primele două bucăți, pornind de la vârf.`, steps: [`Mediana are ${3 * k} cm.`, `O parte = ${3 * k} : 3 = ${k} cm.`, `AG are 2 părți: 2 · ${k}.`, `AG = ${2 * k} cm.`] },
          explain: `<p>${calc(`AG = ⅔ · ${3 * k} = ${2 * k} cm`)}</p>`,
        };
      },
    },
    {
      id: 'cg-mediana',
      make(rng) {
        const k = rng.int(2, 12);
        return {
          type: 'numeric',
          prompt: `<p><i>G</i> e centrul de greutate, iar <i>GD</i> = ${k} cm, unde <i>AD</i> e mediană. Cât are toată mediana?</p>`,
          figure: () => figMediana([{ a: 'G', b: 'D', t: `${k} cm` }, { a: 'A', b: 'D', t: '?', em: true, at: 0.3 }]),
          answer: 3 * k,
          unit: 'cm',
          mistakes: [
            { value: 2 * k, msg: 'Aceasta e AG. Mai adaugă GD.' },
            { value: 1.5 * k, msg: 'Mediana e de trei ori GD.' },
          ],
          hints: ['GD e o treime din mediană.', `AG = 2 · ${k}.`, 'Adună cele două bucăți.'],
          help: { words: `GD e o treime din mediană. Mediana are trei astfel de părți.`, life: `O riglă din trei bucăți egale. Cunoști o bucată.`, steps: [`GD = ${k} cm e o treime din mediană.`, `Mediana = 3 · GD.`, `3 · ${k}.`, `Mediana are ${3 * k} cm.`] },
          explain: `<p>${calc(`AD = 3 · ${k} = ${3 * k} cm`)}</p>`,
        };
      },
    },
    {
      id: 'cg-gd',
      make(rng) {
        const k = rng.int(2, 12);
        return {
          type: 'numeric',
          prompt: `<p>Într-un triunghi, <i>AG</i> = ${2 * k} cm, unde <i>G</i> e centrul de greutate, iar <i>D</i> e mijlocul lui <i>BC</i>. Cât are <i>GD</i>?</p>`,
          figure: () => figMediana([{ a: 'A', b: 'G', t: `${2 * k} cm`, flip: true, at: 0.4 }, { a: 'G', b: 'D', t: '?', em: true }]),
          answer: k,
          unit: 'cm',
          mistakes: [
            { value: 4 * k, msg: 'GD e bucata scurtă: jumătate din AG.' },
            { value: 2 * k, msg: 'GD nu e egală cu AG.' },
          ],
          hints: ['AG = 2 · GD.', `${2 * k} = 2 · GD.`, `GD = ${2 * k} : 2.`],
          help: { words: `AG e de două ori GD. G e centrul de greutate.`, life: `O riglă din trei bucăți egale. AG are două, GD una.`, steps: [`AG = 2 · GD.`, `${2 * k} = 2 · GD.`, `GD = ${2 * k} : 2.`, `GD = ${k} cm.`] },
          explain: `<p>${calc(`GD = ${2 * k} : 2 = ${k} cm`)}</p>`,
        };
      },
    },
  ],
  quiz: [
    {
      id: 'cg-q-ce',
      make: () => ({
        type: 'choice',
        prompt: '<p>Centrul de greutate al unui triunghi este punctul în care se taie:</p>',
        options: [
          { text: 'medianele', correct: true },
          { text: 'înălțimile', why: 'Înălțimile se întâlnesc în alt punct, nu în centrul de greutate.' },
          { text: 'bisectoarele', why: 'Bisectoarele se taie într-un alt punct, nu în centrul de greutate.' },
          { text: 'mediatoarele', why: 'Mediatoarele se taie într-un alt punct, nu în centrul de greutate.' },
        ],
        explain: 'Medianele sunt concurente în G.',
      }),
    },
    {
      id: 'cg-q-raport',
      make: () => ({
        type: 'choice',
        prompt: '<p><i>AD</i> e mediană și <i>G</i> centrul de greutate. Care egalitate e adevărată?</p>',
        figure: () => figMediana([]),
        options: [
          { text: 'AG = 2 · GD', correct: true },
          { text: 'AG = GD', why: 'G nu e mijlocul medianei.' },
          { text: 'GD = 2 · AG', why: 'Invers: bucata dinspre vârf e cea lungă.' },
        ],
        explain: 'AG este două treimi din AD.',
      }),
    },
    {
      id: 'cg-q-calc',
      make(rng) {
        const k = rng.int(3, 15);
        return {
          type: 'numeric',
          prompt: `<p>Mediana <i>BM</i> are ${3 * k} cm. Cât are <i>BG</i>?</p>`,
          figure: () => sketch([{ a: 'B', b: 'M', t: `${3 * k} cm` }]),
          answer: 2 * k,
          unit: 'cm',
          mistakes: [{ value: k, msg: 'Aceasta e GM.' }],
          explain: `<p>${calc(`BG = ⅔ · ${3 * k} = ${2 * k} cm`)}</p>`,
        };
      },
    },
  ],
  lifeScene: plate,
  links: { needs: [{ chapter: 'paralelogram', lesson: 'linia-mijlocie-in-triunghi', why: ': demonstrația folosește două linii mijlocii.' }], next: [{ chapter: 'asemanare', lesson: 'segmente-proportionale', why: ': rapoarte între segmente.' }] },
};
