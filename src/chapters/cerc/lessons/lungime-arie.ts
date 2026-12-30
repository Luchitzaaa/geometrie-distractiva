import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, textOv } from '../../../core/dragfig';
import { PolyScene, pivotAt } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, snap, clamp } from '../../../core/geometry';
import { SQUARE, num } from '../../../core/format';
import { calc, lenCm } from '../../common';
import { CO, circFig } from '../kit';
import { lungimeCercPi, ariaCercPi } from '../formulas';

const NS = [12, 16, 8, 20];
const R = 80;

/** Felia i din n, ca drum SVG cu vârful în centrul O. */
function sector(o: { x: number; y: number }, r: number, i: number, n: number): { d: string; mid: number } {
  const step = 360 / n;
  const a0 = i * step;
  const a1 = a0 + step;
  const P = (deg: number) => pt(o.x + r * Math.cos((deg * Math.PI) / 180), o.y + r * Math.sin((deg * Math.PI) / 180));
  const p0 = P(a0);
  const p1 = P(a1);
  return { d: `M ${o.x} ${o.y} L ${p0.x} ${p0.y} A ${r} ${r} 0 0 1 ${p1.x} ${p1.y} Z`, mid: a0 + step / 2 };
}

/** Unde ajunge felia i în rândul de felii: translație și rotație (în sensul SVG, y în jos). */
export function sectorTarget(i: number, n: number, r: number, row: { x0: number; yT: number }): { dx: number; dy: number; rot: number; apex: { x: number; y: number } } {
  const half = 180 / n;
  const w = 2 * r * Math.sin((half * Math.PI) / 180);
  const h = r * Math.cos((half * Math.PI) / 180);
  const mid = i * (360 / n) + half;
  const j = Math.floor(i / 2);
  // felii pare: vârful sus, arcul în jos (direcția 90° în SVG); impare: vârful jos, arcul în sus (270°)
  const up = i % 2 === 0;
  const apex = up ? pt(row.x0 + j * w, row.yT) : pt(row.x0 + w / 2 + j * w, row.yT + h);
  let rot = (up ? 90 : 270) - mid;
  rot = ((rot % 360) + 540) % 360 - 180;
  return { dx: apex.x - CO.x, dy: apex.y - CO.y, rot, apex };
}

const proof: ProofDef = {
  intro: 'Tăiem discul în felii și le așezăm altfel. Formula ariei iese din aria paralelogramului. E o justificare intuitivă, nu o demonstrație riguroasă.',
  hypothesis: 'Un disc de rază <i>r</i>, tăiat în felii egale.',
  conclusion: 'Lungimea cercului este <i>L</i> = 2 · π · <i>r</i>, iar aria discului este π · <i>r</i>².',
  otherLabel: 'cu alt număr de felii',
  build(variant) {
    const n = NS[variant % NS.length];
    const half = 180 / n;
    const w = 2 * R * Math.sin((half * Math.PI) / 180);
    const width = (n / 2 + 0.5) * w;
    const row = { x0: 200 - width / 2 + w / 2, yT: 110 };
    const P = new PolyScene({ O: CO }, { label: 'aria discului, din felii', center: CO });
    P.circle('circ', CO, R, 'ink-line no-fill');
    const ids: string[] = [];
    for (let i = 0; i < n; i++) {
      const s = sector(CO, R, i, n);
      P.path(`s${i}`, s.d, i % 2 === 0 ? 'fill-piece blue' : 'fill-piece em', 'fill');
      pivotAt(P.sc.get(`s${i}`), CO);
      ids.push(`s${i}`);
    }
    P.label('lpr', pt(200, row.yT + R * Math.cos((half * Math.PI) / 180) + 26), 'jos: jumătate din cerc ≈ π · r', 'lbl val');
    P.label('lr', pt(row.x0 - w / 2 - 18, row.yT + 40), 'r', 'lbl val');
    P.label('form', pt(200, 268), 'aria ≈ π · r · r = π · r²', 'lbl hand-lbl em');
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Lungimea cercului de rază <i>r</i> este <i>L</i> = 2 · π · <i>r</i>. Jumătate din ea este π · <i>r</i>.',
          because: 'π este raportul dintre lungimea cercului și diametrul lui: <i>L</i> = π · 2<i>r</i>',
          apply: (s, an) => s.show(['circ'], an),
        },
        {
          text: 'Tăiem discul în mai multe felii egale, ca o pizza. Fiecare felie are două laturi de lungime <i>r</i> și o bucată de arc.',
          because: 'împărțim discul în bucăți fără să pierdem nimic: aria totală rămâne aceeași',
          apply: (s, an) => s.show(ids, an),
        },
        {
          text: 'Așezăm feliile una lângă alta, pe rând cu vârful în sus și cu vârful în jos.',
          because: 'rearanjarea nu schimbă aria',
          apply: async (s, an) => {
            s.hide(['circ']);
            await Promise.all(
              ids.map((id, i) => {
                const t = sectorTarget(i, n, R, row);
                return s.move(id, [{ transform: 'translate(0px, 0px) rotate(0deg)' }, { transform: `translate(${t.dx}px, ${t.dy}px) rotate(${t.rot}deg)` }], an, 1400);
              }),
            );
          },
        },
        {
          text: 'Iese o figură aproape ca un paralelogram. Jos stau arcele a jumătate din felii, adică π · <i>r</i>. Înălțimea e cât raza, <i>r</i>.',
          because: 'arcele de jos sunt arcele a jumătate din felii, deci cât jumătate din lungimea cercului',
          apply: (s, an) => s.show(['lpr', 'lr'], an),
        },
        {
          text: 'Cu felii tot mai subțiri, figura seamănă tot mai mult cu un dreptunghi cu laturile π · <i>r</i> și <i>r</i>. Deci <b>aria discului = π · <i>r</i> · <i>r</i> = π · <i>r</i>²</b>.',
          because: 'feliile devin tot mai subțiri, deci figura seamănă tot mai bine cu un dreptunghi. Aria lui e lungime · lățime',
          apply: (s, an) => s.show(['form'], an),
        },
      ],
    };
  },
};

