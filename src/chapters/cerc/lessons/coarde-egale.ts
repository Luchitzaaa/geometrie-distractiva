// Coarde egal depărtate de centru și arcele cuprinse între coarde paralele.
import type { LessonDef, QuestionGen, ExerciseGen, ProofDef } from '../../../core/types';
import { dragFig, segOv, dotOv } from '../../../core/dragfig';
import { PolyScene } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, mid, dist } from '../../../core/geometry';
import { g } from '../../../core/glossary';
import { calc, lenCm, cmText, scaledTriple, reasons } from '../../common';
import { CO, CR, at, degOf, dragOnCircle } from '../kit';

const HALF = [45, 55, 35];

const proof: ProofDef = {
  intro: 'Două coarde la aceeași distanță de centru: comparăm triunghiurile dreptunghice de lângă ele.',
  hypothesis: '{seg:AB} și {seg:CD} sunt coarde ale cercului cu centrul {pt:O}; {seg:OM} ⊥ {seg:AB}, {seg:ON} ⊥ {seg:CD} și {seg:OM} = {seg:ON}.',
  conclusion: '{seg:AB} = {seg:CD}.',
  academic: [
    {
      title: 'Coarde la distanțe egale de centru sunt congruente',
      teorema: 'Într-un cerc, două coarde aflate la distanțe egale de centru sunt congruente.',
      ipoteza: '𝒞({pt:O}, r); [{seg:AB}], [{seg:CD}] coarde; {seg:OM} ⊥ {seg:AB}, {pt:M} ∈ {seg:AB}; {seg:ON} ⊥ {seg:CD}, {pt:N} ∈ {seg:CD}; {seg:OM} = {seg:ON}.',
      concluzie: '{seg:AB} = {seg:CD}.',
      pasi: [
        'Dacă {seg:OM} = {seg:ON} = 0, ambele coarde trec prin O. Sunt diametre, deci {seg:AB} = {seg:CD} = 2r.',
        'Altfel, {seg:OA} = {seg:OC} = r.',
        '{tri:OMA} și {tri:ONC} sunt dreptunghice: unul în {pt:M}, celălalt în {pt:N}. Au {seg:OA} = {seg:OC} (ipotenuze) și {seg:OM} = {seg:ON} (catete).',
        'Rezultă {tri:OMA} ≡ {tri:ONC} (I.C.), deci {seg:AM} = {seg:CN}.',
        '{pt:M} și {pt:N} sunt mijloacele coardelor (teorema din lecția „Coarde și distanța la centru”). Deci {seg:AB} = 2 · {seg:AM} = 2 · {seg:CN} = {seg:CD}. ∎',
      ],
    },
  ],
  otherLabel: 'cu alte coarde',
  build(variant) {
    const w = HALF[variant % HALF.length];
    const O = CO;
    const A = at(200 - w);
    const B = at(200 + w);
    const C = at(340 + w);
    const D = at(340 - w);
    const M = mid(A, B);
    const N = mid(C, D);
    const P = new PolyScene({ O, A, B, C, D }, { circle: { c: 'O', r: CR }, label: 'două coarde la aceeași distanță de centru', center: O });
    P.seg('AB', A, B, 'ink-line').seg('CD', C, D, 'ink-line');
    for (const [n, q] of [['A', A], ['B', B], ['C', C], ['D', D]] as const) P.point(n, q, n, O, 16);
    P.point('O', O, 'O', pt(O.x, O.y + 40), 15);
    P.seg('OM', O, M, 'aux dashed', 'aux').seg('ON', O, N, 'aux dashed', 'aux');
    P.point('M', M, 'M', O, 15).point('N', N, 'N', O, 15);
    P.right('rM', M, O, A).right('rN', N, O, C);
    P.ticks('tOM', O, M, 1).ticks('tON', O, N, 1);
    P.seg('OA', O, A, 'ink-line').seg('OC', O, C, 'ink-line');
    P.ticks('tOA', O, A, 2).ticks('tOC', O, C, 2);
    P.tag({ AB: 'seg:AB', CD: 'seg:CD', OM: 'seg:OM', ON: 'seg:ON', OA: 'seg:OA', OC: 'seg:OC' });
    for (const n of ['O', 'A', 'B', 'C', 'D', 'M', 'N']) P.tag({ [`${n}-dot`]: `pt:${n}`, [`${n}-lbl`]: `pt:${n}` });
    P.fill('f1', [O, M, A], 'fill-piece blue').fill('f2', [O, N, C], 'fill-piece blue');
    P.ticks('tAM', A, M, 3, 'mark em').ticks('tCN', C, N, 3, 'mark em');
    P.label('form', pt(200, 272), 'OM = ON ⇒ AB = CD', 'lbl hand-lbl em');
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Se dă: {seg:OM} ⊥ {seg:AB}, {seg:ON} ⊥ {seg:CD} și {seg:OM} = {seg:ON}. Adică cele două coarde sunt la aceeași distanță de centru.',
          because: 'ipoteza e punctul de plecare: scriem ce se dă',
          focus: ['AB', 'CD', 'OM', 'ON'],
          apply: (s, an) => s.show(['AB', 'CD', 'A-dot', 'A-lbl', 'B-dot', 'B-lbl', 'C-dot', 'C-lbl', 'D-dot', 'D-lbl', 'O-dot', 'O-lbl', 'OM', 'ON', 'M-dot', 'M-lbl', 'N-dot', 'N-lbl', 'rM', 'rN', 'tOM', 'tON'], an),
        },
        {
          text: 'Ducem razele {seg:OA} și {seg:OC}. Sunt egale.',
          because: 'razele aceluiași cerc sunt egale',
          focus: ['OA', 'OC'],
          apply: (s, an) => s.show(['OA', 'OC', 'tOA', 'tOC'], an),
        },
        {
          text: '{tri:OMA} și {tri:ONC} sunt dreptunghice în {pt:M} și {pt:N}. Au ipotenuzele egale ({seg:OA} = {seg:OC}) și catetele {seg:OM} = {seg:ON}. Deci sunt congruente (cazul IC).',
          because: 'două triunghiuri dreptunghice cu ipotenuza egală și o catetă egală sunt congruente (cazul IC)',
          focus: ['OA', 'OC', 'OM', 'ON'],
          apply: (s, an) => s.show(['f1', 'f2'], an),
        },
        {
          text: 'Din congruență, {seg:AM} = {seg:CN}.',
          because: 'în triunghiuri congruente, laturile corespunzătoare sunt egale',
          apply: (s, an) => s.show(['tAM', 'tCN'], an),
        },
        {
          text: '{pt:M} e mijlocul lui {seg:AB}, iar {pt:N} e mijlocul lui {seg:CD}. Deci <b>{seg:AB} = 2 · {seg:AM} = 2 · {seg:CN} = {seg:CD}</b>.',
          because: 'perpendiculara din centru pe o coardă o împarte în două părți egale',
          focus: ['AB', 'CD'],
          apply: (s, an) => s.show(['form'], an),
        },
      ],
    };
  },
};

