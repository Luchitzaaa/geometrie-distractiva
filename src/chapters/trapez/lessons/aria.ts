import type { LessonDef, QuestionGen, ExerciseGen } from '../../../core/types';
import { trapFigure, segOverlay, pathOverlay, textOverlay, type TrapFigure } from '../figure';
import { rightAnglePath, polygon, s, text } from '../../../core/svg';
import { reducedMotion, wait } from '../../../core/motion';
import { writeOn, type Playback } from '../../../core/choreo';
import { h } from '../../../core/dom';
import { mid, pt, lerp, dist, type Pt } from '../../../core/geometry';
import { cmv, num } from '../../../core/format';
import { TrapScene, shapeVerts, bases, n, frac, calc, pivot, trapWithLegs } from '../kit';
import { sketch } from '../sketch';
import { aria, ariaDinLm, linieMijlocie, perimetru, inaltimeDinArie, bazaDinLm } from '../formulas';
import type { Verts, Measures } from '../model';

const cm2 = (v: number) => `${num(v, 3)} cm²`;

/**
 * Pe trapezul elevului: triunghiurile de la colțuri se taie, se rotesc în jurul mijloacelor laturilor
 * și formează dreptunghiul; formula se scrie sub el. Rămâne pe desen până când elevul trage de un punct.
 */
function cutAndMove(fig: TrapFigure): Playback {
  const m = fig.get();
  const c = cutPieces(m.v);
  const g = s('g', { class: 'cut-anim' });
  fig.layers.fill.appendChild(g);
  const pieces: [SVGPolygonElement, Pt][] = [];
  for (const [list, o] of [[c.left, c.M], [c.right, c.N]] as const) {
    if (!list) continue;
    const p = polygon(list, 'piece-outline');
    pivot(p, o);
    g.appendChild(p);
    pieces.push([p, o]);
  }
  const rect = polygon(c.rect, 'rect-outline');
  g.appendChild(rect);
  // sub baza mare, sub literele A și B; dacă trapezul e prea jos, deasupra bazei mici
  const fy = m.v.A.y <= 230 ? m.v.A.y + 40 : Math.max(16, m.v.D.y - 38);
  const formula = text(pt(200, fy), `aria = Lm · h = ${num(m.Lm)} · ${num(m.h)} = ${cm2(m.area)}`, 'lbl val em');
  g.appendChild(formula);
  let stopped = false;
  const finish = () => {
    stopped = true;
    g.remove();
  };
  if (reducedMotion()) {
    // varianta statică: piesele deja mutate, dreptunghiul și formula
    pieces.forEach(([p]) => (p.style.transform = 'rotate(180deg)'));
    return { done: Promise.resolve(), finish };
  }
  rect.style.opacity = '0';
  formula.style.opacity = '0';
  const done = (async () => {
    for (const [p] of pieces) {
      await p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: 'backwards' }).finished;
      await wait(250);
      if (stopped) return;
      await p.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], { duration: 950, easing: 'cubic-bezier(.3,.1,.25,1)', fill: 'forwards' }).finished;
      p.style.transform = 'rotate(180deg)';
      if (stopped) return;
    }
    rect.style.opacity = '';
    await rect.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }).finished;
    if (stopped) return;
    formula.style.opacity = '';
    await writeOn(formula, 900)?.finished;
  })().catch(() => undefined);
  return { done, finish };
}

/**
 * Bucata tăiată de perpendiculara pe baze dusă prin mijlocul unei laturi neparalele,
 * și locul în care ajunge după o rotire de 180° în jurul acelui mijloc.
 * Funcția e exportată ca să fie testată: bucățile mutate trebuie să formeze exact dreptunghiul Lm × h.
 */
export function cutPieces(v: Verts): { left: Pt[] | null; right: Pt[] | null; rect: Pt[]; M: Pt; N: Pt } {
  const M = mid(v.A, v.D);
  const N = mid(v.B, v.C);
  const yb = v.A.y;
  const yt = v.D.y;
  let left: Pt[] | null = null;
  if (v.A.x < v.D.x) left = [v.A, pt(M.x, yb), M];
  else if (v.D.x < v.A.x) left = [v.D, pt(M.x, yt), M];
  let right: Pt[] | null = null;
  if (v.B.x > v.C.x) right = [v.B, pt(N.x, yb), N];
  else if (v.C.x > v.B.x) right = [v.C, pt(N.x, yt), N];
  const rect = [pt(M.x, yb), pt(N.x, yb), pt(N.x, yt), pt(M.x, yt)];
  return { left, right, rect, M, N };
}

