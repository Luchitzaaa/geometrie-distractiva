import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, pathOv, dotOv, BOUNDS } from '../../../core/dragfig';
import { PolyScene, pivotAt, rot } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, mid, snap, clamp } from '../../../core/geometry';
import { rightAnglePath } from '../../../core/svg';
import { isExact, SQUARE, num } from '../../../core/format';
import { calc, lenCm, cmText, scaledTriple } from '../../common';
import { ariaTriunghi, inaltimeDinArie } from '../formulas';
import { figBazaInaltime, figInaltimeBC, figParalela, figSegmenteDinA, rightFig } from '../figs';

const SHAPES: [number, number][] = [
  [150, 60],
  [240, 80],
  [110, 50],
  [280, 95],
];

const proof: ProofDef = {
  intro: 'Aria triunghiului vine din aria dreptunghiului (<a href="#/dreptunghi-patrat">capitolul Dreptunghi și pătrat</a>).',
  hypothesis: 'Δ<i>ABC</i>; <i>AH</i> ⊥ <i>BC</i>, <i>H</i> ∈ [<i>BC</i>]; <i>h</i> = <i>AH</i>.',
  conclusion: 'Aria Δ<i>ABC</i> = <i>BC</i> · <i>h</i> : 2.',
  academic: [
    {
      title: 'Aria triunghiului',
      teorema: 'Aria unui triunghi este jumătate din produsul dintre o latură și înălțimea corespunzătoare ei.',
      ipoteza: 'Δ<i>ABC</i>; <i>AH</i> ⊥ <i>BC</i>, <i>H</i> ∈ [<i>BC</i>]; <i>h</i> = <i>AH</i>.',
      concluzie: '𝒜(<i>ABC</i>) = ½ · <i>BC</i> · <i>h</i>.',
      pasi: [
        'Înălțimea [<i>AH</i>] împarte Δ<i>ABC</i> în Δ<i>ABH</i> și Δ<i>AHC</i>, dreptunghice în <i>H</i>; 𝒜(<i>ABC</i>) = 𝒜(<i>ABH</i>) + 𝒜(<i>AHC</i>).',
        'Un triunghi dreptunghic are aria jumătate din aria dreptunghiului construit pe catetele lui (diagonala îl împarte în două triunghiuri congruente): 𝒜(<i>ABH</i>) = ½ · <i>BH</i> · <i>h</i> și 𝒜(<i>AHC</i>) = ½ · <i>HC</i> · <i>h</i>.',
        'Adunând: 𝒜(<i>ABC</i>) = ½ · <i>h</i> · (<i>BH</i> + <i>HC</i>) = ½ · <i>h</i> · <i>BC</i>, pentru că <i>H</i> ∈ [<i>BC</i>]. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt triunghi',
  build(variant) {
    const [ax, ay] = SHAPES[variant % SHAPES.length];
    const A = pt(ax, ay);
    const B = pt(60, 235);
    const C = pt(340, 235);
    const H = pt(ax, 235);
    const Pp = pt(B.x, ay);
    const Q = pt(C.x, ay);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'aria triunghiului' });
    P.seg('AH', A, H, 'aux dashed', 'aux');
    P.right('rH', H, A, C);
    P.point('H', H, 'H', A, 16);
    P.fill('t1', [A, B, H], 'fill-piece blue');
    P.fill('t2', [A, H, C], 'fill-piece');
    P.poly('rect', [B, C, Q, Pp], 'aux dashed no-fill');
    P.point('P', Pp, 'P', mid(B, C), 14);
    P.point('Q', Q, 'Q', mid(B, C), 14);
    P.fill('c1', [A, B, H], 'fill-piece blue');
    P.fill('c2', [A, H, C], 'fill-piece');
    P.label('h', pt(ax + 10, (ay + 235) / 2), 'h', 'lbl val start');
    P.label('form', pt(200, 268), 'aria triunghiului = BC · h : 2', 'lbl hand-lbl em');
    pivotAt(P.sc.get('c1'), mid(A, B));
    pivotAt(P.sc.get('c2'), mid(A, C));
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Ducem înălțimea <i>AH</i> pe baza <i>BC</i>. Dacă <i>H</i> cade pe latura <i>BC</i>, ea taie triunghiul în două triunghiuri dreptunghice, <i>ABH</i> și <i>AHC</i>.',
          because: "înălțimea e perpendiculară pe bază, deci formează unghiuri drepte în H",
          focus: ['AH'],
          apply: (s, a) => s.show(['AH', 'rH', 'H-dot', 'H-lbl', 'h', 't1', 't2'], a),
        },
        {
          text: 'Desenăm dreptunghiul <i>BCQP</i>, cu baza <i>BC</i> și înălțimea <i>h</i>. Aria lui e <i>BC</i> · <i>h</i>.',
          because: "aria dreptunghiului este lungime · lățime; latura de sus a dreptunghiului trece prin A, fiindcă A e la distanța h de BC",
          focus: ['rect'],
          apply: (s, a) => s.show(['rect', 'P-dot', 'P-lbl', 'Q-dot', 'Q-lbl'], a),
        },
        {
          text: 'Rotim o copie a triunghiului <i>ABH</i> cu 180° în jurul mijlocului lui <i>AB</i>. Ea umple exact colțul <i>BPA</i> al dreptunghiului.',
          because: "rotirea păstrează lungimile și unghiurile; A și B își schimbă locurile, iar H ajunge în P (AHBP e dreptunghi, deci diagonalele AB și HP au același mijloc)",
          focus: ['c1'],
          apply: async (s, a) => {
            await s.show(['c1'], a);
            await s.move('c1', rot(180), a, 1100);
          },
        },
        {
          text: 'La fel cu o copie a triunghiului <i>AHC</i>, în jurul mijlocului lui <i>AC</i>: umple colțul <i>AQC</i>.',
          because: "același motiv (AHCQ e dreptunghi, H ajunge în Q)",
          focus: ['c2'],
          apply: async (s, a) => {
            await s.show(['c2'], a);
            await s.move('c2', rot(180), a, 1100);
          },
        },
        {
          text: 'Dreptunghiul e format din triunghiul <i>ABC</i> și încă o copie a lui. Deci aria triunghiului e jumătate din aria dreptunghiului: <b><i>BC</i> · <i>h</i> : 2</b>.',
          because: "dreptunghiul e acoperit de ΔABH, ΔAHC și de copiile lor, adică de două arii egale cu aria lui ABC; deci aria dreptunghiului e dublul ariei ABC",
          apply: (s, a) => s.show(['form'], a),
        },
      ],
    };
  },
};

