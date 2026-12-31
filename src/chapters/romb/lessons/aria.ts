import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, polyOv } from '../../../core/dragfig';
import { PolyScene, pivotAt, rot } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, mid } from '../../../core/geometry';
import { approx, isExact, num, isRound } from '../../../core/format';
import { calc, lenCm, scaledTriple } from '../../common';
import { rhomb, dragRhomb, RHOMB_START, RHOMBS } from '../kit';
import { ariaRomb } from '../formulas';

const proof: ProofDef = {
  intro: 'Punem rombul într-un dreptunghi și arătăm că ocupă exact jumătate din el.',
  hypothesis: 'rombul <i>ABCD</i>; <i>AC</i> = <i>d</i>₁, <i>BD</i> = <i>d</i>₂; <i>AC</i> ⊥ <i>BD</i> (lecția 1).',
  conclusion: '𝒜(<i>ABCD</i>) = <i>d</i>₁ · <i>d</i>₂ : 2.',
  academic: [
    {
      title: 'Aria rombului',
      teorema: 'Aria unui romb este egală cu semiprodusul diagonalelor.',
      ipoteza: '<i>ABCD</i> romb; <i>AC</i> = <i>d</i>₁, <i>BD</i> = <i>d</i>₂; <i>AC</i> ⊥ <i>BD</i>, <i>AC</i> ∩ <i>BD</i> = {<i>O</i>}.',
      concluzie: '𝒜(<i>ABCD</i>) = <i>d</i>₁ · <i>d</i>₂ : 2.',
      pasi: [
        'Prin <i>A</i> și <i>C</i> ducem paralele la <i>BD</i>, iar prin <i>B</i> și <i>D</i> paralele la <i>AC</i>. Ele formează un patrulater <i>EFGH</i> cu laturile paralele cu două drepte perpendiculare, deci cu toate unghiurile drepte: <i>EFGH</i> este dreptunghi.',
        'Distanța dintre paralelele duse prin <i>A</i> și <i>C</i> (perpendiculare pe <i>AC</i>) este <i>AC</i> = <i>d</i>₁, iar dintre cele duse prin <i>B</i> și <i>D</i> este <i>BD</i> = <i>d</i>₂. Deci 𝒜(<i>EFGH</i>) = <i>d</i>₁ · <i>d</i>₂.',
        'Fie <i>T</i> colțul dreptunghiului din apropierea laturii <i>AD</i>. Patrulaterul <i>AODT</i> are <i>AT</i> ∥ <i>OD</i> și <i>DT</i> ∥ <i>AO</i>, deci e paralelogram cu un unghi drept (∢<i>AOD</i> = 90°): este dreptunghi. Diagonala [<i>AD</i>] îl împarte în Δ<i>AOD</i> ≡ Δ<i>DTA</i> (L.L.L.), deci 𝒜(Δ<i>DTA</i>) = 𝒜(Δ<i>AOD</i>).',
        'La fel, celelalte trei colțuri au ariile egale, pe rând, cu 𝒜(Δ<i>AOB</i>), 𝒜(Δ<i>BOC</i>), 𝒜(Δ<i>COD</i>).',
        'Dreptunghiul <i>EFGH</i> este alcătuit din romb și cele patru colțuri, iar aria celor patru colțuri este 𝒜(<i>AOD</i>) + 𝒜(<i>AOB</i>) + 𝒜(<i>BOC</i>) + 𝒜(<i>COD</i>) = 𝒜(<i>ABCD</i>). Deci 𝒜(<i>EFGH</i>) = 2 · 𝒜(<i>ABCD</i>), adică 𝒜(<i>ABCD</i>) = <i>d</i>₁ · <i>d</i>₂ : 2. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt romb',
  build(variant) {
    const [p, q] = RHOMBS[variant % RHOMBS.length];
    const { A, B, C, D, O } = rhomb(p, q);
    const TL = pt(A.x, D.y);
    const TR = pt(C.x, D.y);
    const BR = pt(C.x, B.y);
    const BL = pt(A.x, B.y);
    const P = new PolyScene({ A, B, C, D }, { shape: ['A', 'B', 'C', 'D'], label: 'aria rombului' });
    P.seg('AC', A, C, 'ink-line').seg('BD', B, D, 'ink-line');
    P.poly('rect', [TL, TR, BR, BL], 'aux dashed no-fill');
    const corners: [string, [typeof A, typeof A, typeof A], typeof A][] = [
      ['cTL', [TL, D, A], mid(A, D)],
      ['cTR', [TR, C, D], mid(C, D)],
      ['cBR', [BR, B, C], mid(B, C)],
      ['cBL', [BL, A, B], mid(A, B)],
    ];
    for (const [id, tri, m] of corners) {
      P.fill(id, tri, 'fill-piece em');
      pivotAt(P.sc.get(id), m);
    }
    P.label('d1', pt(O.x + p / 2, O.y - 8), 'd₁', 'lbl val');
    P.label('d2', pt(O.x + 10, O.y + q / 2), 'd₂', 'lbl val start');
    P.label('form', pt(200, 265), 'aria rombului = d₁ · d₂ : 2', 'lbl hand-lbl em');
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Ducem diagonalele <i>AC</i> = <i>d</i>₁ și <i>BD</i> = <i>d</i>₂. Ele sunt perpendiculare și împart rombul în 4 triunghiuri dreptunghice.',
          because: 'diagonalele rombului sunt perpendiculare (lecția 1)',
          focus: ['AC', 'BD', 'd1', 'd2'],
          apply: (s, a) => s.show(['AC', 'BD', 'd1', 'd2'], a),
        },
        {
          text: 'Desenăm dreptunghiul care are laturile paralele cu diagonalele și trece prin vârfurile rombului. Laturile lui sunt <i>d</i>₁ și <i>d</i>₂, deci aria lui e <i>d</i>₁ · <i>d</i>₂.',
          because: 'laturile lui sunt paralele cu două drepte perpendiculare, deci unghiurile lui sunt drepte; distanța dintre paralelele duse prin <i>A</i> și <i>C</i> este chiar <i>AC</i> = <i>d</i>₁, iar dintre cele duse prin <i>B</i> și <i>D</i> este <i>BD</i> = <i>d</i>₂, deci aria lui e <i>d</i>₁ · <i>d</i>₂ (aria dreptunghiului = lungime · lățime)',
          focus: ['rect'],
          apply: (s, a) => s.show(['rect'], a),
        },
        {
          text: 'În colțurile dreptunghiului rămân 4 triunghiuri care nu fac parte din romb.',
          because: 'dreptunghiul este rombul plus aceste patru colțuri',
          focus: ['cTL', 'cTR', 'cBR', 'cBL'],
          apply: (s, a) => s.show(['cTL', 'cTR', 'cBR', 'cBL'], a),
        },
        {
          text: 'Rotim fiecare triunghi de afară cu 180° în jurul mijlocului laturii rombului. Fiecare cade exact peste un triunghi din interior.',
          because: 'un colț, de exemplu cel de lângă latura <i>AD</i>, împreună cu Δ<i>AOD</i> formează un dreptunghi (trei unghiuri drepte) în care <i>AD</i> e diagonală; diagonala trece prin centrul dreptunghiului, iar rotirea de 180° în jurul centrului (mijlocul lui <i>AD</i>) duce un triunghi peste celălalt',
          focus: ['cTL', 'cTR', 'cBR', 'cBL'],
          apply: async (s, a) => {
            await Promise.all(['cTL', 'cTR', 'cBR', 'cBL'].map((id) => s.move(id, rot(180), a, 1200)));
          },
        },
        {
          text: 'Deci rombul și cele 4 triunghiuri de afară au aceeași arie: rombul e jumătate din dreptunghi. <b>Aria rombului = <i>d</i>₁ · <i>d</i>₂ : 2</b>.',
          because: 'cele patru colțuri sunt congruente, pe rând, cu cele patru triunghiuri din interior, care alcătuiesc rombul; dreptunghiul = romb + colțuri = 2 · romb, deci 𝒜 = <i>d</i>₁ · <i>d</i>₂ : 2',
          focus: ['form'],
          apply: (s, a) => s.show(['form'], a),
        },
      ],
    };
  },
};