/** Cerc cu raza sau diametrul scris pe desen (și, când se cere, necunoscuta). */
const radiusFig = (t: string, diameter = false, em = false) =>
  circFig(
    diameter
      ? { on: { A: 180, B: 0 }, dashed: [['A', 'B']], sides: [{ a: 'A', b: 'B', t, em, d: -13 }] }
      : { on: { A: 0 }, dashed: [['O', 'A']], sides: [{ a: 'O', b: 'A', t, em }] },
  );

const PI_HINT = '<p class="hand-note">Scrie doar numărul din fața lui π. De exemplu, pentru 10π scrii 10.</p>';

const ex = {
  problem: '<p>Un cerc are raza de 5 cm. Află lungimea cercului și aria discului.</p>',
  figure: () =>
    sketchFig({
      pts: { O: pt(0, 0), A: pt(5, 0) },
      circle: { c: 'O', r: 5 },
      segs: [{ a: 'O', b: 'A', cls: 'ink-line' }],
      sides: [{ a: 'O', b: 'A', t: '5 cm' }],
      dots: ['O'],
      w: 240,
    }),
  steps: [
    `${calc(`L = 2 · π · 5 = ${lungimeCercPi(5)}π cm ≈ 31,4 cm`)}`,
    `${calc(`A = π · 5² = ${ariaCercPi(5)}π cm² ≈ 78,5 cm²`)}`,
    'Dacă problema nu cere aproximare, lași rezultatul cu π.',
  ],
  answer: 'Răspuns: <span class="mono">L = 10π cm, A = 25π cm²</span>.',
};