const ex = {
  problem: '<p>Triunghiul <i>ABC</i> are <i>BC</i> = 10 cm, iar înălțimea din <i>A</i> are 6 cm. Află aria lui. Apoi află aria unui triunghi dreptunghic cu catetele de 6 cm și 8 cm.</p>',
  figure: () =>
    sketchFig({
      pts: { A: pt(3.5, 6), B: pt(0, 0), C: pt(10, 0), H: pt(3.5, 0) },
      shape: ['A', 'B', 'C'],
      segs: [{ a: 'A', b: 'H', cls: 'aux dashed' }],
      rights: [['H', 'A', 'C']],
      sides: [
        { a: 'B', b: 'C', t: '10 cm', at: 0.75 },
        { a: 'A', b: 'H', t: '6 cm', flip: true, d: 22, at: 0.55 },
      ],
    }),
  steps: [
    `Baza și înălțimea care cade pe ea: ${calc(`aria = BC · h : 2 = 10 · 6 : 2 = ${ariaTriunghi(10, 6)} cm²`)}`,
    'La triunghiul dreptunghic, o catetă e chiar înălțimea dusă pe cealaltă catetă.',
    `${calc(`aria = 6 · 8 : 2 = ${ariaTriunghi(6, 8)} cm²`)}`,
  ],
  answer: `Răspuns: <span class="mono">30 cm²</span> și <span class="mono">24 cm²</span>.`,
};

