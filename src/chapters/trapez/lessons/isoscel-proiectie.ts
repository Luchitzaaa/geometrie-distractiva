import type { LessonDef, QuestionGen, ExerciseGen } from '../../../core/types';
import { trapFigure, segOverlay, textOverlay, pathOverlay, pointOverlay } from '../figure';
import { ticksPath, rightAnglePath } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { cmv, num } from '../../../core/format';
import { TrapScene, shapeVerts, n, frac, calc, isoWithLeg, bases } from '../kit';
import { sketch } from '../sketch';
import { proiectieIsoscel, inaltimeIsoscel, aria } from '../formulas';
import { ISO_DEF } from './isoscel-unghiuri';

const proof: LessonDef['proof'] = {
  intro: 'Coborâm perpendiculare din capetele bazei mici și împărțim baza mare în trei bucăți.',
  hypothesis: 'Trapez isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>, <i>AD</i> = <i>BC</i>); <i>DE</i> ⊥ <i>AB</i>, <i>CF</i> ⊥ <i>AB</i>, <i>E</i>, <i>F</i> ∈ [<i>AB</i>].',
  conclusion: '<i>AE</i> = (<i>B</i> − <i>b</i>) : 2.',
  academic: [
    {
      title: 'Proiecția laturii neparalele',
      teorema: 'Într-un trapez isoscel, proiecția laturii neparalele pe baza mare are lungimea (B − b) : 2.',
      ipoteza: '<i>ABCD</i> trapez isoscel, <i>AB</i> ∥ <i>CD</i>, <i>AB</i> = <i>B</i> > <i>CD</i> = <i>b</i>, <i>AD</i> = <i>BC</i>; <i>DE</i> ⊥ <i>AB</i>, <i>CF</i> ⊥ <i>AB</i>, <i>E</i>, <i>F</i> ∈ [<i>AB</i>].',
      concluzie: '<i>AE</i> = (<i>B</i> − <i>b</i>) : 2.',
      pasi: [
        '<i>DE</i> ∥ <i>CF</i> și <i>DC</i> ∥ <i>EF</i>; <i>DEFC</i> are m(∢<i>DEF</i>) = 90°, deci este dreptunghi. Rezultă <i>EF</i> = <i>DC</i> = <i>b</i>.',
        'În Δ<i>ADE</i> și Δ<i>BCF</i>: <i>AD</i> = <i>BC</i> (ipoteză), <i>DE</i> = <i>CF</i> (distanța dintre bazele paralele, lecția „Ce este un trapez”), m(∢<i>E</i>) = m(∢<i>F</i>) = 90°. Rezultă Δ<i>ADE</i> ≡ Δ<i>BCF</i> (I.C.), deci <i>AE</i> = <i>FB</i>.',
        '<i>D</i> și <i>C</i> sunt în aceeași ordine ca <i>A</i> și <i>B</i>, deci <i>E</i> e între <i>A</i> și <i>F</i>. Cu <i>E</i>, <i>F</i> ∈ [<i>AB</i>]: <i>AB</i> = <i>AE</i> + <i>EF</i> + <i>FB</i>, adică <i>B</i> = 2 · <i>AE</i> + <i>b</i>.',
        'De aici <i>AE</i> = (<i>B</i> − <i>b</i>) : 2. ∎',
      ],
    },
  ],
  build(variant) {
    // figura e ridicată puțin, ca sub bază să încapă două rânduri de calcul
    const v = shapeVerts('isoscel', variant, 205);
    const T = new TrapScene(v, 'proiecția laturii neparalele pe baza mare');
    const E = pt(v.D.x, v.A.y);
    const F = pt(v.C.x, v.B.y);
    T.ticks('tAD', v.A, v.D, 1).ticks('tBC', v.B, v.C, 1);
    T.seg('DE', v.D, E, 'ink-line dashed').seg('CF', v.C, F, 'ink-line dashed');
    T.right('rE', E, v.D, v.B).right('rF', F, v.C, v.A);
    T.label('lE', pt(E.x, E.y + 16), 'E', 'lbl small').label('lF', pt(F.x, F.y + 16), 'F', 'lbl small');
    T.seg('EF', E, F, 'ink-line');
    T.label('lEF', pt((E.x + F.x) / 2, E.y + 16), 'EF = b', 'lbl val');
    T.seg('AE', v.A, E, 'em-line').seg('FB', F, v.B, 'em-line');
    T.ticks('tAE', v.A, E, 2, 'mark em').ticks('tFB', F, v.B, 2, 'mark em');
    T.label('lAB', pt((v.A.x + v.B.x) / 2, v.A.y + 38), 'B = AE + b + FB = 2 · AE + b', 'lbl val');
    T.label('lRes', pt((v.A.x + v.B.x) / 2, v.A.y + 60), 'AE = FB = (B − b) : 2', 'lbl val em');
    return {
      scene: T.sc,
      steps: [
        {
          text: 'Trapezul <i>ABCD</i> e isoscel: <i>AD</i> = <i>BC</i>.',
          because: "ipoteza e punctul de plecare: scriem ce se dă",
          focus: ['tAD','tBC'],
          apply: (s, a) => s.show(['tAD', 'tBC'], a),
        },
        {
          text: 'Din <i>D</i> coborâm perpendiculara pe baza mare. Ea cade în punctul <i>E</i>. Segmentul <i>AE</i> e <b>proiecția</b> laturii <i>AD</i> pe baza mare: „umbra” ei pe bază.',
          because: "prin D trece o singură perpendiculară pe AB; AE e „umbra” lui AD pe bază",
          focus: ['DE','rE'],
          apply: async (s, a) => {
            await s.show(['DE'], a);
            await s.show(['rE', 'lE'], a);
          },
        },
        {
          text: 'La fel din <i>C</i>: perpendiculara cade în <i>F</i>, iar <i>FB</i> e proiecția lui <i>BC</i>.',
          because: "același motiv",
          focus: ['CF','rF'],
          apply: async (s, a) => {
            await s.show(['CF'], a);
            await s.show(['rF', 'lF'], a);
          },
        },
        {
          text: '<i>DCFE</i> are toate unghiurile drepte, deci e dreptunghi. Laturile lui opuse sunt egale: <i>EF</i> = <i>DC</i> = <i>b</i>.',
          because: "un patrulater cu patru unghiuri drepte este dreptunghi; laturile opuse ale dreptunghiului sunt egale",
          focus: ['EF'],
          apply: (s, a) => s.show(['EF', 'lEF'], a),
        },
        {
          text: 'Triunghiurile <i>ADE</i> și <i>BCF</i> sunt congruente (am văzut în lecția 5), deci <i>AE</i> = <i>FB</i>.',
          because: "două triunghiuri dreptunghice cu ipotenuza egală și o catetă egală sunt congruente (cazul IC), ca în lecția 5",
          focus: ['AE','FB'],
          apply: (s, a) => s.show(['AE', 'FB', 'tAE', 'tFB'], a),
        },
        {
          text: 'Baza mare e formată din trei bucăți: <i>B</i> = <i>AE</i> + <i>b</i> + <i>FB</i> = 2 · <i>AE</i> + <i>b</i>. De aici <b><i>AE</i> = (<i>B</i> − <i>b</i>) : 2</b>.',
          because: "E și F sunt pe [AB], iar E e între A și F (D și C sunt în aceeași ordine ca A și B), deci AB = AE + EF + FB",
          focus: ['AE','FB'],
          apply: async (s, a) => {
            await s.show(['lAB'], a);
            await s.show(['lRes'], a);
          },
        },
      ],
    };
  },
};