const proof: LessonDef['proof'] = {
  intro: 'Transformăm trapezul într-un triunghi cu aceeași arie.',
  hypothesis: 'Trapez <i>ABCD</i>, <i>AB</i> ∥ <i>CD</i>, bazele <i>B</i> și <i>b</i>, înălțimea <i>h</i>; <i>M</i> mijlocul lui <i>BC</i>.',
  conclusion: 'Aria trapezului = (<i>B</i> + <i>b</i>) · <i>h</i> : 2.',
  academic: [
    {
      title: 'Aria trapezului',
      teorema: 'Aria unui trapez este semisuma bazelor înmulțită cu înălțimea.',
      ipoteza: '<i>ABCD</i> trapez, <i>AB</i> ∥ <i>CD</i>, <i>AB</i> = <i>B</i>, <i>CD</i> = <i>b</i>, distanța dintre baze <i>h</i>.',
      concluzie: '𝒜(<i>ABCD</i>) = ½ · (<i>B</i> + <i>b</i>) · <i>h</i>.',
      pasi: [
        'Fie <i>M</i> mijlocul lui [<i>BC</i>] și <i>E</i> punctul în care dreapta <i>DM</i> taie dreapta <i>AB</i>.',
        'Δ<i>CMD</i> ≡ Δ<i>BME</i> (U.L.U.: <i>CM</i> = <i>BM</i>; ∢<i>CMD</i> ≡ ∢<i>BME</i> opuse la vârf; ∢<i>MCD</i> ≡ ∢<i>MBE</i> alterne interne), deci <i>BE</i> = <i>CD</i> = <i>b</i> și 𝒜(<i>CMD</i>) = 𝒜(<i>BME</i>).',
        '𝒜(<i>ABCD</i>) = 𝒜(<i>ABMD</i>) + 𝒜(<i>CMD</i>) = 𝒜(<i>ABMD</i>) + 𝒜(<i>BME</i>) = 𝒜(<i>ADE</i>).',
        '<i>B</i> e între <i>A</i> și <i>E</i> (ca la linia mijlocie, pasul 4), deci <i>AE</i> = <i>AB</i> + <i>BE</i> = <i>B</i> + <i>b</i>. Înălțimea din <i>D</i> a Δ<i>ADE</i> este <i>h</i>. Deci 𝒜(<i>ADE</i>) = ½ · (<i>B</i> + <i>b</i>) · <i>h</i>. ∎',
      ],
    },
  ],
  build(variant) {
    const v = shapeVerts('oarecare', variant, 215, 0);
    const T = new TrapScene(v, 'trapezul transformat într-un triunghi cu aceeași arie');
    const M = mid(v.B, v.C);
    // E e simetricul lui D față de M: stă pe prelungirea lui AB, la distanța b de B
    const E = pt(2 * M.x - v.D.x, 2 * M.y - v.D.y);
    const foot = pt(v.D.x, v.A.y);
    T.seg('h', v.D, foot, 'aux dashed', 'aux');
    T.label('lh', pt(v.D.x + 9, (v.D.y + foot.y) / 2), 'h', 'lbl start');
    T.point('M', M, 'M', T.center, 16).point('E', E, 'E', T.center, 16);
    T.seg('BE', v.B, E, 'ink-line', 'main');
    T.seg('DE', v.D, E, 'em-line dashed');
    T.sc.add('big', polygon([v.A, E, v.D], 'piece-outline'), 'aux');
    T.fill('cut', [v.C, M, v.D], 'piece-outline');
    pivot(T.sc.get('cut'), M);
    T.ticks('tCM', v.C, M, 1).ticks('tMB', M, v.B, 1).ticks('tCD', v.C, v.D, 2, 'mark em').ticks('tBE', v.B, E, 2, 'mark em');
    T.label('lB', pt((v.A.x + v.B.x) / 2, v.A.y + 16), 'B', 'lbl val');
    T.label('lb', pt((v.B.x + E.x) / 2, v.A.y + 16), 'b', 'lbl val em');
    T.label('f1', pt(200, v.A.y + 38), 'aria trapezului = aria ΔADE', 'lbl val em write');
    T.label('f2', pt(200, v.A.y + 56), '= (B + b) · h : 2', 'lbl val em write');
    return {
      scene: T.sc,
      steps: [
        {
          text: 'Fie <i>M</i> mijlocul laturii <i>BC</i>, iar <i>h</i> înălțimea trapezului.',
          because: "ipoteza e punctul de plecare: scriem ce se dă",
          focus: ['h'],
          apply: (s, a) => s.show(['h', 'lh', 'M-dot', 'M-lbl'], a),
        },
        {
          text: 'Prelungim <i>DM</i> până taie prelungirea lui <i>AB</i> în <i>E</i>.',
          because: "e o construcție ajutătoare: o să ne dea un triunghi cu aceeași arie",
          focus: ['DE','BE'],
          apply: async (s, a) => {
            await s.show(['DE', 'BE', 'E-dot', 'E-lbl'], a);
            await s.show(['big'], a);
          },
        },
        {
          text: 'Δ<i>CMD</i> ≡ Δ<i>BME</i> (cazul ULU): <i>CM</i> = <i>BM</i>, ∢<i>CMD</i> = ∢<i>BME</i> (opuse la vârf) și ∢<i>MCD</i> = ∢<i>MBE</i> (alterne interne, <i>CD</i> ∥ <i>BE</i>). Rotit cu 180° în jurul lui <i>M</i>, primul cade peste al doilea.',
          because: "două unghiuri egale și latura dintre ele egală înseamnă triunghiuri congruente (cazul ULU); unghiurile opuse la vârf sunt egale; alternele interne sunt egale la paralele",
          focus: ['cut'],
          apply: async (s, a) => {
            await s.show(['tCM', 'tMB', 'cut'], a);
            if (a) await wait(350);
            await s.move('cut', [{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], a, 1100);
          },
        },
        {
          text: 'Din congruență, <i>BE</i> = <i>CD</i> = <i>b</i>. Triunghiul <i>CMD</i> a ieșit din trapez, iar <i>BME</i> a intrat în loc, deci aria trapezului = aria Δ<i>ADE</i>.',
          because: "triunghiurile congruente au arii egale: trapezul pierde ΔCMD și primește ΔBME, aria rămâne aceeași",
          focus: ['tCD','tBE'],
          apply: async (s, a) => {
            await s.show(['tCD', 'tBE', 'lb'], a);
            await s.show(['f1'], a);
          },
        },
        {
          text: '<i>AE</i> = <i>AB</i> + <i>BE</i> = <i>B</i> + <i>b</i>, iar înălțimea lui Δ<i>ADE</i> e <i>h</i>. Deci <b>aria = (<i>B</i> + <i>b</i>) · <i>h</i> : 2</b>.',
          because: "B e între A și E (la fel ca la linia mijlocie), iar aria triunghiului este baza · înălțimea : 2, cu înălțimea lui ΔADE egală cu distanța dintre baze, h",
          focus: ['lB'],
          apply: async (s, a) => {
            await s.show(['lB'], a);
            await s.show(['f2'], a);
          },
        },
      ],
    };
  },
};

const ex = (() => {
  const Lm = 9;
  const A = 54;
  const B = 12;
  const hh = A / Lm;
  const b = bazaDinLm(Lm, B);
  return {
    problem: `<p>Un trapez are linia mijlocie de ${n(Lm)} cm și aria de ${n(A)} cm². Baza mare are ${n(B)} cm. Află înălțimea și baza mică.</p>`,
    figure: () => sketch({ kind: 'oarecare', B, b, h: hh, offset: 2, midline: true, height: 'D', unknown: 'h', labels: { AB: `${n(B)} cm`, CD: 'b = ?', Lm: `${n(Lm)} cm`, h: 'h = ?' } }),
    steps: [
      `Aria scrisă cu linia mijlocie: ${calc(`aria = Lm · h`)}`,
      `Punem numerele: ${calc(`${n(A)} = ${n(Lm)} · h`)}`,
      `Deci ${calc(`h = ${n(A)} : ${n(Lm)} = ${n(hh)} cm`)}`,
      `Pentru baza mică folosim linia mijlocie: ${calc(`B + b = 2 · ${n(Lm)} = ${n(2 * Lm)}, deci b = ${n(2 * Lm)} − ${n(B)} = ${n(b)} cm`)}`,
      `Verificare cu formula cealaltă: ${calc(`(${n(B)} + ${n(b)}) · ${n(hh)} : 2 = ${n(aria(B, b, hh))} cm²`)} ✓`,
    ],
    answer: `Răspuns: <span class="mono">h = ${n(hh)} cm</span>, <span class="mono">b = ${n(b)} cm</span>.`,
  };
})();

const exercises: ExerciseGen[] = [
  {
    id: 'aria-din-baze',
    make(rng) {
      const { B, b } = bases(rng, { maxB: 16 });
      const hh = rng.int(2, 10);
      const A = aria(B, b, hh);
      return {
        type: 'numeric',
        prompt: `<p>Un trapez are bazele de ${n(B)} cm și ${n(b)} cm, iar înălțimea de ${n(hh)} cm. Află aria lui.</p>`,
        figure: () => sketch({ kind: 'oarecare', B, b, h: hh, height: 'D', labels: { AB: `${n(B)} cm`, CD: `${n(b)} cm`, h: `${n(hh)} cm` } }),
        answer: A,
        unit: 'cm²',
        mistakes: [
          { value: (B + b) * hh, msg: `Ai calculat (B + b) · h = ${n((B + b) * hh)}, dar n-ai împărțit la 2. Asta e aria a două trapeze.` },
          { value: linieMijlocie(B, b), msg: `${n(linieMijlocie(B, b))} e linia mijlocie. Înmulțește-o cu h.` },
          { value: B * hh, msg: 'Ai folosit doar baza mare, ca la un dreptunghi.' },
          { value: (B * b * hh) / 2, msg: 'Bazele se adună, nu se înmulțesc.' },
          { value: B + b + hh, msg: 'Ai adunat totul. Aria se obține înmulțind.' },
        ],
        hints: ['Formula: (B + b) · h : 2.', `B + b = ${n(B + b)}.`, `${n(B + b)} · ${n(hh)} = ${n((B + b) * hh)}. Acum împarte la 2.`],
        help: { words: `Aria trapezului = (B + b) · h : 2. B și b sunt bazele, h înălțimea.`, life: `Un teren în formă de trapez are aria unui dreptunghi cu aceeași înălțime și cu lungimea cât media bazelor.`, steps: [`Bazele: ${n(B)} cm și ${n(b)} cm. Înălțimea: ${n(hh)} cm.`, `B + b = ${n(B + b)}.`, `${n(B + b)} · ${n(hh)} : 2.`, `Aria este ${n(A)} cm².`] },
        explain: `<p>${calc(`aria = (${n(B)} + ${n(b)}) · ${n(hh)} : 2 = ${n(B + b)} · ${n(hh)} : 2 = ${n(A)} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'inaltime-din-arie',
    make(rng) {
      const { B, b } = bases(rng, { maxB: 16 });
      const hh = rng.int(2, 10);
      const A = aria(B, b, hh);
      return {
        type: 'numeric',
        prompt: `<p>Aria unui trapez e ${n(A)} cm², iar bazele au ${n(B)} cm și ${n(b)} cm. Cât e înălțimea?</p>`,
        answer: hh,
        unit: 'cm',
        mistakes: [
          { value: A / (B + b), msg: `Ai împărțit aria la B + b. Dar aria = (B + b) · h : 2, deci întâi înmulțești aria cu 2.` },
          { value: A / B, msg: 'Ai împărțit doar la baza mare. Folosește amândouă bazele.' },
          { value: (2 * A) / (B * b), msg: 'Bazele se adună, nu se înmulțesc.' },
        ],
        hints: [
          'Scrie formula ariei și pune ce știi: (B + b) · h : 2 = aria.',
          `Atunci (B + b) · h = 2 · ${n(A)} = ${n(2 * A)}.`,
          `Deci h = ${n(2 * A)} : ${n(B + b)}.`,
        ],
        help: { words: `Aria = (B + b) · h : 2. Cunoști aria și bazele, cauți h.`, life: `Știi suprafața unui teren în formă de trapez și lungimile bazelor. Afli distanța dintre baze.`, steps: [`(B + b) · h = 2 · ${n(A)} = ${n(2 * A)}.`, `B + b = ${n(B + b)}.`, `h = ${n(2 * A)} : ${n(B + b)}.`, `Înălțimea are ${n(hh)} cm.`] },
        explain: `<p>${calc(`h = 2 · ${n(A)} : (${n(B)} + ${n(b)}) = ${n(2 * A)} : ${n(B + b)} = ${n(inaltimeDinArie(A, B, b))} cm`)}</p>`,
      };
    },
  },
  {
    id: 'perimetru-cu-h',
    make(rng) {
      // laturile oblice vin din înălțime și proiecții, ca trapezul să existe
      const { B, b, h: hh, l1, l2 } = trapWithLegs(rng);
      const P = perimetru(B, l2, b, l1);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul <i>ABCD</i> are <i>AB</i> = ${n(B)} cm, <i>CD</i> = ${n(b)} cm, <i>AD</i> = ${n(l1)} cm, <i>BC</i> = ${n(l2)} cm și înălțimea de ${n(hh)} cm. Cât e perimetrul?</p>`,
        answer: P,
        unit: 'cm',
        mistakes: [
          { value: P + hh, msg: 'Ai adunat și înălțimea. Ea nu e latură a trapezului.' },
          { value: B + b + 2 * hh, msg: 'Ai pus înălțimea în locul laturilor neparalele. Înălțimea nu e latură, iar o latură oblică nu poate fi mai scurtă decât ea.' },
          { value: B + b, msg: 'Lipsesc laturile neparalele.' },
        ],
        hints: ['Perimetrul înseamnă toate cele patru laturi.', 'Înălțimea nu e una dintre ele.', `${n(B)} + ${n(l2)} + ${n(b)} + ${n(l1)} = ?`],
        help: { words: `Perimetrul e suma celor patru laturi. Înălțimea nu e latură.`, life: `Pui gard în jurul unui teren: măsori doar marginile, nu și distanța dintre ele.`, steps: [`Laturile sunt ${n(B)}, ${n(l2)}, ${n(b)} și ${n(l1)} cm.`, `Înălțimea nu intră în calcul.`, `P = ${n(B)} + ${n(l2)} + ${n(b)} + ${n(l1)}.`, `Perimetrul este ${n(P)} cm.`] },
        explain: `<p>${calc(`P = ${n(B)} + ${n(l2)} + ${n(b)} + ${n(l1)} = ${n(P)} cm`)} Înălțimea nu intră în perimetru.</p>`,
      };
    },
  },
];

export const ariaQuiz: QuestionGen[] = [
  {
    id: 'aria-calc',
    make(rng) {
      const { B, b } = bases(rng, { maxB: 16 });
      const hh = rng.int(2, 9);
      const A = aria(B, b, hh);
      return {
        type: 'numeric',
        prompt: `<p>Bazele unui trapez au ${n(B)} cm și ${n(b)} cm, iar înălțimea ${n(hh)} cm. Cât e aria?</p>`,
        answer: A,
        unit: 'cm²',
        mistakes: [
          { value: (B + b) * hh, msg: 'Ai uitat să împarți la 2.' },
          { value: linieMijlocie(B, b), msg: 'Asta e linia mijlocie. Înmulțește-o cu h.' },
          { value: B * hh, msg: 'Ai folosit doar baza mare.' },
          { value: B + b + hh, msg: 'Ai adunat totul. Aria se obține înmulțind.' },
        ],
        explain: `<p>${calc(`(${n(B)} + ${n(b)}) · ${n(hh)} : 2 = ${n(A)} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'aria-din-lm',
    make(rng) {
      const Lm = rng.int(4, 15);
      const hh = rng.int(2, 9);
      return {
        type: 'numeric',
        prompt: `<p>Linia mijlocie a unui trapez are ${n(Lm)} cm, iar înălțimea ${n(hh)} cm. Cât e aria?</p>`,
        answer: ariaDinLm(Lm, hh),
        unit: 'cm²',
        mistakes: [
          { value: (Lm * hh) / 2, msg: 'Ai împărțit la 2 de două ori. Lm are deja împărțirea în ea: Lm = (B + b) : 2.' },
          { value: 2 * Lm * hh, msg: 'Nu mai dubla nimic: aria = Lm · h, direct.' },
          { value: Lm + hh, msg: 'Aria se obține înmulțind, nu adunând.' },
        ],
        explain: `<p>${calc(`aria = Lm · h = ${n(Lm)} · ${n(hh)} = ${n(Lm * hh)} cm²`)}</p>`,
      };
    },
  },
  {
    id: 'perimetru',
    make(rng) {
      const { B, b, h: hh, l1, l2 } = trapWithLegs(rng);
      return {
        type: 'numeric',
        prompt: `<p>Un trapez are bazele de ${n(B)} cm și ${n(b)} cm, laturile neparalele de ${n(l1)} cm și ${n(l2)} cm, iar înălțimea de ${n(hh)} cm. Cât e perimetrul?</p>`,
        answer: perimetru(B, b, l1, l2),
        unit: 'cm',
        mistakes: [
          { value: perimetru(B, b, l1, l2, hh), msg: 'Ai adunat și înălțimea. Ea nu e latură.' },
          { value: aria(B, b, hh), msg: 'Ai calculat aria. Perimetrul e suma laturilor.' },
        ],
        explain: `<p>${calc(`${n(B)} + ${n(b)} + ${n(l1)} + ${n(l2)} = ${n(perimetru(B, b, l1, l2))} cm`)}</p>`,
      };
    },
  },
  {
    id: 'unitate-arie',
    make: () => ({
      type: 'choice',
      prompt: '<p>Bazele și înălțimea sunt date în centimetri. În ce se măsoară aria?</p>',
      options: [
        { text: 'cm²', correct: true },
        { text: 'cm', why: 'În cm se măsoară lungimile, de exemplu perimetrul.' },
        { text: 'cm³', why: 'În cm³ se măsoară volumul unui corp, nu suprafața unei figuri.' },
      ],
      explain: 'Aria înseamnă cm înmulțiți cu cm, deci cm².',
    }),
  },
];

const r2 = (v: number) => Math.round(v * 100) / 100;
const exact = (v: number) => Math.abs(v - r2(v)) < 1e-9;
const approxCm = (v: number) => `${exact(v) ? '' : '≈'}${cmv(v)}`;
/** Perimetrul din laturile rotunjite, ca suma afișată să bată cu ce vede elevul. */
const perimSum = (m: Measures) => r2(r2(m.B) + r2(m.BC) + r2(m.b) + r2(m.AD));
const legsExact = (m: Measures) => exact(m.AD) && exact(m.BC);

function perimeterMount(host: HTMLElement): void {
  host.appendChild(
    h('div', {
      class: 'statement',
      html: '<p><b>Perimetrul</b> e suma tuturor laturilor: <span class="mono">P = AB + BC + CD + DA</span>. La trapez nu există o scurtătură: aduni pur și simplu cele patru laturi.</p><p>Înălțimea <b>nu</b> intră în perimetru, pentru că nu e latură.</p>',
    }),
  );
  const fig = trapFigure({
    kind: 'oarecare',
    label: 'trapez cu lungimile laturilor',
    overlays: [
      textOverlay((m) => ({ p: pt((m.v.A.x + m.v.B.x) / 2, m.v.A.y + 18), t: cmv(m.B) })),
      textOverlay((m) => ({ p: pt((m.v.D.x + m.v.C.x) / 2, m.v.D.y - 16), t: cmv(m.b) })),
      // Laturile oblice: eticheta stă în interiorul trapezului, ca să nu iasă din desen pe telefon.
      textOverlay((m) => ({ p: lerp(m.M, m.N, Math.min(0.3, 46 / dist(m.M, m.N))), t: approxCm(m.AD) })),
      textOverlay((m) => ({ p: lerp(m.N, m.M, Math.min(0.3, 46 / dist(m.M, m.N))), t: approxCm(m.BC) })),
    ],
    readout: (m) => [{ label: 'P', value: `${legsExact(m) ? '' : '≈ '}${cmv(perimSum(m))}`, em: true }],
    check: (m) =>
      `${num(m.B)} + ${num(m.BC)} + ${num(m.b)} + ${num(m.AD)} ${legsExact(m) ? '=' : '≈'} <b>${num(perimSum(m))} cm</b>` +
      (legsExact(m) ? '' : '<br><span class="muted">Laturile oblice nu ies exact, așa că le-am rotunjit la sutimi.</span>'),
  });
  host.appendChild(fig.el);
}

export const ariaLesson: LessonDef = {
  id: 'aria-si-perimetrul',
  title: 'Aria și perimetrul',
  short: 'aria = (B + b) · h : 2, perimetrul = suma laturilor',
  kind: 'full',
  scope: 'orice trapez',
  statement: `
    <p>Aria trapezului e <b>suma bazelor înmulțită cu înălțimea, totul împărțit la 2</b>.</p>
    <p>Cum (<i>B</i> + <i>b</i>) : 2 e chiar linia mijlocie, aria se poate scrie mai scurt: <b>linia mijlocie ori înălțimea</b>.</p>
    <p><b>Perimetrul</b> trapezului e suma celor patru laturi. Lungimile se măsoară în cm, aria în cm².</p>`,
  formula: `aria = ${frac('(B + b) · h', '2')} <span class="nw">= Lm · h</span><br><span class="nw">P = AB + BC + CD + DA</span>`,
  margin: {
    statement: 'Cele două formule dau același rezultat. Folosește-o pe cea pentru care ai datele.',
    explore: 'Schimbă tipul trapezului: formula merge la toate.',
    proof: 'Triunghiul de sus se rotește în jurul lui M și umple exact locul din dreapta. Aria nu se schimbă.',
    pitfalls: 'Aria iese în cm², perimetrul în cm. Nu le amesteca.',
  },
  explore: {
    intro: 'Trage de colțuri. Aria măsurată direct pe desen e comparată cu formula.',
    mount(host) {
      const fig = trapFigure({
        kind: 'oarecare',
        kindSwitch: ['oarecare', 'isoscel', 'dreptunghic'],
        afterIntro: cutAndMove,
        overlays: [
          segOverlay((m) => [m.v.C, pt(m.v.C.x, m.v.A.y)], 'aux dashed', 'aux'),
          pathOverlay((m) => rightAnglePath(pt(m.v.C.x, m.v.A.y), m.v.C, m.v.A, 8), 'mark'),
          textOverlay((m) => ({ p: pt(m.v.C.x - 8, (m.v.C.y + m.v.A.y) / 2), t: 'h' }), 'lbl'),
          segOverlay((m) => [m.M, m.N], 'aux dashed', 'aux'),
        ],
        readout: (m) => [
          { label: 'B', value: cmv(m.B) },
          { label: 'b', value: cmv(m.b) },
          { label: 'h', value: cmv(m.h) },
          { label: 'aria măsurată', value: cm2(m.area), em: true },
        ],
        check: (m) =>
          `(${num(m.B)} + ${num(m.b)}) · ${num(m.h)} : 2 = <b>${cm2(aria(m.B, m.b, m.h))}</b>. Cu linia mijlocie: ${num(m.Lm)} · ${num(m.h)} = ${cm2(ariaDinLm(m.Lm, m.h))}.`,
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  extra: [{ title: 'Perimetrul', mount: perimeterMount }],
  pitfalls: [
    {
      wrong: 'B = 10, b = 4, h = 4, deci aria = (10 + 4) · 4 = 56 cm².',
      why: 'Fără împărțire obții aria a două trapeze. Două trapeze identice, unul întors, fac un paralelogram cu baza B + b.',
      right: 'aria = (10 + 4) · 4 : 2 = 28 cm².',
    },
    {
      wrong: 'Lm = 7, h = 4, deci aria = 7 · 4 : 2 = 14 cm².',
      why: 'Linia mijlocie are deja împărțirea la 2 în ea. Dacă mai împarți o dată, iese jumătate din arie.',
      right: 'aria = 7 · 4 = 28 cm².',
    },
    {
      wrong: 'B = 10, b = 4, h = 4, deci aria = (10 + 4) · 4 : 2 = 28 cm.',
      why: 'Aria se măsoară în cm², nu în cm. Centimetrii măsoară lungimi, iar aria spune câte pătrățele de 1 cm² încap în figură.',
      right: 'aria = (10 + 4) · 4 : 2 = 28 cm².',
    },
    {
      wrong: 'B = 10, b = 4, h = 4, deci perimetrul e 10 + 4 + 4 = 18 cm.',
      why: 'Înălțimea nu e latură, iar laturile neparalele lipsesc din sumă.',
      right: 'Cu laturile neparalele de câte 5 cm: P = 10 + 5 + 4 + 5 = 24 cm.',
    },
  ],
  exercises,
  quiz: ariaQuiz,
};