const exercises: ExerciseGen[] = [
  {
    id: 'tr-aria-bh',
    make(rng) {
      const b = rng.int(4, 20);
      const h = rng.int(3, 15);
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi are o latură de ${b} cm, iar înălțimea dusă pe ea are ${h} cm. Cât e aria triunghiului?</p>`,
        figure: () => figBazaInaltime(b, h),
        answer: ariaTriunghi(b, h),
        unit: 'cm²',
        mistakes: [
          { value: b * h, msg: `${b * h} e aria dreptunghiului cu aceeași bază și înălțime. Triunghiul are jumătate.` },
          { value: b + h, msg: 'Aria se calculează cu înmulțire: baza ori înălțimea, împărțit la 2.' },
        ],
        hints: ['Aria triunghiului = baza · înălțimea : 2.', `Baza e ${b} cm, înălțimea ${h} cm.`, `${b} · ${h} : 2.`],
        help: { words: `Aria triunghiului = baza · înălțimea : 2. Înălțimea e perpendiculară pe bază.`, life: `Un dreptunghi tăiat pe diagonală dă două triunghiuri. Fiecare e jumătate din dreptunghi.`, steps: [`Baza e ${b} cm, înălțimea ${h} cm.`, `Dreptunghiul cu aceleași măsuri: ${b} · ${h} = ${b * h}.`, `Triunghiul are jumătate: ${b * h} : 2.`, `Aria este ${num(ariaTriunghi(b, h))} cm².`] },
        explain: `<p>${calc(`${b} · ${h} : 2 = ${num(ariaTriunghi(b, h))} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'tr-aria-dr',
    make(rng) {
      const [a, b, c] = scaledTriple(rng, 30);
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi dreptunghic are catetele de ${a} cm și ${b} cm, iar ipotenuza de ${c} cm. Cât e aria lui?</p>`,
        figure: () => rightFig(a, b, { AB: `${a} cm`, AC: `${b} cm`, BC: `${c} cm` }),
        answer: ariaTriunghi(a, b),
        unit: 'cm²',
        mistakes: [
          { value: a * b, msg: 'Ai uitat să împarți la 2.' },
          { value: (a * c) / 2, msg: 'Ipotenuza nu e înălțimea niciunei catete. Folosește cele două catete.' },
          { value: (b * c) / 2, msg: 'Ipotenuza nu e înălțimea niciunei catete. Folosește cele două catete.' },
        ],
        hints: ['La triunghiul dreptunghic, o catetă e înălțimea dusă pe cealaltă.', 'Aria = catetă · catetă : 2.', `Ipotenuza de ${c} cm nu-ți trebuie aici.`],
        help: { words: `Într-un triunghi dreptunghic, catetele sunt perpendiculare. Una e înălțimea pentru cealaltă.`, life: `Tai colțul unei foi de hârtie în linie dreaptă. Marginile colțului sunt catetele, iar tăietura e ipotenuza.`, steps: [`Folosești catetele ${a} cm și ${b} cm.`, `Ipotenuza nu intră în calcul.`, `${a} · ${b} : 2 = ${ariaTriunghi(a, b)}.`, `Aria este ${ariaTriunghi(a, b)} cm².`] },
        explain: `<p>${calc(`${a} · ${b} : 2 = ${ariaTriunghi(a, b)} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'tr-aria-h',
    make(rng) {
      const b = rng.int(4, 16);
      const h = rng.int(3, 14);
      const S = ariaTriunghi(b, h);
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi are aria de ${num(S)} cm², iar latura <i>BC</i> are ${b} cm. Cât are înălțimea dusă pe <i>BC</i>?</p>`,
        figure: () => figInaltimeBC(`${b} cm`, `Aria = ${num(S)} cm²`),
        answer: inaltimeDinArie(S, b),
        unit: 'cm',
        mistakes: [
          { value: S / b, msg: 'Aria e baza ori înălțimea împărțit la 2. Deci înălțimea = 2 · aria : bază.' },
          { value: 2 * S, msg: `${num(2 * S)} e baza ori înălțimea. Împarte acest produs la baza de ${b} cm.` },
        ],
        hints: ['Scrie formula: aria = BC · h : 2.', `${num(S)} = ${b} · h : 2, deci ${b} · h = ${num(2 * S)}.`, `h = ${num(2 * S)} : ${b}.`],
        help: { words: `Cunoști aria și baza. Cauți înălțimea dusă pe acea bază.`, life: `Știi cât acoperă o pânză triunghiulară și cât e baza. Afli cât de înaltă e.`, steps: [`Aria · 2 = baza · înălțimea: ${num(S)} · 2 = ${num(2 * S)}.`, `${b} · h = ${num(2 * S)}.`, `h = ${num(2 * S)} : ${b}.`, `Înălțimea are ${h} cm.`] },
        explain: `<p>${calc(`${b} · h = 2 · ${num(S)} = ${num(2 * S)}`)}${calc(`h = ${num(2 * S)} : ${b} = ${h} cm`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'tr-aria-q',
    make(rng) {
      const b = 2 * rng.int(2, 9);
      const h = rng.int(3, 12);
      const ax = rng.next() < 0.25 ? -rng.int(1, 2) : rng.next() < 0.33 ? b + rng.int(1, 2) : rng.int(2, b - 2);
      return {
        type: 'numeric',
        prompt: `<p>În triunghiul <i>ABC</i>, <i>BC</i> = ${b} cm și înălțimea <i>AD</i> = ${h} cm. Cât e aria?</p>`,
        figure: () =>
          sketchFig({
            pts: { A: pt(ax, h), B: pt(0, 0), C: pt(b, 0), D: pt(ax, 0) },
            shape: ['A', 'B', 'C'],
            segs: [{ a: 'A', b: 'D', cls: 'aux dashed' }, ...(ax < 0 ? [{ a: 'D', b: 'B', cls: 'aux dashed' }] : ax > b ? [{ a: 'C', b: 'D', cls: 'aux dashed' }] : [])],
            rights: [['D', 'A', ax > b ? 'B' : 'C']],
            sides: [{ a: 'B', b: 'C', t: `${b} cm`, d: 26 }],
          }),
        answer: (b * h) / 2,
        unit: 'cm²',
        mistakes: [{ value: b * h, msg: 'Nu uita împărțirea la 2.' }],
        explain: `<p>${calc(`${b} · ${h} : 2 = ${(b * h) / 2} cm²`)}${ax < 0 || ax > b ? ' Înălțimea cade în afara triunghiului, pe prelungirea bazei, dar formula e aceeași.' : ''}</p>`,
      };
    },
  },
  {
    id: 'tr-aria-q-inaltime',
    make: () => ({
      type: 'choice',
      prompt: '<p>Ce este înălțimea dusă din <i>A</i> în triunghiul <i>ABC</i>?</p>',
      figure: () => figSegmenteDinA(),
      options: [
        { text: 'segmentul dus din A perpendicular pe dreapta BC', correct: true },
        { text: 'segmentul care unește vârful A cu mijlocul lui BC', why: 'Aceea e mediana. Ea coincide cu înălțimea doar în anumite cazuri (de exemplu, în triunghiul isoscel, cea dusă din vârf).' },
        { text: 'latura AB', why: 'AB e înălțime doar dacă ∢B = 90°.' },
        { text: 'segmentul care împarte unghiul A în două', why: 'Aceea e bisectoarea.' },
      ],
      idea: ['Înălțimea pornește dintr-un vârf și e perpendiculară pe latura opusă.', 'Verifică dacă segmentul face 90° cu latura opusă. Dacă nu, nu e înălțime.'],
      explain: 'Înălțimea e perpendiculara dusă dintr-un vârf pe latura opusă (sau pe prelungirea ei).',
    }),
  },
  {
    id: 'tr-aria-q-dr',
    make(rng) {
      const a = rng.int(3, 14);
      const b = rng.int(3, 14);
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi dreptunghic are catetele de ${a} cm și ${b} cm. Cât e aria lui?</p>`,
        figure: () => rightFig(a, b, { AB: `${a} cm`, AC: `${b} cm` }),
        answer: (a * b) / 2,
        unit: 'cm²',
        mistakes: [{ value: a * b, msg: 'Împarte la 2: triunghiul e jumătate dintr-un dreptunghi.' }],
        idea: ['Catetele sunt baza și înălțimea. Aria e jumătate din produsul lor.', 'Ia două triunghiuri la fel. Lipește-le pe ipotenuză, unul rotit o jumătate de tură. Iese un dreptunghi cu laturile cât catetele. Triunghiul e jumătate din el.'],
        explain: `<p>${calc(`${a} · ${b} : 2 = ${num((a * b) / 2)} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'tr-aria-q-paralela',
    make(rng) {
      const S = rng.int(8, 40);
      return {
        type: 'numeric',
        prompt: `<p>Triunghiurile <i>ABC</i> și <i>DBC</i> au aceeași bază <i>BC</i>, iar <i>A</i> și <i>D</i> sunt pe o dreaptă paralelă cu <i>BC</i>. Aria lui <i>ABC</i> e ${S} cm². Cât e aria lui <i>DBC</i>?</p>`,
        figure: () => figParalela(S),
        answer: S,
        unit: 'cm²',
        mistakes: [
          { value: 2 * S, msg: 'Cele două triunghiuri au aceeași bază și aceeași înălțime (distanța dintre paralele).' },
          { value: S / 2, msg: 'Cele două triunghiuri au aceeași bază și aceeași înălțime (distanța dintre paralele).' },
        ],
        idea: ['Aceeași bază și aceeași înălțime dau aceeași arie.', 'Dacă A alunecă pe paralelă, înălțimea rămâne aceeași.'],
        explain: '<p>Înălțimile din <i>A</i> și din <i>D</i> sunt egale cu distanța dintre cele două paralele. Aceeași bază, aceeași înălțime, deci aceeași arie.</p>',
      };
    },
  },
];

export const ariaTriLesson: LessonDef = {
  id: 'aria-triunghiului',
  title: 'Aria triunghiului',
  short: 'baza · înălțimea : 2',
  kind: 'full',
  scope: 'orice triunghi',
  statement: `
    <p>Aria unui triunghi e <b>produsul dintre o bază și înălțimea dusă pe ea, împărțit la 2</b>.</p>
    <p>Poți lua ca bază oricare latură, dar înălțimea trebuie să fie cea dusă pe acea latură.</p>
    <p>La triunghiul dreptunghic, catetele sunt înălțimi una pentru cealaltă: aria = cateta · cateta : 2.</p>`,
  formula: 'A = b · h : 2',
  margin: {
    statement: 'La un triunghi cu unghi obtuz, înălțimea poate cădea în afara lui.',
    explore: 'Mută A pe orizontală: baza și înălțimea rămân aceleași, deci și aria.',
    pitfalls: 'Baza și înălțimea trebuie să fie perpendiculare.',
  },
  explore: {
    title: 'Încearcă pe orice triunghi',
    intro: 'Trage de <i>A</i>, <i>B</i> sau <i>C</i>. Linia punctată e înălțimea din <i>A</i>.',
    mount(host) {
      const foot = (p: Record<string, { x: number; y: number }>) => pt(p.A.x, 230);
      const fig = dragFig({
        start: { A: pt(160, 80), B: pt(60, 230), C: pt(340, 230) },
        movable: ['A', 'B', 'C'],
        drag(p, name, to) {
          const x = snap(to.x, SQUARE);
          if (name === 'A') return { ...p, A: pt(clamp(x, BOUNDS.minX, BOUNDS.maxX), clamp(snap(to.y, SQUARE), BOUNDS.minY, 190)) };
          if (name === 'B') return { ...p, B: pt(clamp(x, BOUNDS.minX, p.C.x - 60), 230) };
          return { ...p, C: pt(clamp(x, p.B.x + 60, BOUNDS.maxX), 230) };
        },
        shape: ['A', 'B', 'C'],
        overlays: [
          segOv((p) => [p.A, foot(p)], 'aux dashed', 'aux'),
          segOv((p) => [foot(p), pt(clamp(p.A.x, p.B.x, p.C.x), 230)], 'aux dashed', 'aux'),
          pathOv((p) => rightAnglePath(foot(p), p.A, p.A.x < p.C.x ? p.C : p.B, 8)),
          dotOv(foot, 'H', pt(0, 18)),
        ],
        readout: (p) => {
          const b = lenCm(p.B, p.C);
          const h = lenCm(p.A, foot(p));
          return [
            { label: 'baza BC', value: cmText(b) },
            { label: 'înălțimea AH', value: cmText(h) },
            { label: 'aria', value: `${num(b)} · ${num(h)} : 2 ${[b, h, ariaTriunghi(b, h)].every((v) => isExact(v)) ? "=" : "≈"} ${num(ariaTriunghi(b, h))} cm²`, em: true },
          ];
        },
        check: (p) =>
          p.A.x < p.B.x || p.A.x > p.C.x
            ? 'Acum înălțimea cade în afara triunghiului, pe prelungirea bazei. Formula rămâne aceeași.'
            : 'Mută <i>A</i> doar pe orizontală: aria nu se schimbă.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Aria când unghiul din C e obtuz',
      tag: 'în plus',
      ipoteza: 'Δ<i>ABC</i> cu ∢<i>C</i> obtuz, <i>AH</i> ⊥ <i>BC</i>, iar <i>H</i> pe prelungirea lui <i>BC</i>, dincolo de <i>C</i>.',
      concluzie: 'Aria(<i>ABC</i>) = <i>BC</i> · <i>AH</i> : 2.',
      pasi: [
        'Aria(<i>ABC</i>) = aria(<i>ABH</i>) − aria(<i>ACH</i>).',
        'Δ<i>ABH</i> și Δ<i>ACH</i> sunt dreptunghice în <i>H</i>: aria(<i>ABH</i>) = <i>BH</i> · <i>AH</i> : 2 și aria(<i>ACH</i>) = <i>CH</i> · <i>AH</i> : 2.',
        'Deci aria(<i>ABC</i>) = (<i>BH</i> · <i>AH</i> − <i>CH</i> · <i>AH</i>) : 2 = (<i>BH</i> − <i>CH</i>) · <i>AH</i> : 2.',
        '<i>BH</i> − <i>CH</i> = <i>BC</i>, deci aria(<i>ABC</i>) = <i>BC</i> · <i>AH</i> : 2.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'Baza 10 cm și înălțimea 6 cm, deci aria = 10 · 6 = 60 cm².',
      why: '60 cm² e aria dreptunghiului cu aceeași bază și înălțime. Triunghiul e jumătate.',
      right: 'Aria = 10 · 6 : 2 = 30 cm².',
    },
    {
      wrong: 'AB = 5 cm și BC = 8 cm, deci aria = 5 · 8 : 2 = 20 cm².',
      why: 'Două laturi oarecare nu sunt neapărat perpendiculare. Formula merge așa doar dacă ∢B = 90°.',
      right: 'Ai nevoie de înălțime: dacă AH ⊥ BC și AH = 4 cm, aria = 8 · 4 : 2 = 16 cm².',
    },
    {
      wrong: 'Catete de 6 cm și 8 cm, ipotenuză de 10 cm: aria = 6 · 10 : 2 = 30 cm².',
      why: 'Formula cere o latură și înălțimea dusă pe ea. Cateta de 6 cm nu e înălțimea pe ipotenuză, pentru că nu e perpendiculară pe ea. Doar catetele sunt perpendiculare una pe cealaltă.',
      right: 'Aria = 6 · 8 : 2 = 24 cm².',
    },
  ],
  exercises,
  quiz,
};
