import type { LessonDef, QuestionGen, ExerciseGen } from '../../../core/types';
import { trapFigure, segOverlay, textOverlay, pathOverlay, pointOverlay } from '../figure';
import { rightAnglePath } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { cmv, num } from '../../../core/format';
import { TrapScene, shapeVerts, n, calc, rightWithSlant, bases } from '../kit';
import { sketch } from '../sketch';
import { lateraDreptunghic, aria, perimetru } from '../formulas';

const proof: LessonDef['proof'] = {
  intro: 'Pornim de la un singur unghi drept și ajungem la tot restul. La final folosim teorema lui Pitagora.',
  build(variant) {
    const v = shapeVerts('dreptunghic', variant, 230, 10);
    const T = new TrapScene(v, 'trapezul dreptunghic');
    const F = pt(v.C.x, v.B.y);
    T.right('rA', v.A, v.B, v.D, 11).right('rD', v.D, v.C, v.A, 11);
    T.seg('AD', v.A, v.D, 'em-line');
    T.label('lh', pt(v.A.x - 14, (v.A.y + v.D.y) / 2), 'h', 'lbl em');
    T.seg('CF', v.C, F, 'aux dashed', 'aux');
    T.right('rF', F, v.C, v.B, 9);
    T.label('lF', pt(F.x, F.y + 16), 'F', 'lbl small');
    T.label('lAF', pt((v.A.x + F.x) / 2, v.A.y + 16), 'AF = b', 'lbl val');
    T.seg('FB', F, v.B, 'em-line');
    T.label('lFB', pt((F.x + v.B.x) / 2, v.B.y + 16), 'B − b', 'lbl val em');
    T.fill('CFB', [v.C, F, v.B], 'fill-piece red');
    T.label('lPit', pt((v.A.x + v.B.x) / 2, v.D.y - 36), 'BC² = h² + (B − b)²', 'lbl val em');
    return {
      scene: T.sc,
      steps: [
        {
          text: 'Trapezul <i>ABCD</i> are ∢<i>A</i> = 90°: latura <i>AD</i> e perpendiculară pe baza mare.',
          apply: (s, a) => s.show(['rA'], a),
        },
        {
          text: 'Din lecția 4 știm că ∢<i>A</i> + ∢<i>D</i> = 180°. Atunci ∢<i>D</i> = 180° − 90° = 90°. Unghiurile drepte vin mereu în pereche, pe aceeași latură.',
          apply: (s, a) => s.show(['rD'], a),
        },
        {
          text: '<i>AD</i> e perpendiculară pe ambele baze. Distanța dintre baze se măsoară exact pe o astfel de perpendiculară, așa că <b><i>AD</i> = <i>h</i></b>.',
          apply: (s, a) => s.show(['AD', 'lh'], a),
        },
        {
          text: 'Mai ducem <i>CF</i> ⊥ <i>AB</i>. Patrulaterul <i>AFCD</i> e dreptunghi, deci <i>AF</i> = <i>DC</i> = <i>b</i> și <i>CF</i> = <i>AD</i> = <i>h</i>. Pentru <i>FB</i> rămâne <i>B</i> − <i>b</i>.',
          apply: async (s, a) => {
            await s.show(['CF', 'rF', 'lF'], a);
            await s.show(['lAF', 'FB', 'lFB'], a);
          },
        },
        {
          text: 'Triunghiul <i>CFB</i> e dreptunghic în <i>F</i>. Cu teorema lui Pitagora găsești latura oblică: <i>BC</i>² = <i>h</i>² + (<i>B</i> − <i>b</i>)².',
          apply: async (s, a) => {
            await s.show(['CFB'], a);
            await s.show(['lPit'], a);
          },
        },
      ],
    };
  },
};

