import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, pathOv, dotOv, BOUNDS, freePt } from '../../../core/dragfig';
import { PolyScene, tr } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, snap, clamp } from '../../../core/geometry';
import { rightAnglePath } from '../../../core/svg';
import { isExact, SQUARE, num } from '../../../core/format';
import { calc, lenCm, cmText, convexOk } from '../../common';
import { parPoints } from '../kit';
import { ariaPar, aDouaInaltime } from '../formulas';
import { figParAria, figParDouaInaltimi, figParFormula, figParJumatate } from '../figs';

const proof: ProofDef = {
  intro: 'Aria paralelogramului vine din aria dreptunghiului (<a href="#/dreptunghi-patrat">capitolul Dreptunghi și pătrat</a>). Tăiem un triunghi și îl mutăm în partea cealaltă: din paralelogram iese un dreptunghi.',
  hypothesis: 'paralelogramul <i>ABCD</i>; <i>DH</i> ⊥ <i>AB</i>, <i>H</i> ∈ [<i>AB</i>]; <i>h</i> = <i>DH</i>.',
  conclusion: 'aria(<i>ABCD</i>) = <i>AB</i> · <i>h</i>.',
  academic: [
    {
      title: 'Aria paralelogramului',
      teorema: 'Aria unui paralelogram este produsul dintre o latură și înălțimea corespunzătoare ei.',
      ipoteza: '<i>ABCD</i> paralelogram; <i>DH</i> ⊥ <i>AB</i>, <i>CH′</i> ⊥ <i>AB</i>, <i>H</i>, <i>H′</i> pe dreapta <i>AB</i> (<i>H′</i> poate fi în afara segmentului [<i>AB</i>]); <i>h</i> = <i>DH</i>.',
      concluzie: '𝒜(<i>ABCD</i>) = <i>AB</i> · <i>h</i>.',
      pasi: [
        '<i>DH</i> ∥ <i>CH′</i> (perpendiculare pe <i>AB</i>) și <i>DC</i> ∥ <i>HH′</i>: <i>HH′CD</i> este dreptunghi. Rezultă <i>HH′</i> = <i>DC</i> = <i>AB</i> și <i>CH′</i> = <i>DH</i> = <i>h</i>.',
        'Δ<i>AHD</i> ≡ Δ<i>BH′C</i> (I.C.: <i>AD</i> = <i>BC</i>, <i>DH</i> = <i>CH′</i>, ∢<i>H</i> = ∢<i>H′</i> = 90°).',
        'Cazul <i>H</i> între <i>A</i> și <i>B</i>. 𝒜(<i>ABCD</i>) = 𝒜(<i>HBCD</i>) + 𝒜(<i>AHD</i>) și 𝒜(<i>HH′CD</i>) = 𝒜(<i>HBCD</i>) + 𝒜(<i>BH′C</i>). Cum Δ<i>AHD</i> ≡ Δ<i>BH′C</i>, 𝒜(<i>AHD</i>) = 𝒜(<i>BH′C</i>), deci 𝒜(<i>ABCD</i>) = 𝒜(<i>HH′CD</i>).',
        'Celelalte cazuri. Dacă ∢<i>A</i> = 90°, <i>ABCD</i> este chiar dreptunghiul <i>HH′CD</i>. Dacă ∢<i>A</i> e obtuz, <i>H</i> e dincolo de <i>A</i> și 𝒜(<i>HBCD</i>) = 𝒜(<i>ABCD</i>) + 𝒜(<i>AHD</i>) = 𝒜(<i>HH′CD</i>) + 𝒜(<i>BH′C</i>). Dacă <i>H</i> e în <i>B</i> sau dincolo de <i>B</i>, 𝒜(<i>AH′CD</i>) = 𝒜(<i>ABCD</i>) + 𝒜(<i>BH′C</i>) = 𝒜(<i>HH′CD</i>) + 𝒜(<i>AHD</i>). Cum 𝒜(<i>AHD</i>) = 𝒜(<i>BH′C</i>), din nou 𝒜(<i>ABCD</i>) = 𝒜(<i>HH′CD</i>).',
        'Aria dreptunghiului <i>HH′CD</i> este <i>HH′</i> · <i>CH′</i> = <i>AB</i> · <i>h</i>. Deci 𝒜(<i>ABCD</i>) = <i>AB</i> · <i>h</i>. ∎',
      ],
    },
  ],
  otherLabel: 'pe alt paralelogram',
  build(variant) {
    const { A, B, C, D } = parPoints(variant);
    const H = pt(D.x, A.y);
    const H2 = pt(C.x, A.y);
    const P = new PolyScene({ A, B, C, D }, { shape: ['A', 'B', 'C', 'D'], label: 'aria paralelogramului' });
    P.seg('DH', D, H, 'aux dashed', 'aux');
    P.right('rH', H, D, B);
    P.point('H', H, 'H', D, 16);
    P.label('h', pt(D.x + 8, (D.y + A.y) / 2), 'h', 'lbl val start');
    P.fill('cut', [A, H, D], 'fill-piece em');
    P.seg('BH2', B, H2, 'aux dashed', 'aux');
    P.seg('CH2', C, H2, 'aux dashed', 'aux');
    P.point('H2', H2, 'H′', C, 16);
    P.poly('rect', [H, H2, C, D], 'em-line no-fill');
    P.label('form', pt(200, 270), 'aria = AB · h', 'lbl hand-lbl em');
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Ducem înălțimea <i>DH</i> pe baza <i>AB</i>. Lungimea ei e <i>h</i>.',
          because: 'înălțimea e perpendiculară pe bază, iar aici <i>H</i> cade pe segmentul <i>AB</i>; dacă <i>H</i> cade în afara lui <i>AB</i>, se procedează ca în varianta academică',
          focus: ['DH', 'rH', 'h'],
          apply: (s, a) => s.show(['DH', 'rH', 'H-dot', 'H-lbl', 'h'], a),
        },
        {
          text: 'Tăiem triunghiul dreptunghic <i>AHD</i>.',
          because: 'tăierea și lipirea nu schimbă aria: o parte mutată își păstrează aria',
          focus: ['cut'],
          apply: (s, a) => s.show(['cut'], a),
        },
        {
          text: 'Îl mutăm spre dreapta, cât lungimea lui <i>AB</i>. Latura <i>AD</i> ajunge exact pe <i>BC</i>, pentru că sunt paralele și egale.',
          because: '<i>AD</i> și <i>BC</i> sunt paralele și egale (lecția 1), deci translația cu <i>AB</i> duce <i>AD</i> exact pe <i>BC</i>',
          focus: ['cut', 'BH2', 'CH2'],
          apply: async (s, a) => {
            await s.move('cut', tr(B.x - A.x, 0), a, 1200);
            await s.show(['BH2', 'CH2', 'H2-dot', 'H2-lbl'], a);
          },
        },
        {
          text: 'Am obținut dreptunghiul <i>HH′CD</i>. Lungimea lui e <i>HH′</i> = <i>AB</i>, iar lățimea e <i>h</i>. N-am adăugat și n-am pierdut nimic, deci are aceeași arie ca paralelogramul.',
          because: 'nu am adăugat și nu am pierdut nimic; <i>HH′</i> = <i>AB</i>, iar lățimea e <i>h</i>',
          focus: ['rect'],
          apply: (s, a) => s.show(['rect'], a),
        },
        {
          text: 'Așadar <b>aria paralelogramului = <i>AB</i> · <i>h</i></b>, adică baza ori înălțimea dusă pe ea.',
          because: 'aria dreptunghiului este lungime · lățime',
          focus: ['form'],
          apply: (s, a) => s.show(['form'], a),
        },
      ],
    };
  },
};

