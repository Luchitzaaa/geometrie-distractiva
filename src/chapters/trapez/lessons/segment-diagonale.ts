import type { LessonDef, QuestionGen, ExerciseGen } from '../../../core/types';
import { trapFigure, segOverlay, pointOverlay, textOverlay } from '../figure';
import { mid, pt } from '../../../core/geometry';
import { cmv, num } from '../../../core/format';
import { TrapScene, shapeVerts, bases, n, frac, calc } from '../kit';
import { sketch } from '../sketch';
import { linieMijlocie, segmentDiagonale } from '../formulas';

const proof: LessonDef['proof'] = {
  intro: 'Folosim tot linia mijlocie în triunghi, de două ori.',
  hypothesis: 'Trapez <i>ABCD</i>, <i>AB</i> ∥ <i>CD</i>, <i>AB</i> > <i>CD</i>; <i>P</i> mijlocul lui <i>BD</i>, <i>Q</i> mijlocul lui <i>AC</i>.',
  conclusion: '<i>PQ</i> = (<i>B</i> − <i>b</i>) : 2.',
  academic: [
    {
      title: 'Segmentul dintre mijloacele diagonalelor',
      teorema: 'Segmentul care unește mijloacele diagonalelor unui trapez are lungimea (B − b) : 2.',
      ipoteza: '<i>ABCD</i> trapez, <i>AB</i> ∥ <i>CD</i>, <i>AB</i> = <i>B</i> > <i>CD</i> = <i>b</i>; <i>P</i> mijlocul lui [<i>BD</i>], <i>Q</i> mijlocul lui [<i>AC</i>].',
      concluzie: '<i>PQ</i> = (<i>B</i> − <i>b</i>) : 2.',
      pasi: [
        'Fie <i>M</i> mijlocul lui [<i>AD</i>]. În Δ<i>ABD</i>, <i>MP</i> este linie mijlocie: <i>MP</i> ∥ <i>AB</i> și <i>MP</i> = <i>B</i> : 2.',
        'În Δ<i>ACD</i>, <i>MQ</i> este linie mijlocie: <i>MQ</i> ∥ <i>CD</i> și <i>MQ</i> = <i>b</i> : 2.',
        '<i>AB</i> ∥ <i>CD</i>, deci <i>MP</i> și <i>MQ</i> sunt paralele cu aceeași dreaptă și trec prin <i>M</i>: <i>M</i>, <i>P</i>, <i>Q</i> sunt coliniare.',
        '<i>P</i> și <i>Q</i> sunt de aceeași parte a dreptei <i>AD</i> (partea lui <i>B</i> și <i>C</i>), deci <i>Q</i> ∈ semidreapta [<i>MP</i>.',
        '<i>MQ</i> = <i>b</i> : 2 < <i>B</i> : 2 = <i>MP</i>, deci <i>Q</i> ∈ [<i>MP</i>], iar <i>PQ</i> = <i>MP</i> − <i>MQ</i> = (<i>B</i> − <i>b</i>) : 2. ∎',
      ],
    },
  ],
  build(variant) {
    const v = shapeVerts('oarecare', variant);
    const T = new TrapScene(v, 'demonstrația pentru segmentul dintre mijloacele diagonalelor');
    const M = mid(v.A, v.D);
    const N = mid(v.B, v.C);
    const P = mid(v.B, v.D);
    const Q = mid(v.A, v.C);
    T.seg('AC', v.A, v.C, 'aux', 'aux').seg('BD', v.B, v.D, 'aux', 'aux');
    // Literele P și Q stau deasupra liniei; valorile: b : 2 sus, B : 2 jos, PQ și mai jos.
    T.point('P', P, 'P', pt(P.x + 6, P.y + 30), 13).point('Q', Q, 'Q', pt(Q.x - 6, Q.y + 30), 13);
    T.point('M', M, 'M', T.center);
    T.fill('ABD', [v.A, v.B, v.D], 'fill-piece blue');
    T.seg('MP', M, P, 'ink-line');
    T.label('lMP', pt((M.x + P.x) / 2, M.y + 15), 'MP = B : 2', 'lbl val');
    T.fill('ACD', [v.A, v.C, v.D], 'fill-piece blue');
    T.seg('MQ', M, Q, 'ink-line');
    T.label('lMQ', pt(M.x + 34, M.y - 30), 'MQ = b : 2', 'lbl val');
    T.seg('MN', M, N, 'aux dashed', 'aux');
    T.point('N', N, 'N', T.center);
    T.seg('PQ', Q, P, 'em-line');
    T.label('lPQ', pt((P.x + Q.x) / 2, P.y + 34), 'PQ = (B − b) : 2', 'lbl val em');
    return {
      scene: T.sc,
      steps: [
        {
          text: 'Desenăm diagonalele <i>AC</i> și <i>BD</i>. <i>P</i> e mijlocul lui <i>BD</i>, iar <i>Q</i> e mijlocul lui <i>AC</i>. Vrem lungimea lui <i>PQ</i>.',
          because: "ipoteza e punctul de plecare: scriem ce se dă și ce vrem să aflăm",
          focus: ['AC','BD'],
          apply: (s, a) => s.show(['AC', 'BD', 'P-dot', 'P-lbl', 'Q-dot', 'Q-lbl'], a),
        },
        {
          text: 'Luăm și <i>M</i>, mijlocul lui <i>AD</i>. În triunghiul <i>ABD</i>, <i>M</i> și <i>P</i> sunt mijloace de laturi, deci <i>MP</i> e linie mijlocie: <i>MP</i> ∥ <i>AB</i> și <i>MP</i> = <i>B</i> : 2.',
          because: "linia mijlocie a unui triunghi unește mijloacele a două laturi, e paralelă cu a treia și are jumătate din ea",
          focus: ['MP'],
          apply: async (s, a) => {
            await s.show(['M-dot', 'M-lbl', 'ABD'], a);
            await s.show(['MP', 'lMP'], a);
          },
        },
        {
          text: 'În triunghiul <i>ACD</i>, <i>M</i> și <i>Q</i> sunt mijloace de laturi, deci <i>MQ</i> ∥ <i>CD</i> și <i>MQ</i> = <i>b</i> : 2.',
          because: "același motiv, în triunghiul ACD",
          focus: ['MQ'],
          apply: async (s, a) => {
            s.hide(['ABD']);
            await s.show(['ACD'], a);
            await s.show(['MQ', 'lMQ'], a);
          },
        },
        {
          text: 'Prin <i>M</i> trece o singură paralelă la baze. <i>MP</i> și <i>MQ</i> sunt amândouă paralele cu bazele, deci <i>Q</i> și <i>P</i> stau pe aceeași dreaptă: chiar pe linia mijlocie <i>MN</i>.',
          because: "printr-un punct exterior unei drepte trece o singură paralelă la ea",
          focus: ['MN'],
          apply: (s, a) => {
            s.hide(['ACD']);
            return s.show(['MN', 'N-dot', 'N-lbl'], a);
          },
        },
        {
          text: 'Cum <i>b</i> : 2 e mai mic decât <i>B</i> : 2, punctul <i>Q</i> e între <i>M</i> și <i>P</i>. Deci <b><i>PQ</i> = <i>MP</i> − <i>MQ</i> = (<i>B</i> − <i>b</i>) : 2</b>.',
          because: "P și Q sunt de aceeași parte a dreptei AD (partea lui B și C), deci pe aceeași semidreaptă din M; MQ < MP, deci Q e între M și P, iar PQ = MP − MQ",
          focus: ['PQ'],
          apply: async (s, a) => {
            await s.show(['PQ'], a);
            await s.show(['lPQ'], a);
          },
        },
      ],
    };
  },
};