const ex = (() => {
  const B = 15;
  const b = 9;
  const hh = 8;
  const c = lateraDreptunghic(B, b, hh);
  const P = perimetru(B, c, b, hh);
  const A = aria(B, b, hh);
  return {
    problem: `<p>Trapezul dreptunghic <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>, ∢<i>A</i> = ∢<i>D</i> = 90°) are <i>AB</i> = ${n(B)} cm, <i>CD</i> = ${n(b)} cm și <i>AD</i> = ${n(hh)} cm. Află <i>BC</i>, perimetrul și aria.</p>`,
    figure: () => sketch({ kind: 'dreptunghic', B, b, h: hh, height: 'C', unknown: 'BC', labels: { AB: `${n(B)} cm`, CD: `${n(b)} cm`, AD: `${n(hh)}`, BC: '?' } }),
    steps: [
      `Ducem <i>CF</i> ⊥ <i>AB</i>. Atunci ${calc(`CF = AD = ${n(hh)} cm și FB = ${n(B)} − ${n(b)} = ${n(B - b)} cm`)}`,
      `În triunghiul dreptunghic <i>CFB</i>: ${calc(`BC² = ${n(hh)}² + ${n(B - b)}² = ${n(hh * hh)} + ${n((B - b) ** 2)} = ${n(c * c)}, deci BC = ${n(c)} cm`)}`,
      `Perimetrul: ${calc(`${n(B)} + ${n(c)} + ${n(b)} + ${n(hh)} = ${n(P)} cm`)}`,
      `Aria, cu <i>AD</i> drept înălțime: ${calc(`(${n(B)} + ${n(b)}) · ${n(hh)} : 2 = ${n(A)} cm²`)}`,
    ],
    answer: `Răspuns: <span class="mono">BC = ${n(c)} cm</span>, <span class="mono">P = ${n(P)} cm</span>, <span class="mono">aria = ${n(A)} cm²</span>.`,
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'drept-arie',
    make(rng) {
      const { B, b } = bases(rng, { maxB: 16 });
      const hh = rng.int(3, 10);
      const c = rng.int(1, 3) + Math.ceil(Math.hypot(B - b, hh));
      const A = aria(B, b, hh);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul dreptunghic <i>ABCD</i> (∢<i>A</i> = ∢<i>D</i> = 90°) are bazele de ${n(B)} cm și ${n(b)} cm și <i>AD</i> = ${n(hh)} cm. Cât e aria?</p>`,
        answer: A,
        unit: 'cm²',
        mistakes: [
          { value: (B + b) * hh, msg: 'Ai uitat împărțirea la 2 din formula ariei.' },
          { value: aria(B, b, c), msg: 'Ai folosit altă latură ca înălțime. La trapezul dreptunghic înălțimea e AD.' },
        ],
        hints: ['Care latură e perpendiculară pe baze?', `AD e chiar înălțimea, deci h = ${n(hh)}.`, `(${n(B)} + ${n(b)}) · ${n(hh)} : 2 = ?`],
        explain: `<p>${calc(`h = AD = ${n(hh)}`)}${calc(`aria = (${n(B)} + ${n(b)}) · ${n(hh)} : 2 = ${n(A)} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'drept-oblica',
    make(rng) {
      const t = rightWithSlant(rng);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul dreptunghic <i>ABCD</i> (∢<i>A</i> = ∢<i>D</i> = 90°) are <i>AB</i> = ${n(t.B)} cm, <i>CD</i> = ${n(t.b)} cm și <i>AD</i> = ${n(t.h)} cm. Cât are latura <i>BC</i>?</p>`,
        figure: () => sketch({ kind: 'dreptunghic', B: t.B, b: t.b, h: t.h, height: 'C', unknown: 'BC', labels: { AB: `${n(t.B)} cm`, CD: `${n(t.b)} cm`, AD: `${n(t.h)}`, BC: '?' } }),
        answer: t.c,
        unit: 'cm',
        mistakes: [
          { value: Math.hypot(t.h, (t.B - t.b) / 2), msg: 'Ai împărțit B − b la 2, ca la isoscel. Aici toată diferența e într-un singur colț.' },
          { value: t.h + (t.B - t.b), msg: 'La Pitagora aduni pătratele catetelor, nu catetele.' },
          { value: t.h, msg: 'AD e înălțimea. BC e latura oblică, mai lungă.' },
        ],
        hints: ['Ducem CF ⊥ AB. Ce lungime are FB?', `FB = ${n(t.B)} − ${n(t.b)} = ${n(t.B - t.b)}, iar CF = AD = ${n(t.h)}.`, `BC² = ${n(t.h)}² + ${n(t.B - t.b)}².`],
        explain: `<p>${calc(`BC² = ${n(t.h * t.h)} + ${n((t.B - t.b) ** 2)} = ${n(t.c * t.c)}, BC = ${n(t.c)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'drept-h-din-oblica',
    make(rng) {
      const t = rightWithSlant(rng);
      const A = aria(t.B, t.b, t.h);
      return {
        type: 'numeric',
        prompt: `<p>Un trapez dreptunghic are bazele de ${n(t.B)} cm și ${n(t.b)} cm, iar latura oblică de ${n(t.c)} cm. Află aria.</p>`,
        answer: A,
        unit: 'cm²',
        mistakes: [
          { value: aria(t.B, t.b, t.c), msg: 'Latura oblică nu e înălțimea. Înălțimea o afli din triunghiul dreptunghic de la colț.' },
          { value: (t.B + t.b) * t.h, msg: 'Înălțimea e bună, dar ai uitat împărțirea la 2.' },
        ],
        hints: [
          'Lipsește înălțimea. Ducem CF ⊥ AB.',
          `În triunghiul CFB: FB = ${n(t.B - t.b)}, BC = ${n(t.c)}, deci CF² = ${n(t.c)}² − ${n(t.B - t.b)}².`,
          `h = ${n(t.h)}. Acum aplică formula ariei.`,
        ],
        explain: `<p>${calc(`h² = ${n(t.c * t.c)} − ${n((t.B - t.b) ** 2)} = ${n(t.h * t.h)}, h = ${n(t.h)}`)}${calc(`aria = (${n(t.B)} + ${n(t.b)}) · ${n(t.h)} : 2 = ${n(A)} cm²`)}</p>`,
      };
    },
  },
];

export const dreptQuiz: QuestionGen[] = [
  {
    id: 'drept-care-unghiuri',
    make: () => ({
      type: 'choice',
      prompt: '<p>Trapezul <i>ABCD</i> (<i>AB</i> ∥ <i>CD</i>) e dreptunghic. Unde sunt unghiurile drepte?</p>',
      options: [
        { text: 'la capetele aceleiași laturi neparalele, de exemplu ∢A și ∢D', correct: true },
        { text: '∢A și ∢C', why: 'Dacă ∢A = 90°, atunci și ∢D = 90°, pentru că ∢A + ∢D = 180°. Perechea e pe aceeași latură.' },
        { text: '∢A și ∢B', why: 'Atunci și BC ar fi perpendiculară pe baze, iar figura ar fi dreptunghi.' },
        { text: 'toate patru', why: 'Asta e dreptunghiul. Trapezul are bazele de lungimi diferite.' },
      ],
      explain: 'Unghiurile drepte sunt alăturate laturii perpendiculare pe baze.',
    }),
  },
  {
    id: 'drept-arie-q',
    make(rng) {
      const t = rightWithSlant(rng);
      return {
        type: 'numeric',
        prompt: `<p>Trapez dreptunghic: <i>B</i> = ${n(t.B)} cm, <i>b</i> = ${n(t.b)} cm, latura perpendiculară pe baze ${n(t.h)} cm, latura oblică ${n(t.c)} cm. Cât e aria?</p>`,
        answer: aria(t.B, t.b, t.h),
        unit: 'cm²',
        mistakes: [
          { value: aria(t.B, t.b, t.c), msg: 'Ai luat latura oblică drept înălțime. Înălțimea e latura perpendiculară pe baze.' },
          { value: (t.B + t.b) * t.h, msg: 'Ai uitat împărțirea la 2.' },
        ],
        explain: `<p>${calc(`(${n(t.B)} + ${n(t.b)}) · ${n(t.h)} : 2 = ${n(aria(t.B, t.b, t.h))} cm²`)} Latura oblică nu ne trebuie aici.</p>`,
      };
    },
  },
  {
    id: 'drept-bc',
    make(rng) {
      const t = rightWithSlant(rng);
      return {
        type: 'numeric',
        prompt: `<p>Trapez dreptunghic cu ∢<i>A</i> = ∢<i>D</i> = 90°: <i>AB</i> = ${n(t.B)} cm, <i>CD</i> = ${n(t.b)} cm, <i>AD</i> = ${n(t.h)} cm. Cât are <i>BC</i>?</p>`,
        answer: t.c,
        unit: 'cm',
        mistakes: [
          { value: Math.hypot(t.h, (t.B - t.b) / 2), msg: 'Împărțirea la 2 e pentru isoscel. Aici diferența B − b stă toată într-un colț.' },
          { value: t.h + t.B - t.b, msg: 'La Pitagora aduni pătratele catetelor, nu catetele.' },
        ],
        explain: `<p>${calc(`BC² = ${n(t.h)}² + ${n(t.B - t.b)}² = ${n(t.c * t.c)}, BC = ${n(t.c)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'drept-inaltimea',
    make: () => ({
      type: 'choice',
      prompt: '<p>În trapezul dreptunghic <i>ABCD</i> cu ∢<i>A</i> = ∢<i>D</i> = 90°, care latură este înălțimea?</p>',
      options: [
        { text: 'AD', correct: true },
        { text: 'BC', why: 'BC e oblică, nu e perpendiculară pe baze.' },
        { text: 'AB', why: 'AB e baza mare.' },
        { text: 'diagonala AC', why: 'Diagonala nu e perpendiculară pe baze.' },
      ],
      explain: '<i>AD</i> e perpendiculară pe ambele baze, deci <i>AD</i> = <i>h</i>.',
    }),
  },
];

export const dreptunghic: LessonDef = {
  id: 'trapezul-dreptunghic',
  title: 'Trapezul dreptunghic',
  short: '∢A = ∢D = 90°, AD = h',
  kind: 'full',
  scope: 'doar la trapezul dreptunghic',
  statement: `
    <p>Un trapez <b>dreptunghic</b> are două unghiuri drepte, amândouă la capetele aceleiași laturi neparalele: ∢<i>A</i> = ∢<i>D</i> = 90°.</p>
    <p>Latura <i>AD</i> e atunci perpendiculară pe ambele baze, deci ea este chiar înălțimea: <i>AD</i> = <i>h</i>.</p>`,
  formula: '∢A = ∢D = 90°<br>AD = h',
  margin: {
    statement: 'Ajunge să știi un singur unghi drept. Pe al doilea îl dă ∢A + ∢D = 180°.',
    explore: 'Bucata roșie, FB, are mereu B − b, toată într-un colț.',
    pitfalls: 'La isoscel diferența se împarte în două. Aici rămâne întreagă.',
  },
  explore: {
    title: 'Încearcă pe desen',
    intro: 'Trage de colțuri. <i>AD</i> rămâne perpendiculară pe baze, iar lungimea ei e mereu egală cu înălțimea dusă din <i>C</i>.',
    mount(host) {
      const fig = trapFigure({
        kind: 'dreptunghic',
        overlays: [
          pathOverlay((m) => `${rightAnglePath(m.v.A, m.v.B, m.v.D, 10)} ${rightAnglePath(m.v.D, m.v.C, m.v.A, 10)}`, 'mark em'),
          segOverlay((m) => [m.v.C, pt(m.v.C.x, m.v.B.y)], 'aux dashed', 'aux'),
          segOverlay((m) => [pt(m.v.C.x, m.v.B.y), m.v.B], 'em-line'),
          pointOverlay((m) => pt(m.v.C.x, m.v.B.y), 'F', pt(0, 16)),
          textOverlay((m) => ({ p: pt((m.v.C.x + m.v.B.x) / 2, m.v.B.y - 12), t: cmv(m.B - m.b) }), 'lbl val em'),
          textOverlay((m) => ({ p: pt(m.v.A.x + 8, (m.v.A.y + m.v.D.y) / 2), t: cmv(m.AD) }), 'lbl val start'),
        ],
        readout: (m) => [
          { label: 'AD', value: cmv(m.AD), em: true },
          { label: 'h', value: cmv(m.h) },
          { label: 'FB = B − b', value: cmv(m.B - m.b) },
          { label: 'BC', value: `${Math.abs(m.BC * 100 - Math.round(m.BC * 100)) < 1e-7 ? '' : '≈ '}${cmv(m.BC)}` },
        ],
        check: (m) => {
          const bc = lateraDreptunghic(m.B, m.b, m.h);
          const exactBC = Math.abs(bc * 100 - Math.round(bc * 100)) < 1e-7;
          return `<i>BC</i>² = ${num(m.h)}² + ${num(m.B - m.b)}² = ${num(m.h ** 2 + (m.B - m.b) ** 2)}, deci <i>BC</i> ${exactBC ? '=' : '≈'} ${num(bc)} cm.`;
        },
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'unghiurile drepte sunt ∢A și ∢C',
      right: 'unghiurile drepte sunt ∢A și ∢D',
      why: 'Unghiurile drepte stau pe aceeași latură, cea perpendiculară pe baze. Dacă ∢A = 90°, din ∢A + ∢D = 180° iese și ∢D = 90°.',
    },
    {
      wrong: 'h = BC',
      right: 'h = AD',
      why: 'BC e latura oblică și e mai lungă decât înălțimea. Înălțimea e latura care face unghi drept cu bazele.',
    },
    {
      wrong: 'BC² = h² + ((B − b) : 2)²',
      right: 'BC² = h² + (B − b)²',
      why: 'Împărțirea la 2 merge la isoscel, unde diferența bazelor se împarte la două colțuri. La trapezul dreptunghic ea stă toată în colțul de lângă B.',
    },
  ],
  exercises,
  quiz: dreptQuiz,
};