const ex = {
  problem: '<p>Paralelogramul <i>ABCD</i> are <i>AB</i> = 9 cm, <i>AD</i> = 6 cm, iar înălțimea dusă pe <i>AB</i> are 4 cm. Află aria lui și înălțimea dusă pe <i>AD</i>.</p>',
  figure: () =>
    sketchFig({
      pts: { A: pt(0, 0), B: pt(9, 0), D: pt(Math.sqrt(20), 4), C: pt(9 + Math.sqrt(20), 4), H: pt(Math.sqrt(20), 0) },
      shape: ['A', 'B', 'C', 'D'],
      segs: [{ a: 'D', b: 'H', cls: 'aux dashed' }],
      rights: [['H', 'D', 'B']],
      sides: [
        { a: 'A', b: 'B', t: '9 cm', at: 0.8 },
        { a: 'A', b: 'D', t: '6 cm' },
        { a: 'D', b: 'H', t: '4 cm', flip: true },
      ],
    }),
  steps: [
    `${calc(`aria = AB · DH = 9 · 4 = ${ariaPar(9, 4)} cm²`)}`,
    'Aria se poate scrie și cu baza <i>AD</i>: aria = <i>AD</i> · <i>h</i>₂, unde <i>h</i>₂ e înălțimea dusă pe <i>AD</i>.',
    `${calc(`6 · h₂ = 36, deci h₂ = 36 : 6 = ${aDouaInaltime(9, 4, 6)} cm`)}`,
  ],
  answer: 'Răspuns: <span class="mono">aria = 36 cm², h₂ = 6 cm</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'par-aria',
    make(rng) {
      const b = rng.int(4, 20);
      const h = rng.int(2, 12);
      const l = h + rng.int(1, 6);
      return {
        type: 'numeric',
        prompt: `<p>Un paralelogram are o latură de ${b} cm, latura alăturată de ${l} cm, iar înălțimea dusă pe latura de ${b} cm are ${h} cm. Cât e aria?</p>`,
        figure: () => figParAria({ b: `${b} cm`, h: `${h} cm`, l: `${l} cm`, note: 'S = ?' }),
        answer: ariaPar(b, h),
        unit: 'cm²',
        mistakes: [
          { value: b * l, msg: 'Ai înmulțit cele două laturi. Aria e baza ori înălțimea, iar latura oblică nu e înălțime.' },
          { value: (b * h) / 2, msg: 'Aria paralelogramului nu se împarte la 2. Împărțirea la 2 e pentru triunghi.' },
        ],
        hints: ['Aria paralelogramului = baza · înălțimea dusă pe ea.', `Baza e ${b} cm. Înălțimea pe ea are ${h} cm.`, `Latura de ${l} cm nu-ți trebuie.`],
        help: { words: `Aria paralelogramului = baza · înălțimea dusă pe ea. Latura oblică nu intră în calcul.`, life: `Un covor în formă de paralelogram. Aria e cât un dreptunghi cu aceeași bază și înălțime.`, steps: [`Baza e ${b} cm, înălțimea pe ea ${h} cm.`, `Aria = baza · înălțimea.`, `${b} · ${h} = ${b * h}.`, `Aria este ${b * h} cm².`] },
        explain: `<p>${calc(`${b} · ${h} = ${b * h} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'par-aria-h',
    make(rng) {
      const b = rng.int(4, 16);
      const h = rng.int(2, 12);
      const S = b * h;
      return {
        type: 'numeric',
        prompt: `<p>Un paralelogram are aria de ${S} cm², iar baza <i>AB</i> = ${b} cm. Cât are înălțimea dusă pe <i>AB</i>?</p>`,
        figure: () => figParAria({ b: `${b} cm`, h: '?', hEm: true, note: `S = ${S} cm²` }),
        answer: h,
        unit: 'cm',
        mistakes: [
          { value: (2 * S) / b, msg: 'Așa se lucrează la triunghi. La paralelogram nu se împarte la 2.' },
          { value: S - b, msg: 'Aria e un produs, nu o sumă: înălțimea = aria : bază.' },
        ],
        hints: ['Aria = AB · h.', `${S} = ${b} · h.`, `h = ${S} : ${b}.`],
        help: { words: `Cunoști aria și baza. Cauți înălțimea dusă pe acea bază.`, life: `Știi suprafața unui covor și lungimea marginii de jos. Afli distanța până la marginea de sus.`, steps: [`Aria = AB · h, deci ${S} = ${b} · h.`, `h = aria : AB.`, `h = ${S} : ${b}.`, `Înălțimea are ${h} cm.`] },
        explain: `<p>${calc(`h = ${S} : ${b} = ${h} cm`)}</p>`,
      };
    },
  },
  {
    id: 'par-aria-doua-h',
    make(rng) {
      for (;;) {
        const ab = rng.int(5, 16);
        const h1 = rng.int(2, 10);
        const ad = rng.int(h1 + 1, 16);
        const h2 = aDouaInaltime(ab, h1, ad);
        if (!Number.isInteger(h2 * 2) || h2 >= ab) continue;
        return {
          type: 'numeric',
          prompt: `<p>Paralelogramul <i>ABCD</i> are <i>AB</i> = ${ab} cm și <i>AD</i> = ${ad} cm. Înălțimea dusă pe <i>AB</i> are ${h1} cm. Cât are înălțimea dusă pe <i>AD</i>?</p>`,
          figure: () => figParDouaInaltimi(ab, ad, h1),
          answer: h2,
          unit: 'cm',
          mistakes: [
            { value: h1, msg: 'Înălțimile duse pe două laturi alăturate sunt egale doar la romb.' },
            { value: (ad * h1) / ab, msg: 'Ai inversat laturile. Aria = AB · h₁ = AD · h₂.' },
          ],
          hints: ['Calculează întâi aria, cu baza AB.', `Aria = ${ab} · ${h1} = ${ab * h1} cm².`, `Aceeași arie = AD · h₂, deci h₂ = ${ab * h1} : ${ad}.`],
          help: { words: `Aria e aceeași, oricare latură ai lua ca bază. Fiecare bază are înălțimea ei.`, life: `Poți măsura același covor pornind de la oricare latură. Suprafața lui rămâne aceeași.`, steps: [`Aria = ${ab} · ${h1} = ${ab * h1} cm².`, `Cu baza AD: aria = ${ad} · h₂.`, `h₂ = ${ab * h1} : ${ad}.`, `h₂ = ${num(h2)} cm.`] },
          explain: `<p>${calc(`aria = ${ab} · ${h1} = ${ab * h1} cm²`)}${calc(`h₂ = ${ab * h1} : ${ad} = ${num(h2)} cm`)}</p>`,
        };
      }
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'par-aria-q',
    make(rng) {
      const b = rng.int(3, 15);
      const h = rng.int(2, 10);
      return {
        type: 'numeric',
        prompt: `<p>Paralelogramul <i>ABCD</i> are <i>AB</i> = ${b} cm, iar înălțimea dusă pe <i>AB</i> are ${h} cm. Cât e aria?</p>`,
        figure: () => figParAria({ b: `${b} cm`, h: `${h} cm`, note: 'S = ?' }),
        answer: b * h,
        unit: 'cm²',
        mistakes: [{ value: (b * h) / 2, msg: 'La paralelogram nu se împarte la 2.' }],
        explain: `<p>${calc(`${b} · ${h} = ${b * h} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'par-aria-q-jumatate',
    make(rng) {
      const S = 2 * rng.int(6, 40);
      return {
        type: 'numeric',
        prompt: `<p>Paralelogramul <i>ABCD</i> are aria de ${S} cm². Cât e aria triunghiului <i>ABD</i>?</p>`,
        figure: () => figParJumatate(S),
        answer: S / 2,
        unit: 'cm²',
        mistakes: [
          { value: S, msg: 'Diagonala BD taie paralelogramul în două triunghiuri congruente.' },
          { value: S / 4, msg: 'Triunghiul AOB are un sfert din arie, cu O punctul de intersecție al diagonalelor. ABD are jumătate.' },
        ],
        explain: `<p>Diagonala <i>BD</i> împarte paralelogramul în două triunghiuri congruente: ${calc(`${S} : 2 = ${S / 2} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'par-aria-q-formula',
    make: () => ({
      type: 'choice',
      prompt: '<p>Paralelogramul <i>ABCD</i> are <i>AB</i> = 8 cm, <i>AD</i> = 5 cm și ∢<i>A</i> = 60°. Care calcul dă aria?</p>',
      figure: () => figParFormula(8, 5, 60),
      options: [
        { text: 'AB · înălțimea dusă din D pe AB', correct: true },
        { text: 'AB · lungimea laturii alăturate AD', why: 'AD nu e perpendiculară pe AB (∢A = 60°), deci nu e înălțime.' },
        { text: '8 · 5 : 2', why: 'Împărțirea la 2 e de la triunghi. Iar AD tot nu e înălțime.' },
        { text: '(8 + 5) · 2', why: 'Acesta e perimetrul.' },
      ],
      explain: 'Aria = baza · înălțimea. Latura AD e oblică; înălțimea e perpendiculara din D pe AB.',
    }),
  },
];

export const ariaParLesson: LessonDef = {
  id: 'aria-paralelogramului',
  title: 'Aria paralelogramului',
  short: 'baza · înălțimea',
  kind: 'full',
  scope: 'orice paralelogram',
  statement: `
    <p>Aria unui paralelogram e <b>o latură înmulțită cu înălțimea dusă pe ea</b>.</p>
    <p>Poți lua oricare latură ca bază. Cu baza <i>AB</i> și înălțimea <i>h</i>₁, sau cu baza <i>AD</i> și înălțimea <i>h</i>₂, iese aceeași arie.</p>`,
  formula: 'A = b · h',
  margin: {
    statement: 'Diagonala împarte paralelogramul în două triunghiuri cu arii egale.',
    explore: 'Mută D pe orizontală: paralelogramul se strâmbă, dar aria rămâne aceeași.',
    pitfalls: 'Latura oblică nu e înălțime.',
  },
  explore: {
    title: 'Încearcă pe orice paralelogram',
    intro: 'Trage de <i>D</i> sau de <i>B</i>. Linia punctată e înălțimea dusă din <i>D</i>.',
    mount(host) {
      const foot = (p: Record<string, { x: number; y: number }>) => pt(p.D.x, 230);
      const fig = dragFig({
        start: { A: pt(60, 230), B: pt(260, 230), D: pt(120, 90), C: pt(320, 90) },
        movable: ['B', 'D'],
        drag(p, name, to) {
          const q = { ...p };
          if (name === 'B') q.B = pt(clamp(snap(to.x, SQUARE), 140, 300), 230);
          else {
            const f = freePt(to);
            q.D = pt(f.x, clamp(f.y, BOUNDS.minY, 190));
          }
          q.C = pt(q.B.x + q.D.x - q.A.x, q.D.y);
          return q.C.x <= BOUNDS.maxX && convexOk([q.A, q.B, q.C, q.D], 1600) ? q : p;
        },
        shape: ['A', 'B', 'C', 'D'],
        overlays: [
          segOv((p) => [p.D, foot(p)], 'aux dashed', 'aux'),
          segOv((p) => [foot(p), pt(clamp(p.D.x, p.A.x, p.B.x), 230)], 'aux dashed', 'aux'),
          pathOv((p) => rightAnglePath(foot(p), p.D, p.D.x < p.B.x ? p.B : p.A, 8)),
          dotOv(foot, 'H', pt(0, 18)),
        ],
        readout: (p) => {
          const b = lenCm(p.A, p.B);
          const h = lenCm(p.D, foot(p));
          return [
            { label: 'baza AB', value: cmText(b) },
            { label: 'înălțimea DH', value: cmText(h) },
            { label: 'aria', value: `${num(b)} · ${num(h)} ${[b, h, ariaPar(b, h)].every((v) => isExact(v)) ? "=" : "≈"} ${num(ariaPar(b, h))} cm²`, em: true },
            { label: 'latura AD', value: cmText(lenCm(p.A, p.D)) },
          ];
        },
        check: () => 'Latura <i>AD</i> se schimbă când strâmbi figura, dar aria depinde doar de bază și de înălțime.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Aria paralelogramului',
      ipoteza: 'paralelogramul <i>ABCD</i>, <i>DH</i> ⊥ <i>AB</i>, <i>h</i> = <i>DH</i>.',
      concluzie: 'aria(<i>ABCD</i>) = <i>AB</i> · <i>h</i>.',
      pasi: [
        'Tăiem Δ<i>AHD</i> și îl mutăm cu <i>AB</i> spre dreapta: <i>AD</i> ajunge pe <i>BC</i> (sunt paralele și egale).',
        'Se obține dreptunghiul <i>HH′CD</i>, cu <i>HH′</i> = <i>AB</i> și lățimea <i>h</i>.',
        'Nu am adăugat și nu am pierdut nimic, deci aria(<i>ABCD</i>) = aria(<i>HH′CD</i>) = <i>AB</i> · <i>h</i>.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'AB = 9 cm, AD = 6 cm, deci aria = 9 · 6 = 54 cm².',
      why: 'AD este oblică, deci nu este înălțimea pe AB. Produsul AB · AD dă aria doar la dreptunghi.',
      right: 'Cu înălțimea pe AB de 4 cm: aria = 9 · 4 = 36 cm².',
    },
    {
      wrong: 'Baza 9 cm și înălțimea 4 cm, deci aria = 9 · 4 : 2 = 18 cm².',
      why: 'Împărțirea la 2 este de la triunghi. Paralelogramul este format din două astfel de triunghiuri.',
      right: 'Aria = 9 · 4 = 36 cm².',
    },
    {
      wrong: 'AB = 9 cm, AD = 6 cm, înălțimea pe AD are 6 cm, deci aria = 9 · 6 = 54 cm².',
      why: 'Înălțimea se înmulțește cu latura pe care e dusă. Aici ea este dusă pe AD.',
      right: 'Cu AD ca bază: aria = 6 · 6 = 36 cm².',
    },
  ],
  exercises,
  quiz,
};