const ex = (() => {
  const B = 20;
  const b = 8;
  const l = 10;
  const p = proiectieIsoscel(B, b);
  const hh = inaltimeIsoscel(l, B, b);
  return {
    problem: `<p>Trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are <i>AB</i> = ${n(B)} cm, <i>CD</i> = ${n(b)} cm și <i>AD</i> = ${n(l)} cm. Află înălțimea și aria trapezului.</p>`,
    figure: () => sketch({ kind: 'isoscel', B, b, h: hh, height: 'D', equalLegs: true, unknown: 'h', labels: { AB: `${n(B)} cm`, CD: `${n(b)} cm`, AD: `${n(l)}`, h: 'h = ?', proj: 'AE' } }),
    steps: [
      `Ducem înălțimea <i>DE</i>. Proiecția laturii <i>AD</i> pe baza mare: ${calc(`AE = (${n(B)} − ${n(b)}) : 2 = ${n(p)} cm`)}`,
      `Triunghiul <i>ADE</i> e dreptunghic în <i>E</i>. Cu teorema lui Pitagora: ${calc(`DE² = AD² − AE² = ${n(l * l)} − ${n(p * p)} = ${n(hh * hh)}`)}`,
      `Deci ${calc(`h = DE = ${n(hh)} cm`)}`,
      `Aria: ${calc(`(${n(B)} + ${n(b)}) · ${n(hh)} : 2 = ${n(aria(B, b, hh))} cm²`)}`,
    ],
    answer: `Răspuns: <span class="mono">h = ${n(hh)} cm</span>, <span class="mono">aria = ${n(aria(B, b, hh))} cm²</span>.`,
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'proj-din-baze',
    make(rng) {
      const { B, b } = bases(rng, { even: true });
      const p = proiectieIsoscel(B, b);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul isoscel <i>ABCD</i> are bazele de ${n(B)} cm și ${n(b)} cm. Cât are proiecția laturii <i>AD</i> pe baza mare?</p>`,
        answer: p,
        unit: 'cm',
        mistakes: [
          { value: B - b, msg: 'B − b e suma celor două proiecții (stânga și dreapta). Una singură e jumătate.' },
          { value: (B + b) / 2, msg: 'Asta e linia mijlocie. Proiecția se obține din diferența bazelor.' },
        ],
        hints: ['Baza mare = proiecția din stânga + baza mică + proiecția din dreapta.', `Cele două proiecții împreună: ${n(B)} − ${n(b)} = ${n(B - b)}.`, 'Sunt egale, deci împarte la 2.'],
        help: { words: `În trapezul isoscel, cele două proiecții sunt egale. Baza mare le conține pe amândouă.`, life: `La un acoperiș simetric, baza mare iese la fel de mult în stânga și în dreapta față de baza mică.`, steps: [`Cele două proiecții fac ${n(B)} − ${n(b)} = ${n(B - b)} cm.`, `Sunt egale, deci împarți la 2.`, `${n(B - b)} : 2.`, `Proiecția are ${n(p)} cm.`] },
        explain: `<p>${calc(`AE = (${n(B)} − ${n(b)}) : 2 = ${n(p)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'proj-inaltime',
    make(rng) {
      const t = isoWithLeg(rng);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul isoscel <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) are <i>AB</i> = ${n(t.B)} cm, <i>CD</i> = ${n(t.b)} cm și laturile neparalele de ${n(t.l)} cm. Cât e înălțimea?</p>`,
        figure: () => sketch({ kind: 'isoscel', B: t.B, b: t.b, h: t.h, height: 'D', equalLegs: true, unknown: 'h', labels: { AB: `${n(t.B)} cm`, CD: `${n(t.b)} cm`, AD: `${n(t.l)}`, h: '?' } }),
        answer: t.h,
        unit: 'cm',
        mistakes: [
          { value: Math.sqrt(t.l * t.l - (t.B - t.b) ** 2), msg: 'Ai folosit B − b ca proiecție. Proiecția e (B − b) : 2.' },
          { value: t.l, msg: 'Latura oblică e ipotenuza, mai lungă decât înălțimea.' },
          { value: t.l - t.p, msg: 'Pitagora nu înseamnă scădere de laturi: lucrezi cu pătratele lor.' },
        ].filter((x) => Number.isFinite(x.value)),
        hints: [
          `Proiecția: AE = (${n(t.B)} − ${n(t.b)}) : 2 = ${n(t.p)}.`,
          'Triunghiul ADE e dreptunghic: AD e ipotenuza, AE și DE sunt catetele.',
          `h² = ${n(t.l)}² − ${n(t.p)}² = ${n(t.l * t.l)} − ${n(t.p * t.p)}.`,
        ],
        help: { words: `Proiecția AE se află din baze. Apoi triunghiul ADE e dreptunghic.`, life: `O scară sprijinită de perete: scara e latura neparalelă, iar înălțimea e cât urcă ea pe perete.`, steps: [`AE = (${n(t.B)} − ${n(t.b)}) : 2 = ${n(t.p)}.`, `h² = AD² − AE² = ${n(t.l * t.l)} − ${n(t.p * t.p)}.`, `h² = ${n(t.h * t.h)}.`, `h = ${n(t.h)} cm.`] },
        explain: `<p>${calc(`AE = ${n(t.p)}`)}${calc(`h² = ${n(t.l * t.l)} − ${n(t.p * t.p)} = ${n(t.h * t.h)}, h = ${n(t.h)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'proj-arie',
    make(rng) {
      const t = isoWithLeg(rng);
      const A = aria(t.B, t.b, t.h);
      return {
        type: 'numeric',
        prompt: `<p>Un trapez isoscel are bazele de ${n(t.B)} cm și ${n(t.b)} cm, iar laturile neparalele de ${n(t.l)} cm. Află aria.</p>`,
        answer: A,
        unit: 'cm²',
        mistakes: [
          { value: aria(t.B, t.b, t.l), msg: 'Ai folosit latura oblică drept înălțime. Înălțimea se află cu Pitagora.' },
          { value: (t.B + t.b) * t.h, msg: 'Ai găsit bine înălțimea, dar ai uitat împărțirea la 2 din formula ariei.' },
        ],
        hints: ['Lipsește înălțimea. O afli din triunghiul dreptunghic de la colț.', `Proiecția e ${n(t.p)}, deci h² = ${n(t.l)}² − ${n(t.p)}².`, `h = ${n(t.h)}. Acum (B + b) · h : 2.`],
        help: { words: `Lipsește înălțimea. O afli dintr-un triunghi dreptunghic de la colț.`, life: `La un teren în formă de trapez afli întâi înălțimea, apoi suprafața.`, steps: [`Proiecția = (${n(t.B)} − ${n(t.b)}) : 2 = ${n(t.p)}.`, `h² = ${n(t.l)}² − ${n(t.p)}², deci h = ${n(t.h)}.`, `Aria = (B + b) · h : 2.`, `Aria este ${n(A)} cm².`] },
        explain: `<p>${calc(`h = ${n(t.h)} cm`)}${calc(`aria = (${n(t.B)} + ${n(t.b)}) · ${n(t.h)} : 2 = ${n(A)} cm²`)}</p>`,
      };
    },
  },
];

export const isoProjQuiz: QuestionGen[] = [
  {
    id: 'proj-calc',
    make(rng) {
      const { B, b } = bases(rng, { even: true });
      const p = proiectieIsoscel(B, b);
      return {
        type: 'numeric',
        prompt: `<p>În trapezul isoscel <i>ABCD</i> ducem <i>DE</i> ⊥ <i>AB</i> și <i>CF</i> ⊥ <i>AB</i>. Știm <i>AB</i> = ${n(B)} cm și <i>CD</i> = ${n(b)} cm. Cât are <i>AF</i>?</p>`,
        answer: p + b,
        unit: 'cm',
        mistakes: [
          { value: p, msg: 'Atât are AE. Până în F mai este și EF, egal cu baza mică.' },
          { value: B - b, msg: 'Acestea sunt cele două proiecții la un loc. AF are o proiecție și segmentul EF.' },
          { value: b, msg: 'Atât are EF. Mai adaugă proiecția AE.' },
        ],
        explain: `<p>${calc(`AE = (${n(B)} − ${n(b)}) : 2 = ${n(p)} cm`)}${calc(`AF = AE + EF = ${n(p)} + ${n(b)} = ${n(p + b)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'proj-h',
    make(rng) {
      const t = isoWithLeg(rng);
      return {
        type: 'numeric',
        prompt: `<p>Trapez isoscel: <i>B</i> = ${n(t.B)} cm, <i>b</i> = ${n(t.b)} cm, latura neparalelă ${n(t.l)} cm. Cât e înălțimea?</p>`,
        answer: t.h,
        unit: 'cm',
        mistakes: [
          { value: Math.sqrt(t.l * t.l - (t.B - t.b) ** 2), msg: 'Ai luat toată diferența B − b ca proiecție. La isoscel ea se împarte la 2.' },
          { value: t.l, msg: 'Latura oblică nu e înălțimea.' },
        ].filter((x) => Number.isFinite(x.value)),
        explain: `<p>${calc(`proiecția = ${n(t.p)}`)}${calc(`h = √(${n(t.l * t.l)} − ${n(t.p * t.p)}) = ${n(t.h)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'proj-care',
    make: () => ({
      type: 'choice',
      prompt: '<p>În trapezul isoscel <i>ABCD</i>, <i>DE</i> ⊥ <i>AB</i> cu <i>E</i> pe <i>AB</i>. Proiecția laturii <i>AD</i> pe baza mare este segmentul:</p>',
      options: [
        { text: 'AE', correct: true },
        { text: 'DE', why: 'DE e înălțimea, perpendiculara însăși. Proiecția e pe bază.' },
        { text: 'EB', why: 'EB conține și baza mică, plus cealaltă proiecție.' },
        { text: 'AD', why: 'AD e latura care se proiectează, nu proiecția ei.' },
      ],
      explain: 'Proiecția e bucata de bază dintre <i>A</i> și piciorul perpendicularei.',
    }),
  },
  {
    id: 'proj-baza-mare',
    make(rng) {
      const b = rng.int(3, 12);
      const p = rng.int(2, 7);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul isoscel <i>ABCD</i> are baza mică de ${n(b)} cm, iar proiecția fiecărei laturi neparalele pe baza mare are ${n(p)} cm. Cât are baza mare?</p>`,
        answer: b + 2 * p,
        unit: 'cm',
        mistakes: [
          { value: b + p, msg: 'La fiecare capăt al bazei mari e câte o proiecție, deci o aduni de două ori.' },
          { value: 2 * (b + p), msg: 'Baza mică se pune o singură dată: B = proiecție + b + proiecție.' },
        ],
        explain: `<p>${calc(`B = ${n(p)} + ${n(b)} + ${n(p)} = ${n(b + 2 * p)} cm`)}</p>`,
      };
    },
  },
];

export const isoProiectie: LessonDef = {
  id: 'isoscel-proiectia',
  title: 'Trapezul isoscel: proiecția laturii neparalele',
  short: 'AE = (B − b) : 2',
  kind: 'full',
  scope: 'doar la trapezul isoscel',
  statement: `${ISO_DEF}
    <p>Coboară perpendiculara din <i>D</i> pe baza mare. Ea cade într-un punct <i>E</i>. Segmentul <i>AE</i> se numește <b>proiecția</b> laturii <i>AD</i> pe baza mare.</p>
    <p>La trapezul isoscel, proiecția are <b>jumătate din diferența bazelor</b>. La fel și proiecția lui <i>BC</i>, adică <i>FB</i>.</p>`,
  formula: `AE = FB = ${frac('B − b', '2')}`,
  margin: {
    statement: 'Proiecția e ca o umbră: lumina vine de sus, perpendicular pe bază.',
    explore: 'Bucățile roșii rămân egale între ele cât timp trapezul e isoscel.',
    example: 'Proiecția și Pitagora apar împreună în multe probleme cu trapez isoscel.',
    pitfalls: 'AE are aceeași lungime ca segmentul PQ dintre mijloacele diagonalelor, dar e alt segment.',
  },
  explore: {
    title: 'Încearcă pe orice trapez isoscel',
    intro: 'Trage de colțuri. Bucățile roșii sunt cele două proiecții, iar cea albastră din mijloc e egală cu baza mică.',
    mount(host) {
      const fig = trapFigure({
        kind: 'isoscel',
        overlays: [
          pathOverlay((m) => `${ticksPath(m.v.A, m.v.D, 1)} ${ticksPath(m.v.B, m.v.C, 1)}`, 'mark'),
          segOverlay((m) => [m.v.D, pt(m.v.D.x, m.v.A.y)], 'aux dashed', 'aux'),
          segOverlay((m) => [m.v.C, pt(m.v.C.x, m.v.A.y)], 'aux dashed', 'aux'),
          pathOverlay((m) => `${rightAnglePath(pt(m.v.D.x, m.v.A.y), m.v.D, m.v.B, 8)} ${rightAnglePath(pt(m.v.C.x, m.v.A.y), m.v.C, m.v.A, 8)}`, 'mark'),
          segOverlay((m) => [m.v.A, pt(m.v.D.x, m.v.A.y)], 'em-line'),
          segOverlay((m) => [pt(m.v.C.x, m.v.B.y), m.v.B], 'em-line'),
          pointOverlay((m) => pt(m.v.D.x, m.v.A.y), 'E', pt(0, 16)),
          pointOverlay((m) => pt(m.v.C.x, m.v.A.y), 'F', pt(0, 16)),
          textOverlay((m) => ({ p: pt((m.v.A.x + m.v.D.x) / 2, m.v.A.y - 12), t: cmv(m.projA) }), 'lbl val em'),
          textOverlay((m) => ({ p: pt((m.v.B.x + m.v.C.x) / 2, m.v.A.y - 12), t: cmv(m.projB) }), 'lbl val em'),
        ],
        readout: (m) => [
          { label: 'B', value: cmv(m.B) },
          { label: 'b', value: cmv(m.b) },
          { label: 'AE = FB', value: cmv(m.projA), em: true },
        ],
        check: (m) => `Cu formula: (${num(m.B)} − ${num(m.b)}) : 2 = <b>${num(proiectieIsoscel(m.B, m.b))} cm</b>.`,
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'B = 12, b = 6, deci AE = 12 − 6 = 6 cm.',
      why: 'Diferența bazelor se împarte în două bucăți egale, câte una la fiecare capăt.',
      right: 'AE = (12 − 6) : 2 = 3 cm.',
    },
    {
      wrong: 'AE = 3 cm și PQ = 3 cm, deci AE și PQ sunt același segment.',
      why: 'Au aceeași lungime, dar AE stă pe baza mare, iar PQ stă pe linia mijlocie, între diagonale.',
      right: 'Pentru B = 12 și b = 6, amândouă au (12 − 6) : 2 = 3 cm și sunt segmente diferite.',
    },
    {
      wrong: 'ABCD e trapez oarecare, deci AE = (B − b) : 2.',
      why: 'La un trapez oarecare, AE și FB pot fi diferite, deci nu poți împărți diferența în două.',
      right: 'Formula se folosește doar dacă AD = BC.',
    },
    {
      wrong: 'AD = 5 cm, AE = 3 cm, deci h = AD = 5 cm.',
      why: 'AD e ipotenuza triunghiului de la colț, iar înălțimea e o catetă, deci mai scurtă.',
      right: 'h² = 5² − 3² = 16, deci h = 4 cm.',
    },
  ],
  exercises,
  quiz: isoProjQuiz,
};