/** Jumătatea arcului (în grade) pentru o coardă aflată la distanța d de centrul unui cerc de rază r. */
const halfArc = (d: number, r: number) => (Math.acos(Math.min(d / r, 0.99)) * 180) / Math.PI;

/** Două coarde paralele, orizontale. `up` și `down`: jumătatea arcului de sus și a celui de jos, în grade. */
function parallelSketch(up: number, down: number, notes: { AB?: string; CD?: string; AC?: string; BD?: string }, diagonal = false): SVGSVGElement {
  const R = 5;
  const on = (deg: number) => pt(R * Math.cos((deg * Math.PI) / 180), R * Math.sin((deg * Math.PI) / 180));
  const A = on(90 + up);
  const B = on(90 - up);
  const C = on(270 - down);
  const D = on(270 + down);
  const side = (a: typeof A, b: typeof A, k: number) => {
    const m = mid(a, b);
    const len = Math.hypot(m.x, m.y) || 1;
    return pt((m.x / len) * R * k, (m.y / len) * R * k);
  };
  return sketchFig({
    // T și U nu se văd: fac loc în desen pentru măsurile scrise deasupra și dedesubtul cercului
    pts: { O: pt(0, 0), A, B, C, D, T: pt(0, 1.3 * R), U: pt(0, -1.3 * R) },
    hide: ['T', 'U'],
    circle: { c: 'O', r: R },
    segs: [
      { a: 'A', b: 'B', cls: 'ink-line' },
      { a: 'C', b: 'D', cls: 'ink-line' },
      ...(diagonal ? [{ a: 'A', b: 'D', cls: 'aux' }] : []),
    ],
    dots: ['O'],
    notes: [
      ...(notes.AB ? [{ at: pt(0, 1.17 * R), t: notes.AB }] : []),
      ...(notes.CD ? [{ at: pt(0, -1.17 * R), t: notes.CD }] : []),
      ...(notes.AC ? [{ at: side(A, C, 0.7), t: notes.AC, cls: notes.AC === '?' ? 'lbl val em' : 'lbl val' }] : []),
      ...(notes.BD ? [{ at: side(B, D, 0.7), t: notes.BD, cls: notes.BD === '?' ? 'lbl val em' : 'lbl val' }] : []),
    ],
    w: 260,
    h: 270,
  });
}