const ex = (() => {
  const B = 18;
  const b = 10;
  const Lm = linieMijlocie(B, b);
  const Ls = segmentDiagonale(B, b);
  return {
    problem: `<p>Trapezul <i>ABCD</i> are bazele <i>AB</i> = ${n(B)} cm și <i>CD</i> = ${n(b)} cm. Află lungimea liniei mijlocii <i>MN</i> și lungimea segmentului <i>PQ</i> dintre mijloacele diagonalelor.</p>`,
    figure: () => sketch({ kind: 'oarecare', B, b, h: 6, offset: 3, midline: true, Ls: true, unknown: 'Ls', labels: { AB: `${n(B)} cm`, CD: `${n(b)} cm`, Ls: 'PQ = ?' } }),
    steps: [
      `Linia mijlocie: ${calc(`MN = (${n(B)} + ${n(b)}) : 2 = ${n(B + b)} : 2 = ${n(Lm)} cm`)}`,
      `Segmentul dintre mijloacele diagonalelor: ${calc(`PQ = (${n(B)} − ${n(b)}) : 2 = ${n(B - b)} : 2 = ${n(Ls)} cm`)}`,
      `Verificare: <i>PQ</i> e o bucată din <i>MN</i>, deci trebuie să fie mai mic. ${calc(`${n(Ls)} < ${n(Lm)}`)}`,
    ],
    answer: `Răspuns: <span class="mono">MN = ${n(Lm)} cm</span>, <span class="mono">PQ = ${n(Ls)} cm</span>.`,
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'ls-din-baze',
    make(rng) {
      const { B, b } = bases(rng);
      const Ls = segmentDiagonale(B, b);
      return {
        type: 'numeric',
        prompt: `<p>Bazele unui trapez au ${n(B)} cm și ${n(b)} cm. Cât are segmentul dintre mijloacele diagonalelor?</p>`,
        answer: Ls,
        unit: 'cm',
        mistakes: [
          { value: B - b, msg: `Ai scăzut bazele (${n(B - b)}), dar n-ai împărțit la 2.` },
          { value: linieMijlocie(B, b), msg: 'Ai calculat linia mijlocie. Pentru segmentul dintre diagonale bazele se scad.' },
          { value: B + b, msg: 'Ai adunat bazele. Aici se scad, apoi se împarte la 2.' },
        ],
        hints: ['Formula seamănă cu cea a liniei mijlocii, dar cu minus.', `Scade bazele: ${n(B)} − ${n(b)} = ${n(B - b)}.`, 'Împarte rezultatul la 2.'],
        help: { words: `Segmentul dintre mijloacele diagonalelor = (B − b) : 2. Se scad bazele.`, life: `Diagonalele sunt ca două bețe încrucișate între baze. Mijloacele lor stau pe linia mijlocie, la (B − b) : 2 unul de altul.`, steps: [`Bazele: ${n(B)} cm și ${n(b)} cm.`, `B − b = ${n(B - b)}.`, `Ls = (B − b) : 2.`, `Ls = ${n(Ls)} cm.`] },
        explain: `<p>${calc(`Ls = (${n(B)} − ${n(b)}) : 2 = ${n(Ls)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'baza-mare-din-lm-ls',
    make(rng) {
      const { B, b } = bases(rng, { even: true });
      const Lm = linieMijlocie(B, b);
      const Ls = segmentDiagonale(B, b);
      return {
        type: 'numeric',
        prompt: `<p>Într-un trapez, linia mijlocie are ${n(Lm)} cm, iar segmentul dintre mijloacele diagonalelor are ${n(Ls)} cm. Cât are baza mare?</p>`,
        answer: B,
        unit: 'cm',
        mistakes: [
          { value: b, msg: `${n(b)} e baza mică (Lm − Ls). Baza mare e Lm + Ls.` },
          { value: (Lm + Ls) / 2, msg: 'Ai împărțit la 2 suma Lm + Ls. Baza mare e chiar Lm + Ls, fără împărțire.' },
          { value: 2 * (Lm + Ls), msg: 'Nu mai trebuie dublat. Adună doar cele două segmente.' },
        ],
        hints: [
          'Scrie ambele formule: Lm = (B + b) : 2 și Ls = (B − b) : 2.',
          'Adună-le: b se reduce cu −b.',
          `Lm + Ls = (B + b + B − b) : 2 = 2B : 2 = B. Deci B = ${n(Lm)} + ${n(Ls)}.`,
        ],
        help: { words: `Lm = (B + b) : 2 și Ls = (B − b) : 2. Le aduni.`, life: `Media bazelor plus jumătate din diferență dă baza mare.`, steps: [`Lm + Ls = (B + b + B − b) : 2.`, `Termenii cu b se reduc.`, `Lm + Ls = B = ${n(Lm)} + ${n(Ls)}.`, `Baza mare are ${n(B)} cm.`] },
        explain: `<p>${calc(`B = Lm + Ls = ${n(Lm)} + ${n(Ls)} = ${n(B)} cm`)} (și <i>b</i> = Lm − Ls = ${n(b)} cm).</p>`,
      };
    },
  },
  {
    id: 'baza-mica-din-ls',
    make(rng) {
      const { B, b } = bases(rng, { even: true, minB: 9 });
      const Ls = segmentDiagonale(B, b);
      return {
        type: 'numeric',
        prompt: `<p>Baza mare a unui trapez are ${n(B)} cm, iar segmentul dintre mijloacele diagonalelor are ${n(Ls)} cm. Cât are baza mică?</p>`,
        answer: b,
        unit: 'cm',
        mistakes: [
          { value: B - Ls, msg: 'Ai scăzut Ls o singură dată. Ls e doar jumătate din diferența B − b.' },
          { value: 2 * Ls, msg: `${n(2 * Ls)} e diferența B − b, nu baza mică.` },
          { value: B + 2 * Ls, msg: 'Baza mică trebuie să iasă mai mică decât baza mare. Scade, nu aduna.' },
        ],
        hints: [
          'Ls = (B − b) : 2. Ce număr, împărțit la 2, dă Ls?',
          `B − b = 2 · ${n(Ls)} = ${n(2 * Ls)}.`,
          `Deci b = ${n(B)} − ${n(2 * Ls)}.`,
        ],
        help: { words: `Ls = (B − b) : 2. Cunoști Ls și baza mare B.`, life: `Știi cu cât e mai scurtă baza mică decât cea mare: de două ori Ls. Din asta afli baza mică.`, steps: [`B − b = 2 · ${n(Ls)} = ${n(2 * Ls)}.`, `b = B − ${n(2 * Ls)}.`, `b = ${n(B)} − ${n(2 * Ls)}.`, `Baza mică are ${n(b)} cm.`] },
        explain: `<p>${calc(`B − b = 2 · ${n(Ls)} = ${n(2 * Ls)}`)}${calc(`b = ${n(B)} − ${n(2 * Ls)} = ${n(b)} cm`)}</p>`,
      };
    },
  },
];

export const lsQuiz: QuestionGen[] = [
  {
    id: 'ls-calc',
    make(rng) {
      const { B, b } = bases(rng);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul <i>ABCD</i> are <i>AB</i> = ${n(B)} cm și <i>CD</i> = ${n(b)} cm. <i>M</i> este mijlocul lui <i>AD</i>, iar <i>Q</i> mijlocul diagonalei <i>AC</i>. Cât are <i>MQ</i>?</p>`,
        figure: () => sketch({ kind: 'oarecare', B, b, h: Math.max(3, B / 3), midline: true, Ls: true, labels: { AB: `${n(B)} cm`, CD: `${n(b)} cm` } }),
        answer: b / 2,
        unit: 'cm',
        mistakes: [
          { value: B / 2, msg: 'Atât are MP, în triunghiul ABD. MQ stă în triunghiul ACD, unde latura paralelă cu el e CD.' },
          { value: segmentDiagonale(B, b), msg: 'Acesta e PQ, segmentul dintre mijloacele diagonalelor. MQ e linie mijlocie în triunghiul ACD.' },
          { value: b, msg: 'MQ e linie mijlocie în triunghiul ACD: are jumătate din CD.' },
        ],
        explain: `<p>În triunghiul <i>ACD</i>, <i>MQ</i> este linie mijlocie.${calc(`MQ = ${n(b)} : 2 = ${n(b / 2)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'ls-unde-stau',
    make: () => ({
      type: 'choice',
      prompt: '<p>Mijloacele celor două diagonale ale unui trapez se află mereu:</p>',
      options: [
        { text: 'pe linia mijlocie', correct: true },
        { text: 'pe baza mare', why: 'Nu. Mijlocul unei diagonale e la jumătatea înălțimii, nu jos pe bază.' },
        { text: 'în același punct', why: 'Asta se întâmplă la paralelogram. La trapez cele două mijloace sunt diferite, iar distanța dintre ele e (B − b) : 2.' },
        { text: 'pe înălțimea dusă din D', why: 'Nu, în general nu.' },
      ],
      explain: 'Am văzut în demonstrație: <i>P</i> și <i>Q</i> sunt pe paralela la baze dusă prin <i>M</i>.',
    }),
  },
  {
    id: 'ls-baza-mica',
    make(rng) {
      const { B, b } = bases(rng, { even: true });
      const Lm = linieMijlocie(B, b);
      const Ls = segmentDiagonale(B, b);
      return {
        type: 'numeric',
        prompt: `<p>Linia mijlocie are ${n(Lm)} cm, iar segmentul dintre mijloacele diagonalelor are ${n(Ls)} cm. Cât are baza mică?</p>`,
        answer: b,
        unit: 'cm',
        mistakes: [
          { value: B, msg: `Ai adunat și ai obținut baza mare (${n(B)}). Baza mică e Lm − Ls.` },
          { value: (Lm - Ls) / 2, msg: 'Nu mai împărți la 2. Lm − Ls dă direct baza mică.' },
        ],
        explain: `<p>${calc(`b = Lm − Ls = ${n(Lm)} − ${n(Ls)} = ${n(b)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'ls-diferenta',
    make(rng) {
      const d = rng.int(2, 14);
      return {
        type: 'numeric',
        prompt: `<p>Baza mare a unui trapez e cu ${n(d)} cm mai lungă decât baza mică. Cât are segmentul dintre mijloacele diagonalelor?</p>`,
        answer: d / 2,
        unit: 'cm',
        mistakes: [{ value: d, msg: `${n(d)} e diferența B − b. Ls e jumătate din ea.` }],
        explain: `<p>Nu trebuie să știi bazele: ${calc(`Ls = (B − b) : 2 = ${n(d)} : 2 = ${n(d / 2)} cm`)}</p>`,
      };
    },
  },
];

export const segmentDiag: LessonDef = {
  id: 'segmentul-dintre-diagonale',
  title: 'Segmentul dintre mijloacele diagonalelor',
  short: 'Ls = (B − b) : 2',
  kind: 'full',
  scope: 'orice trapez',
  statement: `
    <p>Ia mijlocul fiecărei diagonale: <i>P</i> pe <i>BD</i> și <i>Q</i> pe <i>AC</i>. Lungimea segmentului <i>PQ</i> o notăm <i>Ls</i>.</p>
    <p>La orice trapez, <i>Ls</i> e <b>jumătate din diferența bazelor</b>. În plus, <i>P</i> și <i>Q</i> stau chiar pe linia mijlocie.</p>`,
  formula: `Ls = ${frac('B − b', '2')}<small>seamănă cu Lm, dar cu minus</small>`,
  margin: {
    statement: 'Lm + Ls = B și Lm − Ls = b. Fă calculul și o să vezi de ce.',
    explore: 'Strânge baza mică spre zero: Ls se apropie de Lm.',
    pitfalls: 'Ls e mereu mai mic decât Lm. Dacă îți iese mai mare, ai inversat formulele.',
  },
  explore: {
    intro: 'Trage de colțuri. Segmentul roșu <i>PQ</i> unește mijloacele diagonalelor și stă tot timpul pe linia mijlocie, cea punctată.',
    mount(host) {
      const fig = trapFigure({
        kind: 'oarecare',
        overlays: [
          segOverlay((m) => [m.v.A, m.v.C], 'aux', 'aux'),
          segOverlay((m) => [m.v.B, m.v.D], 'aux', 'aux'),
          segOverlay((m) => [m.M, m.N], 'aux dashed', 'aux'),
          segOverlay((m) => [m.Q, m.P], 'em-line'),
          pointOverlay((m) => m.P, 'P', pt(0, -14), 'pt em'),
          pointOverlay((m) => m.Q, 'Q', pt(0, -14), 'pt em'),
          textOverlay((m) => ({ p: pt((m.P.x + m.Q.x) / 2, m.P.y + 16), t: cmv(m.Ls) }), 'lbl val em'),
        ],
        readout: (m) => [
          { label: 'B = AB', value: cmv(m.B) },
          { label: 'b = CD', value: cmv(m.b) },
          { label: 'PQ măsurat', value: cmv(m.Ls), em: true },
        ],
        check: (m) => `Cu formula: (${num(m.B)} − ${num(m.b)}) : 2 = <b>${num(segmentDiagonale(m.B, m.b))} cm</b>.`,
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'B = 14, b = 6, deci Ls = (14 + 6) : 2 = 10 cm.',
      why: 'Cu plus ai calculat linia mijlocie. PQ e doar o bucată din ea, deci trebuie să iasă mai mic.',
      right: 'Ls = (14 − 6) : 2 = 4 cm.',
    },
    {
      wrong: 'B = 14, b = 6, deci Ls = 14 − 6 = 8 cm.',
      why: 'Lipsește împărțirea la 2. Diferența bazelor se înjumătățește: PQ e jumătate din ea, nu toată.',
      right: 'Ls = (14 − 6) : 2 = 4 cm.',
    },
    {
      wrong: 'PQ unește mijlocul lui AD cu mijlocul lui BC.',
      why: 'Acelea sunt M și N, iar MN e linia mijlocie întreagă.',
      right: 'P și Q sunt mijloacele diagonalelor BD și AC.',
    },
  ],
  exercises,
  quiz: lsQuiz,
};