const rhSketch = (d1: number, d2: number, l1: string, l2: string) => {
  const o = pt(d1 / 2, d2 / 2);
  return sketchFig({
    pts: { A: pt(0, o.y), B: pt(o.x, 0), C: pt(d1, o.y), D: pt(o.x, d2), O: o },
    shape: ['A', 'B', 'C', 'D'],
    segs: [
      { a: 'A', b: 'C', cls: 'aux' },
      { a: 'B', b: 'D', cls: 'aux' },
    ],
    rights: [['O', 'C', 'D']],
    sides: [
      { a: 'O', b: 'C', t: l1, d: 10, flip: true },
      { a: 'O', b: 'D', t: l2, d: 14 },
    ],
    hide: ['O'],
  });
};

const ex = {
  problem: '<p>Rombul <i>ABCD</i> are diagonalele <i>AC</i> = 10 cm și <i>BD</i> = 6 cm. Află aria lui.</p>',
  figure: () => rhSketch(10, 6, 'AC = 10', 'BD = 6'),
  steps: [
    'Diagonalele rombului sunt perpendiculare, deci putem folosi formula cu diagonale.',
    `${calc(`aria = AC · BD : 2 = 10 · 6 : 2 = ${ariaRomb(10, 6)} cm²`)}`,
    'Verificare: dreptunghiul în care stă rombul are 10 · 6 = 60 cm², iar rombul e jumătate.',
  ],
  answer: 'Răspuns: <span class="mono">30 cm²</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'romb-aria',
    make(rng) {
      const d1 = rng.int(4, 24);
      const d2 = rng.int(3, 20);
      return {
        type: 'numeric',
        prompt: `<p>Un romb are diagonalele de ${d1} cm și ${d2} cm. Cât e aria lui?</p>`,
        answer: ariaRomb(d1, d2),
        unit: 'cm²',
        mistakes: [
          { value: d1 * d2, msg: 'Aceasta e aria dreptunghiului în care stă rombul. Rombul e jumătate.' },
          { value: (d1 * d2) / 4, msg: 'Ai împărțit la 4, nu la 2.' },
        ],
        hints: ['Aria rombului se poate calcula din diagonale.', 'aria = d₁ · d₂ : 2.', `${d1} · ${d2} : 2.`],
        help: { words: `Aria rombului = d₁ · d₂ : 2. Diagonalele sunt perpendiculare.`, life: `Un zmeu are două bețe prinse în cruce. Hârtia lui e jumătate din dreptunghiul cu laturile cât bețele.`, steps: [`Diagonalele sunt ${d1} cm și ${d2} cm.`, `Aria = d₁ · d₂ : 2.`, `${d1} · ${d2} : 2.`, `Aria este ${num(ariaRomb(d1, d2))} cm².`] },
        explain: `<p>${calc(`${d1} · ${d2} : 2 = ${num(ariaRomb(d1, d2))} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'romb-diag2',
    make(rng) {
      const d1 = rng.int(4, 20);
      const d2 = rng.int(3, 20);
      const S = ariaRomb(d1, d2);
      return {
        type: 'numeric',
        prompt: `<p>Un romb are aria de ${num(S)} cm², iar o diagonală de ${d1} cm. Cât are cealaltă diagonală?</p>`,
        answer: d2,
        unit: 'cm',
        mistakes: [
          { value: S / d1, msg: 'Nu uita de împărțirea la 2 din formulă: d₂ = 2 · aria : d₁.' },
          { value: 2 * S, msg: 'Ai aflat produsul diagonalelor. Împarte-l la diagonala cunoscută.' },
        ],
        hints: ['aria = d₁ · d₂ : 2.', `${d1} · d₂ = 2 · ${num(S)} = ${num(2 * S)}.`, `d₂ = ${num(2 * S)} : ${d1}.`],
        help: { words: `Aria = d₁ · d₂ : 2. Cunoști aria și o diagonală.`, life: `Știi câtă hârtie are un zmeu și cât are un băț. Afli lungimea celuilalt băț.`, steps: [`${num(S)} = ${d1} · d₂ : 2.`, `${d1} · d₂ = 2 · ${num(S)} = ${num(2 * S)}.`, `d₂ = ${num(2 * S)} : ${d1}.`, `Cealaltă diagonală are ${d2} cm.`] },
        explain: `<p>${calc(`d₂ = 2 · ${num(S)} : ${d1} = ${d2} cm`)}</p>`,
      };
    },
  },
  {
    id: 'romb-inaltime',
    make(rng) {
      for (;;) {
        const [a, b, c] = scaledTriple(rng, 25);
        const S = 2 * a * b;
        const h = S / c;
        if (!isRound(h, 2)) continue;
        return {
          type: 'numeric',
          prompt: `<p>Un romb are diagonalele de ${2 * a} cm și ${2 * b} cm, iar latura de ${c} cm. Cât are înălțimea rombului?</p>`,
          answer: h,
          unit: 'cm',
          mistakes: [
            { value: S / 2 / c, msg: 'Ai împărțit la 2 de două ori. Produsul diagonalelor se împarte la 2 o singură dată.' },
            { value: 2 * b, msg: 'Ai luat diagonala mare drept înălțime. Ea nu e perpendiculară pe latură.' },
            { value: (2 * S) / c, msg: 'Ai uitat să împarți produsul diagonalelor la 2.' },
          ],
          hints: [
            'Rombul e paralelogram: aria = latura · înălțimea.',
            `Aria din diagonale: ${2 * a} · ${2 * b} : 2 = ${S} cm².`,
            `h = ${S} : ${c}.`,
          ],
          help: { words: `Rombul e paralelogram: aria = latura · înălțimea. Aria o afli din diagonale.`, life: `Suprafața unui covor în formă de romb se poate calcula în două feluri, cu același rezultat.`, steps: [`Aria din diagonale: ${2 * a} · ${2 * b} : 2 = ${S} cm².`, `Aria = latura · h, cu latura ${c} cm.`, `h = ${S} : ${c}.`, `Înălțimea are ${num(h)} cm.`] },
          explain: `<p>${calc(`aria = ${2 * a} · ${2 * b} : 2 = ${S} cm²`)}${calc(`h = ${S} : ${c} = ${num(h)} cm`)}</p>`,
        };
      }
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'romb-q-aria',
    make(rng) {
      const d1 = 2 * rng.int(2, 10);
      const d2 = rng.int(3, 14);
      return {
        type: 'numeric',
        prompt: `<p>Rombul <i>ABCD</i> are <i>AC</i> = ${d1} cm și <i>BD</i> = ${d2} cm. Cât e aria?</p>`,
        figure: () => rhSketch(d1, d2, `${d1}`, `${d2}`),
        answer: (d1 * d2) / 2,
        unit: 'cm²',
        mistakes: [{ value: d1 * d2, msg: 'Nu uita împărțirea la 2.' }],
        explain: `<p>${calc(`${d1} · ${d2} : 2 = ${(d1 * d2) / 2} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'romb-q-lh',
    make(rng) {
      const l = rng.int(4, 15);
      const h = rng.int(2, l - 1);
      return {
        type: 'numeric',
        prompt: `<p>Un romb are latura de ${l} cm și înălțimea de ${h} cm. Cât e aria?</p>`,
        answer: l * h,
        unit: 'cm²',
        mistakes: [
          { value: (l * h) / 2, msg: 'Cu latura și înălțimea nu se împarte la 2 (rombul e paralelogram).' },
          { value: l * l, msg: 'a² e aria pătratului. La romb ai nevoie de înălțime.' },
        ],
        explain: `<p>${calc(`${l} · ${h} = ${l * h} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'romb-q-formula',
    make: () => ({
      type: 'choice',
      prompt: '<p>Formula aria = d₁ · d₂ : 2 merge pentru:</p>',
      options: [
        { text: 'romb și pătrat', correct: true },
        { text: 'orice paralelogram', why: 'Formula cere diagonale perpendiculare. La un paralelogram oarecare nu sunt.' },
        { text: 'doar pătrat', why: 'Merge la orice romb; pătratul e doar un caz particular.' },
        { text: 'dreptunghi', why: 'Diagonalele dreptunghiului sunt perpendiculare doar la pătrat.' },
      ],
      explain: 'Formula vine din faptul că diagonalele sunt perpendiculare, ca la romb și la pătrat.',
    }),
  },
];

export const ariaRombLesson: LessonDef = {
  id: 'aria-rombului',
  title: 'Aria rombului',
  short: 'd₁ · d₂ : 2',
  kind: 'full',
  scope: 'doar la romb (și la pătrat)',
  statement: `
    <p>Aria rombului e <b>produsul diagonalelor împărțit la 2</b>.</p>
    <p>Rombul e și paralelogram, deci aria se poate scrie și ca <b>latura ori înălțimea</b>. Cele două formule dau același rezultat.</p>`,
  formula: 'A = d₁ · d₂ : 2 = a · h',
  margin: {
    statement: 'La pătrat, d₁ = d₂ = d, de unde aria = d² : 2.',
    explore: 'Rombul ocupă mereu exact jumătate din dreptunghiul punctat.',
    pitfalls: 'Diagonala nu e înălțimea rombului.',
  },
  explore: {
    title: 'Încearcă pe orice romb',
    intro: 'Trage de <i>A</i> sau de <i>D</i> și compară rombul cu dreptunghiul punctat.',
    mount(host) {
      const fig = dragFig({
        start: RHOMB_START,
        movable: ['A', 'D'],
        drag: dragRhomb,
        shape: ['A', 'B', 'C', 'D'],
        noLabel: ['O'],
        overlays: [
          polyOv((p) => [pt(p.A.x, p.D.y), pt(p.C.x, p.D.y), pt(p.C.x, p.B.y), pt(p.A.x, p.B.y)], 'aux dashed no-fill', 'aux'),
          segOv((p) => [p.A, p.C], 'aux'),
          segOv((p) => [p.B, p.D], 'aux'),
        ],
        readout: (p) => {
          const d1 = lenCm(p.A, p.C);
          const d2 = lenCm(p.B, p.D);
          return [
            { label: 'd₁ și d₂', value: `${num(d1)} cm și ${num(d2)} cm` },
            { label: 'dreptunghiul', value: `${approx(d1 * d2)} cm²` },
            { label: 'rombul', value: `${num(d1)} · ${num(d2)} : 2 ${[d1, d2, ariaRomb(d1, d2)].every((v) => isExact(v)) ? "=" : "≈"} ${num(ariaRomb(d1, d2))} cm²`, em: true },
          ];
        },
        check: () => 'Rombul are mereu jumătate din aria dreptunghiului.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Aria rombului',
      ipoteza: 'rombul <i>ABCD</i>, <i>AC</i> = <i>d</i>₁, <i>BD</i> = <i>d</i>₂, <i>AC</i> ⊥ <i>BD</i>.',
      concluzie: '𝒜 = <i>d</i>₁ · <i>d</i>₂ : 2.',
      pasi: [
        'Prin vârfuri ducem paralele la diagonale: se formează un dreptunghi cu laturile <i>d</i>₁ și <i>d</i>₂, deci aria lui e <i>d</i>₁ · <i>d</i>₂.',
        'Colțurile rămase în afara rombului sunt 4 triunghiuri dreptunghice. Ele sunt congruente pe rând cu cele 4 triunghiuri din interior (rotire de 180° în jurul mijlocului laturii).',
        'Deci dreptunghiul e de două ori cât rombul: 𝒜(<i>ABCD</i>) = <i>d</i>₁ · <i>d</i>₂ : 2.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'Diagonale de 10 cm și 6 cm, deci aria = 10 · 6 = 60 cm².',
      why: '10 · 6 este aria dreptunghiului din jurul rombului.',
      right: 'Aria = 10 · 6 : 2 = 30 cm².',
    },
    {
      wrong: 'Latura rombului este 5 cm, deci aria = 5 · 5 = 25 cm².',
      why: '5 · 5 este aria unui pătrat cu aceeași latură. Un romb cu aceeași latură, dar fără unghiuri drepte, are aria mai mică.',
      right: 'Cu înălțimea de 4 cm: aria = 5 · 4 = 20 cm².',
    },
    {
      wrong: 'Un paralelogram cu diagonale de 10 cm și 6 cm are aria 10 · 6 : 2 = 30 cm².',
      why: 'Formula cu diagonale cere ca ele să fie perpendiculare, iar la un paralelogram oarecare nu sunt.',
      right: 'Formula merge la romb și la pătrat. La alt paralelogram folosește o latură și înălțimea dusă pe ea.',
    },
  ],
  exercises,
  quiz,
};