const exercises: ExerciseGen[] = [
  {
    id: 'cerc-lungime',
    make(rng) {
      const r = rng.int(2, 25);
      return {
        type: 'numeric',
        prompt: `<p>Un cerc are raza de ${r} cm. Cât e lungimea cercului?</p>${PI_HINT}`,
        figure: () => radiusFig(`${r} cm`),
        answer: lungimeCercPi(r),
        unit: 'π cm',
        mistakes: [
          { value: r * r, msg: 'πr² e aria. Lungimea cercului e 2πr.' },
          { value: r, msg: 'Lungimea e 2πr: ai uitat de 2.' },
        ],
        help: { words: `Lungimea cercului e cât un fir pus pe marginea lui. Se calculează cu raza. Scrii doar numărul din fața lui π.`, life: `Înfășori o sfoară pe marginea unei farfurii. Lungimea sforii e lungimea cercului.`, steps: [`Formula: L = 2 · π · r.`, `Raza e ${r} cm.`, `L = 2 · π · ${r} = ${2 * r}π cm.`, `Scrii doar numărul din fața lui π: ${2 * r}.`] },
        hints: ['Lungimea cercului = 2 · π · r.', `2 · π · ${r}.`],
        explain: `<p>${calc(`L = 2 · π · ${r} = ${2 * r}π cm`)}</p>`,
      };
    },
  },
  {
    id: 'cerc-aria-d',
    make(rng) {
      const r = rng.int(2, 15);
      return {
        type: 'numeric',
        prompt: `<p>Un disc are diametrul de ${2 * r} cm. Cât e aria lui?</p>${PI_HINT}`,
        figure: () => radiusFig(`${2 * r} cm`, true),
        answer: ariaCercPi(r),
        unit: 'π cm²',
        mistakes: [
          { value: 4 * r * r, msg: 'În formulă intră raza, nu diametrul. Raza e jumătate din diametru.' },
          { value: 2 * r, msg: 'Aceasta e lungimea cercului (2πr). Aria e πr².' },
        ],
        help: { words: `Aria discului arată cât loc ocupă suprafața din interiorul cercului. Raza e jumătate din diametru. Ni se dă diametrul.`, life: `O față de masă rotundă acoperă o parte din masă. Cât loc acoperă, atât e aria.`, steps: [`Diametrul e ${2 * r} cm, deci raza e ${2 * r} : 2 = ${r} cm.`, `Formula: A = π · r².`, `A = π · ${r}² = ${r * r}π cm².`, `Scrii doar numărul din fața lui π: ${r * r}.`] },
        hints: ['Aria discului = π · r².', `Raza = ${2 * r} : 2 = ${r} cm.`, `π · ${r}².`],
        explain: `<p>${calc(`r = ${r} cm`)}${calc(`A = π · ${r}² = ${r * r}π cm²`)}</p>`,
      };
    },
  },
  {
    id: 'cerc-aria-din-l',
    make(rng) {
      const r = rng.int(2, 15);
      return {
        type: 'numeric',
        prompt: `<p>Lungimea unui cerc e ${2 * r}π cm. Cât e aria discului?</p>${PI_HINT}`,
        figure: () => radiusFig('r = ?', false, true),
        answer: r * r,
        unit: 'π cm²',
        mistakes: [
          { value: 4 * r * r, msg: `${2 * r} e diametrul, nu raza. Din 2πr = ${2 * r}π rezultă r = ${r}.` },
          { value: 2 * r, msg: 'Asta e lungimea. Aria cere întâi raza.' },
        ],
        help: { words: `Lungimea cercului e cât un fir pus pe marginea lui. Aria discului e cât loc ocupă suprafața din interior. Din lungime afli raza, apoi aria.`, life: `Știi cât e sfoara din jurul farfuriei. Din ea afli raza, apoi cât loc ocupă farfuria.`, steps: [`Lungimea: 2πr = ${2 * r}π.`, `Împarți la 2π: r = ${r} cm.`, `A = π · ${r}² = ${r * r}π cm².`, `Scrii doar numărul din fața lui π: ${r * r}.`] },
        hints: ['Din lungime afli raza: 2πr = L.', `2πr = ${2 * r}π, deci r = ${r} cm.`, `A = π · ${r}².`],
        explain: `<p>${calc(`r = ${2 * r} : 2 = ${r} cm`)}${calc(`A = ${r * r}π cm²`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'cerc-q-l',
    make(rng) {
      const r = rng.int(2, 20);
      return {
        type: 'numeric',
        prompt: `<p>Raza unui cerc e ${r} cm. Cât e lungimea cercului?</p>${PI_HINT}`,
        figure: () => radiusFig(`${r} cm`),
        answer: 2 * r,
        unit: 'π cm',
        mistakes: [{ value: r * r, msg: 'Acesta e numărul din fața lui π la arie. Lungimea e 2πr.' }],
        explain: `<p>${calc(`2 · π · ${r} = ${2 * r}π cm`)}</p>`,
      };
    },
  },
  {
    id: 'cerc-q-a',
    make(rng) {
      const r = rng.int(2, 15);
      return {
        type: 'numeric',
        prompt: `<p>Raza unui disc e ${r} cm. Cât e aria lui?</p>${PI_HINT}`,
        figure: () => radiusFig(`${r} cm`),
        answer: r * r,
        unit: 'π cm²',
        mistakes: [{ value: 2 * r, msg: 'Acesta e numărul din fața lui π la lungime. Aria e πr².' }],
        explain: `<p>${calc(`π · ${r}² = ${r * r}π cm²`)}</p>`,
      };
    },
  },
  {
    id: 'cerc-q-pi',
    make: () => ({
      type: 'choice',
      figure: () => radiusFig('d', true),
      prompt: '<p>Ce înseamnă numărul π ≈ 3,14?</p>',
      options: [
        { text: 'de câte ori e mai lung cercul decât diametrul', correct: true },
        { text: 'de câte ori e mai lung cercul decât raza', why: 'Cercul e de 2π ≈ 6,28 ori mai lung decât raza.' },
        { text: 'aria unui cerc cu raza 2 cm', why: 'Aria acelui cerc e π · 2² = 4π ≈ 12,57 cm². Iar π e un raport, fără unitate.' },
        { text: 'un număr ales din convenție, ca să iasă calculul mai ușor', why: 'E un raport care iese la fel la orice cerc, oricât de mare.' },
      ],
      explain: 'La orice cerc, lungimea împărțită la diametru dă același număr: π ≈ 3,14.',
    }),
  },
];

export const lungimeArieLesson: LessonDef = {
  id: 'lungimea-si-aria-cercului',
  title: 'Lungimea cercului și aria discului',
  short: 'L = 2πr, A = πr²',
  kind: 'full',
  scope: 'orice cerc',
  statement: `
    <p>La orice cerc, lungimea împărțită la diametru dă același număr, notat <b>π</b> (pi), cu aproximativ <b>3,14</b>.</p>
    <p>De aici: <b>lungimea cercului = 2 · π · r</b>.</p>
    <p>Suprafața din interiorul cercului se numește <b>disc</b>. <b>Aria discului = π · r²</b>.</p>`,
  formula: 'L = 2πr<br>A = πr²',
  margin: {
    statement: 'De obicei lași rezultatul cu π: 10π cm, nu 31,4 cm.',
    explore: 'Dublezi raza: lungimea se dublează, aria crește de 4 ori.',
    pitfalls: 'În formule intră raza, nu diametrul.',
  },
  explore: {
    title: 'Încearcă pe cerc',
    intro: 'Trage de punctul {pt:A} ca să mărești sau să micșorezi raza.',
    mount(host) {
      const fig = dragFig({
        start: { O: CO, A: pt(CO.x + 80, CO.y) },
        movable: ['A'],
        drag: (p, _n, to) => ({ ...p, A: pt(clamp(snap(to.x, SQUARE), CO.x + 40, CO.x + 120), CO.y) }),
        circle: ['O', 'A'],
        overlays: [segOv((p) => [p.O, p.A], 'ink-line', 'main', 'seg:OA'), textOv((p) => ({ at: pt((p.O.x + p.A.x) / 2, p.O.y - 8), t: 'r' }))],
        readout: (p) => {
          const r = lenCm(p.O, p.A);
          return [
            { label: 'raza', value: `${num(r)} cm` },
            { label: 'lungimea', value: `2π · ${num(r)} = ${num(2 * r)}π ≈ ${num(2 * Math.PI * r)} cm`, em: true },
            { label: 'aria', value: `π · ${num(r)}² = ${num(r * r)}π ≈ ${num(Math.PI * r * r)} cm²` },
          ];
        },
        check: () => 'Lungimea crește la fel ca raza. Aria crește mai repede: cu raza la pătrat.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'Raza este de 5 cm, deci aria discului = 2 · π · 5 = 10π cm².',
      why: '2 · π · r dă lungimea cercului, măsurată în cm. Aria folosește raza la pătrat.',
      right: 'A = π · 5² = 25π cm².',
    },
    {
      wrong: 'Diametrul este de 10 cm, deci A = π · 10² = 100π cm².',
      why: 'În formulă intră raza, nu diametrul.',
      right: 'r = 10 : 2 = 5 cm, deci A = 25π cm².',
    },
    {
      wrong: 'Raza este de 5 cm, deci lungimea cercului este 5π cm.',
      why: 'π · r este lungimea doar a unei jumătăți de cerc.',
      right: 'Lungimea cercului este 10π cm, adică π ori diametrul.',
    },
  ],
  exercises,
  quiz,
};