/** Arcele AB și CD (fără celelalte două puncte), din 10 în 10 grade, cu restul cercului împărțit în două arce egale. */
function arcs(rng: Parameters<QuestionGen['make']>[0]): { x: number; y: number; side: number } {
  for (;;) {
    const x = 10 * rng.int(4, 14);
    const y = 10 * rng.int(4, 14);
    const rest = 360 - x - y;
    // AB și CD diferite, suma pară (jumătatea iese întreagă), iar restul nu iese egal cu AB sau CD
    if (((x + y) / 10) % 2 || x === y || rest === x || rest === y || rest / 2 === x || rest / 2 === y) continue;
    return { x, y, side: rest / 2 };
  }
}

const exercises: ExerciseGen[] = [
  {
    id: 'cp-egale',
    make(rng) {
      const [x, y, r] = scaledTriple(rng, 25);
      const [d, h] = rng.next() < 0.5 ? [x, y] : [y, x];
      return {
        type: 'numeric',
        prompt: `<p>Într-un cerc cu raza de ${r} cm, coardele {seg:AB} și {seg:CD} sunt la câte ${d} cm de centru. Cât are {seg:CD}?</p>`,
        figure: () => parallelSketch(halfArc(d, r), halfArc(d, r), { AB: `d = ${d} cm`, CD: `d = ${d} cm` }),
        answer: 2 * h,
        unit: 'cm',
        mistakes: [
          { value: h, msg: `${h} cm este jumătatea coardei.` },
          { value: 2 * (r - d), msg: 'Se scad pătratele, nu lungimile.' },
        ],
        help: { words: `Coardele egal depărtate de centru au aceeași lungime. AB și CD sunt la câte ${d} cm de centru. Deci sunt egale, iar tu cauți lungimea lui CD.`, life: `Două tăieturi drepte într-un tort rotund. Sunt la aceeași distanță de mijloc. Deci au aceeași lungime.`, steps: [`AB și CD sunt la ${d} cm de centru. Deci au aceeași lungime.`, `Triunghi dreptunghic: ipotenuza ${r} (raza), o catetă ${d}. (CD : 2)² = ${r}² − ${d}² = ${r * r} − ${d * d} = ${h * h}.`, `Jumătatea lui CD e ${h} cm.`, `CD = 2 · ${h} = ${2 * h} cm.`] },
        hints: ['Ce știi despre coardele egal depărtate de centru?', `Află jumătatea coardei: (CD : 2)² = ${r}² − ${d}².`, `Jumătatea este ${h} cm.`],
        explain: `<p>${calc(`(CD : 2)² = ${r * r} − ${d * d} = ${h * h}`)}<br>${calc(`CD = ${2 * h} cm`)}<br>La fel are și {seg:AB}.</p>`,
      };
    },
  },
  {
    id: 'cp-intre',
    make(rng) {
      const [x, y, r] = scaledTriple(rng, 25);
      const [d, h] = rng.next() < 0.5 ? [x, y] : [y, x];
      return {
        type: 'numeric',
        prompt: `<p>Un cerc are raza de ${r} cm. Două coarde paralele, de câte ${2 * h} cm, stau de o parte și de alta a centrului. Ce distanță este între ele?</p>`,
        figure: () => parallelSketch(halfArc(d, r), halfArc(d, r), { AB: `${2 * h} cm`, CD: `${2 * h} cm` }),
        answer: 2 * d,
        unit: 'cm',
        mistakes: [
          { value: d, msg: 'Aceasta este distanța de la centru la o singură coardă.' },
          { value: 2 * (r - h), msg: 'Se scad pătratele, nu lungimile.' },
        ],
        help: { words: `Coardele paralele și egale sunt la aceeași distanță de centru. Una stă de o parte a centrului, cealaltă de partea cealaltă. Căutăm distanța dintre ele.`, life: `Două tăieturi drepte, egale și paralele. Sunt de o parte și de alta a mijlocului tortului. Distanța dintre ele se măsoară pe o dreaptă care trece prin mijloc.`, steps: [`Fiecare coardă are jumătatea ${h} cm.`, `Distanța de la centru la una: d² = ${r}² − ${h}² = ${r * r} − ${h * h} = ${d * d}. Deci d = ${d} cm.`, `Coardele sunt de o parte și de alta a centrului.`, `Distanța dintre ele: ${d} + ${d} = ${2 * d} cm.`] },
        hints: ['Coardele egale sunt la aceeași distanță de centru.', `Distanța la o coardă: d² = ${r}² − ${h}².`, `d = ${d} cm. Coardele sunt de o parte și de alta a centrului, deci adună cele două distanțe.`],
        explain: `<p>${calc(`d² = ${r * r} − ${h * h} = ${d * d}, d = ${d} cm`)}<br>Între coarde: ${calc(`2 · ${d} = ${2 * d} cm`)}</p>`,
      };
    },
  },
  {
    id: 'cp-arc',
    make(rng) {
      const { x, y, side } = arcs(rng);
      return {
        type: 'numeric',
        prompt: `<p>Coardele {seg:AB} și {seg:CD} sunt paralele. Arcul {arc:AB} (fără {pt:C} și {pt:D}) are ${x}°, iar arcul {arc:CD} (fără {pt:A} și {pt:B}) are ${y}°. Cât are arcul {arc:AC}?</p>`,
        figure: () => parallelSketch(x / 2, y / 2, { AB: `${x}°`, CD: `${y}°`, AC: '?' }),
        answer: side,
        unit: '°',
        mistakes: [
          { value: 360 - x - y, msg: 'Atât au arcele AC și BD la un loc. Sunt egale, deci împarte la 2.' },
          { value: (x + y) / 2, msg: 'Întâi scade arcele AB și CD din 360°.' },
        ],
        help: { words: `Coardele paralele AB și CD taie cercul în patru arce. Arcele AB și CD sunt date. Arcele dintre coarde, AC și BD, sunt egale.`, life: `Tai o pizza cu două tăieturi paralele. Marginile rotunjite din stânga și din dreapta, dintre tăieturi, sunt la fel de lungi.`, steps: [`Tot cercul are 360°.`, `Arcele AB și CD au ${x}° și ${y}°.`, `Pentru AC și BD rămân 360° − ${x}° − ${y}° = ${360 - x - y}°.`, `Coardele sunt paralele, deci AC și BD sunt egale: ${360 - x - y}° : 2 = ${side}°.`] },
        hints: ['Tot cercul are 360°.', `Pentru AC și BD rămân 360° − ${x}° − ${y}°.`, 'Cele două arce dintre coarde sunt egale.'],
        explain: `<p>${calc(`AC = BD = (360° − ${x}° − ${y}°) : 2 = ${side}°`)}</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'cp-q-arc',
    make(rng) {
      const u = 2 * rng.int(20, 60);
      return {
        type: 'numeric',
        prompt: `<p>În cerc, {seg:AB} ∥ {seg:CD}, iar arcul {arc:AC} are ${u}°. Cât are arcul {arc:BD}?</p>`,
        figure: () => parallelSketch(50, 40, { AC: `${u}°`, BD: '?' }),
        answer: u,
        unit: '°',
        mistakes: [
          { value: 360 - u, msg: 'Acesta este restul cercului. BD este arcul dintre coarde, egal cu AC.' },
          { value: u / 2, msg: 'Arcele dintre coarde sunt egale, nu unul jumătate din celălalt.' },
        ],
        explain: `<p>Arcele cuprinse între coarde paralele sunt egale: arcul BD = arcul AC = ${u}°.</p>`,
      };
    },
  },
  {
    id: 'cp-q-unghi',
    make(rng) {
      const u = 2 * rng.int(20, 60);
      return {
        type: 'numeric',
        prompt: `<p>În cerc, {seg:AB} ∥ {seg:CD}, iar arcul {arc:BD} are ${u}°. Cât are unghiul {ang:ADC}?</p>`,
        figure: () => parallelSketch(50, 40, { BD: `${u}°` }, true),
        answer: u / 2,
        unit: '°',
        mistakes: [{ value: u, msg: 'Unghiul ADC are vârful pe cerc: este jumătate din arcul AC, egal cu BD.' }],
        explain: `<p>Arcul {arc:AC} = arcul {arc:BD} = ${u}°, iar unghiul înscris este jumătate: ${calc(`${u}° : 2 = ${u / 2}°`)}</p>`,
      };
    },
  },
  {
    id: 'cp-q-lungime',
    make(rng) {
      const near = rng.int(1, 5);
      const far = near + rng.int(1, 4);
      return {
        type: 'choice',
        figure: () => parallelSketch(halfArc(near, far + 1), halfArc(far, far + 1), { AB: `${near} cm`, CD: `${far} cm` }),
        prompt: `<p>În același cerc, coarda {seg:AB} este la ${near} cm de centru, iar coarda {seg:CD} la ${far} cm. Care este mai lungă?</p>`,
        options: reasons('AB', ['CD', 'Cu cât coarda e mai departe de centru, cu atât e mai scurtă.'], ['sunt egale', 'Egale ar fi dacă ar fi la aceeași distanță de centru.']),
        explain: 'Din d² + (c : 2)² = r²: distanța mai mică lasă o coardă mai lungă.',
      };
    },
  },
];

/** A și C se trag pe jumătatea stângă a cercului; B și D le oglindesc, deci coardele rămân paralele. */
const mirror = (q: { x: number; y: number }) => pt(2 * CO.x - q.x, q.y);

export const coardeEgaleLesson: LessonDef = {
  id: 'coarde-egale-paralele',
  title: 'Coarde egale și coarde paralele',
  short: 'OM = ON ⇒ AB = CD',
  kind: 'full',
  scope: 'în același cerc',
  statement: `
    <p>${g('coarde-egal-departate', 'Coarde egal depărtate de centru')}: într-un cerc, două coarde aflate la aceeași distanță de centru <b>sunt egale</b>. Și invers: coardele egale sunt la aceeași distanță de centru.</p>
    <p>${g('arce-intre-paralele', 'Arcele cuprinse între coarde paralele')} <b>sunt egale</b>: dacă {seg:AB} ∥ {seg:CD}, iar punctele sunt pe cerc în ordinea {pt:A}, {pt:B}, {pt:D}, {pt:C}, atunci arcul {arc:AC} = arcul {arc:BD}.</p>`,
  formula: 'OM = ON ⇒ AB = CD',
  margin: {
    statement: 'Amândouă proprietățile se aplică în același cerc (prima merge și în cercuri cu raze egale).',
    explore: 'Coardele rămân paralele oricum ai trage.',
    pitfalls: 'Arcele dintre coarde sunt cele din stânga și din dreapta. Cele de sus și de jos nu sunt între coarde.',
  },
  explore: {
    title: 'Două coarde paralele',
    intro: 'Trage de {pt:A} sau de {pt:C}. Urmărește arcele din lateral și distanțele de la centru.',
    mount(host) {
      const arc = (a: { x: number; y: number }, c: { x: number; y: number }) => Math.abs(degOf(CO, a) - degOf(CO, c));
      const M = (p: Record<string, { x: number; y: number }>) => mid(p.A, p.B);
      const N = (p: Record<string, { x: number; y: number }>) => mid(p.C, p.D);
      const fig = dragFig({
        start: { O: CO, A: at(140), B: mirror(at(140)), C: at(230), D: mirror(at(230)) },
        movable: ['A', 'C'],
        drag: (p, name, to) => {
          // punctul rămâne în stânga, ca perechea lui din dreapta să nu se încalece cu el
          const q = dragOnCircle({ O: p.O, A: p.A, C: p.C }, name, pt(Math.min(to.x, CO.x - 30), to.y))[name];
          if (q.x >= CO.x - 5) return p;
          return { ...p, [name]: q, [name === 'A' ? 'B' : 'D']: mirror(q) };
        },
        circle: ['O', 'A'],
        overlays: [
          segOv((p) => [p.A, p.B], 'ink-line', 'main', 'seg:AB'),
          segOv((p) => [p.C, p.D], 'ink-line', 'main', 'seg:CD'),
          segOv((p) => [p.O, M(p)], 'aux dashed', 'aux', 'seg:OM'),
          segOv((p) => [p.O, N(p)], 'aux dashed', 'aux', 'seg:ON'),
          dotOv(M, 'M', pt(14, -8)),
          dotOv(N, 'N', pt(14, 12)),
        ],
        readout: (p) => [
          { label: 'arcul AC', value: `${arc(p.A, p.C)}°`, em: true },
          { label: 'arcul BD', value: `${arc(p.A, p.C)}°`, em: true },
          { label: 'distanța OM', value: cmText(lenCm(p.O, M(p))) },
          { label: 'coarda AB', value: cmText(lenCm(p.A, p.B)) },
          { label: 'distanța ON', value: cmText(lenCm(p.O, N(p))) },
          { label: 'coarda CD', value: cmText(lenCm(p.C, p.D)) },
        ],
        check: (p) =>
          Math.abs(dist(p.O, M(p)) - dist(p.O, N(p))) < 0.5
            ? '<b>OM = ON</b>, deci și <b>AB = CD</b>.'
            : 'Coarda mai apropiată de centru este mai lungă. Valorile cu ≈ sunt rotunjite.',
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Arcele cuprinse între coarde paralele',
      ipoteza: '{seg:AB} și {seg:CD} coarde, {seg:AB} ∥ {seg:CD}, punctele fiind pe cerc în ordinea {pt:A}, {pt:B}, {pt:D}, {pt:C}.',
      concluzie: 'arcul {arc:AC} = arcul {arc:BD}.',
      pasi: [
        'Ducem coarda {seg:AD}.',
        '{ang:BAD} = {ang:ADC} (unghiuri alterne interne: {seg:AB} ∥ {seg:CD}, secanta {seg:AD}). {pt:B} și {pt:C} sunt de o parte și de alta a lui {seg:AD}.',
        '{ang:BAD} este unghi înscris și cuprinde arcul {arc:BD}, deci este jumătate din el.',
        '{ang:ADC} este unghi înscris și cuprinde arcul {arc:AC}, deci este jumătate din el.',
        'Unghiurile fiind egale, arcul {arc:AC} = arcul {arc:BD}.',
      ],
    },
    {
      title: 'Coardele egale sunt egal depărtate de centru',
      ipoteza: '{seg:AB} = {seg:CD}, {seg:OM} ⊥ {seg:AB}, {seg:ON} ⊥ {seg:CD}.',
      concluzie: '{seg:OM} = {seg:ON}.',
      pasi: [
        '{pt:M} și {pt:N} sunt mijloacele coardelor, deci {seg:AM} = {seg:AB} : 2 = {seg:CD} : 2 = {seg:CN}.',
        '{seg:OA} = {seg:OC} (raze).',
        '{tri:OMA} ≡ {tri:ONC} (cazul ipotenuză-catetă: {seg:OA} = {seg:OC} și {seg:AM} = {seg:CN}).',
        'Deci {seg:OM} = {seg:ON}.',
      ],
    },
  ],
  example: {
    problem: '<p>Coardele {seg:AB} și {seg:CD} sunt paralele. Arcul {arc:AB} (fără {pt:C} și {pt:D}) are 80°, iar arcul {arc:CD} (fără {pt:A} și {pt:B}) are 120°. Află arcul {arc:AC} și unghiul {ang:ADC}.</p>',
    figure: () => parallelSketch(40, 60, { AB: '80°', CD: '120°', AC: '?' }, true),
    steps: [`Pentru cele două arce din lateral rămân: ${calc('360° − 80° − 120° = 160°')}`, `Ele sunt egale: ${calc('arcul AC = arcul BD = 160° : 2 = 80°')}`, `Unghiul {ang:ADC} este înscris și cuprinde arcul {arc:AC}: ${calc('∢ADC = 80° : 2 = 40°')}`],
    answer: 'Răspuns: <span class="mono">arcul AC = 80°, ∢ADC = 40°</span>.',
  },
  pitfalls: [
    {
      wrong: 'AB ∥ CD, deci arcul AB = arcul CD.',
      why: 'Egale sunt arcele cuprinse între coarde, nu arcele tăiate de fiecare coardă.',
      right: 'Arcul AC = arcul BD.',
    },
    {
      wrong: 'Un cerc are raza 5 cm, altul 10 cm. În fiecare, o coardă e la 3 cm de centru. Deci coardele sunt egale.',
      why: 'Proprietatea cere același cerc (sau cercuri cu raze egale).',
      right: 'Prima coardă are 8 cm, a doua 2√91 cm, adică aproximativ 19,08 cm.',
    },
    {
      wrong: 'Coarda mai depărtată de centru este mai lungă.',
      why: 'În d² + (c : 2)² = r², când d crește, c scade.',
      right: 'Mai lungă este coarda mai apropiată de centru.',
    },
  ],
  exercises,
  quiz,
  links: {
    needs: [
      { chapter: 'cerc', lesson: 'coardele', why: ': perpendiculara din centru taie coarda în două.' },
      { chapter: 'cerc', lesson: 'unghiul-inscris', why: ': intră în demonstrația cu arcele.' },
    ],
    next: [{ chapter: 'cerc', lesson: 'tangenta-la-cerc', why: ': ce se întâmplă când dreapta doar atinge cercul.' }],
  },
};
