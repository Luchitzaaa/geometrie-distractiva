import type { LessonDef, ProofDef, ExerciseGen, QuestionGen, Mistake } from '../../../core/types';
import { dragFig } from '../../../core/dragfig';
import { PolyScene } from '../../../core/polyscene';
import { sketchFig } from '../../../core/sketchfig';
import { pt, angleDeg, dist, type Pt } from '../../../core/geometry';
import { dragTriangle, lenCm, cmText, calc } from '../../common';
import { TRI, triAngleOvs } from '../kit';
import { figATreia, figEchilateral, figMediana, figPerimetruIso } from '../figs';

/** Felul triunghiului, după laturi și după unghiuri. */
export function classify(sides: number[], angles: number[]): { bySides: string; byAngles: string } {
  const eq = (x: number, y: number) => Math.abs(x - y) < 1e-6;
  const [a, b, c] = sides;
  const bySides = eq(a, b) && eq(b, c) ? 'echilateral' : eq(a, b) || eq(b, c) || eq(a, c) ? 'isoscel' : 'oarecare (scalen)';
  const max = Math.max(...angles);
  const byAngles = Math.abs(max - 90) < 1e-6 ? 'dreptunghic' : max > 90 ? 'obtuzunghic' : 'ascuțitunghic';
  return { bySides, byAngles };
}

// ——— De ce fiecare latură e mai mică decât suma celorlalte două ———

export const INTRO_TRI_STEPS = [
  'Avem un triunghi <i>ABC</i>. Vrem să arătăm că <i>BC</i> este mai mic decât <i>AB</i> + <i>AC</i>.',
  'Din <i>B</i> în <i>C</i> poți merge drept, pe latura <i>BC</i>.',
  'Sau poți ocoli prin <i>A</i>: mergi întâi pe <i>BA</i>, apoi pe <i>AC</i>.',
  'Întindem cele două drumuri unul sub altul. Pe desen, ocolul <i>BA</i> + <i>AC</i> iese mai lung decât <i>BC</i>; mai trebuie să arătăm că așa e mereu.',
  'Segmentul este cel mai scurt drum între două puncte, iar <i>A</i> nu e pe el. Deci <b><i>BC</i> < <i>AB</i> + <i>AC</i></b>, și la fel pentru celelalte laturi.',
];

const proof: ProofDef = {
  intro: 'Comparăm două drumuri dintre aceleași două puncte.',
  hypothesis: 'Δ<i>ABC</i>.',
  conclusion: '<i>BC</i> < <i>AB</i> + <i>AC</i> (și la fel pentru celelalte laturi). Aceasta e o justificare intuitivă, nu o demonstrație riguroasă.',
  otherLabel: 'pe alt triunghi',
  build(variant) {
    const [A, B, C] = TRI[variant % TRI.length];
    // triunghiul e micșorat, ca sub el să încapă cele două drumuri întinse
    const up = (p: Pt) => pt(80 + (p.x - 40) * 0.72, 18 + (p.y - 55) * 0.72);
    const [a, b, c] = [up(A), up(B), up(C)];
    const P = new PolyScene({ A: b, B: a, C: c }, { label: 'drumul drept și ocolul prin al treilea vârf', center: pt(200, 100) });
    P.poly('tri', [a, b, c], 'trap');
    P.label('LA', pt(c.x, c.y - 10), 'A', 'lbl vlbl').label('LB', pt(a.x - 14, a.y + 6), 'B', 'lbl vlbl').label('LC', pt(b.x + 14, b.y + 6), 'C', 'lbl vlbl');
    P.seg('bc', a, b, 'em-line').seg('ba', a, c, 'ink-line').seg('ac', c, b, 'ink-line');
    const k = Math.min(1, 330 / (dist(a, c) + dist(c, b)));
    const x0 = 36;
    const y1 = 205;
    const y2 = 245;
    P.seg('l1', pt(x0, y1), pt(x0 + dist(a, b) * k, y1), 'em-line');
    P.label('t1', pt(x0, y1 - 9), 'BC', 'lbl val small start em');
    P.seg('l2', pt(x0, y2), pt(x0 + dist(a, c) * k, y2), 'ink-line').seg('l3', pt(x0 + dist(a, c) * k, y2), pt(x0 + (dist(a, c) + dist(c, b)) * k, y2), 'ink-line');
    P.seg('sep', pt(x0 + dist(a, c) * k, y2 - 6), pt(x0 + dist(a, c) * k, y2 + 6), 'ink-line');
    P.label('t2', pt(x0, y2 - 9), 'BA + AC', 'lbl val small start');
    const apply: ((s: typeof P.sc, an: boolean) => Promise<void> | void)[] = [
      (s) => s.show(['tri', 'LA', 'LB', 'LC'], false),
      (s, an) => s.show(['bc'], an),
      (s, an) => s.show(['ba', 'ac'], an),
      (s, an) => s.show(['l1', 't1', 'l2', 'l3', 'sep', 't2'], an),
      (s, an) => s.show(['l1'], an),
    ];
    const because = [
      'ipoteza e punctul de plecare: scriem ce se dă și ce vrem să arătăm',
      'segmentul unește direct cele două puncte',
      'A e al treilea vârf: drumul prin A trece prin alt punct',
      'așa se compară vizual lungimile (e o imagine, nu o demonstrație)',
      'se admite că segmentul este cel mai scurt drum între două puncte; A nu e pe segmentul BC, fiindcă A, B, C nu sunt coliniare',
    ];
    const focus: (string[] | undefined)[] = [undefined, ['bc'], ['ba', 'ac'], ['l1', 'l2', 'l3'], undefined];
    return { scene: P.sc, steps: INTRO_TRI_STEPS.map((text, i) => ({ text, because: because[i], focus: focus[i], apply: apply[i] })) };
  },
};

// ——— Problema rezolvată ———

const ex = (() => {
  const [ab, ac, bc] = [5, 5, 8];
  const angA = Math.round((Math.acos((ab * ab + ac * ac - bc * bc) / (2 * ab * ac)) * 180) / Math.PI);
  return {
    problem: `<p>Triunghiul <i>ABC</i> are <i>AB</i> = ${ab} cm, <i>AC</i> = ${ac} cm, <i>BC</i> = ${bc} cm, iar ∢<i>A</i> are aproximativ ${angA}°. Ce fel de triunghi este, după laturi și după unghiuri? Verifică inegalitatea triunghiului și află perimetrul.</p>`,
    figure: () =>
      sketchFig({
        pts: { A: pt(0, 3), B: pt(-4, 0), C: pt(4, 0) },
        shape: ['A', 'B', 'C'],
        ticks: [['A', 'B', 1], ['A', 'C', 1]],
        sides: [{ a: 'A', b: 'B', t: `${ab}` }, { a: 'C', b: 'A', t: `${ac}` }, { a: 'B', b: 'C', t: `${bc} cm`, d: 24 }],
      }),
    steps: [
      `<i>AB</i> = <i>AC</i> = ${ab} cm, iar <i>BC</i> e diferită: triunghiul e <b>isoscel</b>, cu baza <i>BC</i>.`,
      `Cel mai mare unghi e ∢<i>A</i>, de aproximativ ${angA}°, mai mare decât 90°: triunghiul e <b>obtuzunghic</b>.`,
      `Latura cea mai mare e ${bc} cm și ${calc(`${bc} < ${ab} + ${ac} = ${ab + ac}`)}, deci triunghiul există.`,
      `${calc(`P = ${ab} + ${ac} + ${bc} = ${ab + ac + bc} cm`)}`,
    ],
    answer: `Răspuns: isoscel și obtuzunghic, <span class="mono">P = ${ab + ac + bc} cm</span>.`,
  };
})();

// ——— Exerciții și quiz ———

const keep = (answer: number, list: Mistake[]): Mistake[] => list.filter((m, i) => m.value !== answer && m.value > 0 && list.findIndex((x) => x.value === m.value) === i);

const exercises: ExerciseGen[] = [
  {
    id: 'tr-in-perimetru',
    make(rng) {
      const base = rng.int(3, 12);
      const leg = rng.int(Math.floor(base / 2) + 1, base + 6);
      const P = 2 * leg + base;
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi isoscel are baza de ${base} cm și laturile egale de câte ${leg} cm. Cât este perimetrul?</p>`,
        figure: () => figPerimetruIso(base, leg),
        answer: P,
        unit: 'cm',
        mistakes: keep(P, [
          { value: leg + base, msg: 'Laturile egale sunt două. Le aduni pe amândouă.' },
          { value: 2 * base + leg, msg: 'Ai luat baza de două ori. Doar latura egală se repetă.' },
          { value: 3 * leg, msg: 'Doar la triunghiul echilateral toate laturile sunt egale.' },
        ]),
        hints: ['Perimetrul e suma celor trei laturi.', `Laturile sunt ${leg}, ${leg} și ${base}.`, `2 · ${leg} + ${base} = ?`],
        help: { words: `Perimetrul e suma celor trei laturi. Triunghiul isoscel are două laturi egale.`, life: `Pui gard în jurul unui teren cu trei laturi. Lungimea gardului e suma tuturor laturilor.`, steps: [`Laturile sunt ${leg} cm, ${leg} cm și ${base} cm.`, `Le aduni pe toate trei.`, `P = ${leg} + ${leg} + ${base}.`, `P = ${P} cm.`] },
        explain: `<p>${calc(`P = 2 · ${leg} + ${base} = ${P} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tr-in-echilateral',
    make(rng) {
      const side = rng.int(3, 18);
      const P = 3 * side;
      return {
        type: 'numeric',
        prompt: `<p>Un triunghi echilateral are perimetrul de ${P} cm. Cât are o latură?</p>`,
        figure: () => figEchilateral(P),
        answer: side,
        unit: 'cm',
        mistakes: keep(side, [
          { value: P / 2, msg: 'Triunghiul are trei laturi, nu două.' },
          { value: P / 4, msg: 'Patru laturi are pătratul. Triunghiul are trei.' },
          { value: 3 * P, msg: 'Latura e mai mică decât perimetrul, deci împarți, nu înmulțești.' },
        ]),
        hints: ['Cum sunt laturile unui triunghi echilateral?', 'Sunt trei laturi egale care fac împreună perimetrul.', `${P} : 3 = ?`],
        help: { words: `Triunghiul echilateral are trei laturi egale. Perimetrul e suma lor.`, life: `Trei bețe egale formează un triunghi. Știi cât măsoară toate trei la un loc.`, steps: [`Cele trei laturi sunt egale.`, `O latură = perimetrul : 3.`, `${P} : 3 = ${side}.`, `Latura are ${side} cm.`] },
        explain: `<p>${calc(`latura = ${P} : 3 = ${side} cm`)}</p>`,
      };
    },
  },
  {
    id: 'tr-in-a-treia',
    make(rng) {
      const a = rng.int(4, 12);
      const b = rng.int(3, a);
      const max = a + b - 1;
      return {
        type: 'numeric',
        prompt: `<p>Două laturi ale unui triunghi au ${a} cm și ${b} cm. A treia are un număr întreg de centimetri. Cât poate avea cel mult?</p>`,
        figure: () => figATreia(a, b),
        answer: max,
        unit: 'cm',
        mistakes: keep(max, [
          { value: a + b, msg: `Cu ${a + b} cm, cele două laturi s-ar întinde exact peste a treia și n-ar mai fi triunghi.` },
          { value: a - b, msg: 'Aceasta e diferența laturilor: a treia latură trebuie să fie mai mare decât ea. Se cere cea mai mare valoare posibilă, nu cea mai mică.' },
          { value: a, msg: `A treia latură poate trece de ${a} cm. Se oprește abia sub ${a + b} cm, suma celorlalte două.` },
        ]),
        hints: ['A treia latură trebuie să fie mai mică decât suma celorlalte două.', `Suma lor este ${a} + ${b} = ${a + b}.`, 'Care e cel mai mare număr întreg mai mic decât suma?'],
        help: { words: `Într-un triunghi, o latură e mai mică decât suma celorlalte două. Altfel laturile nu se închid.`, life: `Ai două bețe, de ${a} cm și ${b} cm. Al treilea băț închide triunghiul. Dacă ar avea ${a + b} cm, bețele s-ar întinde pe o linie dreaptă.`, steps: [`Suma celor două laturi: ${a} + ${b} = ${a + b}.`, `A treia latură trebuie să fie mai mică decât ${a + b}.`, `Numărul întreg imediat mai mic este ${max}.`, `Cel mult ${max} cm.`] },
        explain: `<p>Latura a treia e mai mică decât ${a} + ${b} = ${a + b}, deci cel mult ${calc(`${max} cm`)}.</p>`,
      };
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'tr-in-q-exista',
    make(rng) {
      const a = rng.int(3, 7);
      const b = rng.int(a, 9);
      const good = `${a} cm, ${b} cm, ${a + b - 1} cm`;
      return {
        type: 'choice',
        prompt: '<p>Cu care dintre seturile de lungimi se poate face un triunghi?</p>',
        options: rng.shuffle([
          { text: good, correct: true },
          { text: `${a} cm, ${b} cm, ${a + b} cm`, why: 'Cele două laturi mici fac exact cât a treia: punctele ajung în linie dreaptă.' },
          { text: `${a} cm, ${b} cm, ${a + b + 2} cm`, why: 'A treia latură e mai lungă decât celelalte două la un loc.' },
        ]),
        idea: ['Ia cea mai lungă latură. Ea trebuie să fie mai mică decât suma celorlalte două.', 'Ia trei bețe și încearcă să faci un triunghi. Dacă unul e prea lung, capetele nu se ating.'],
        explain: `Triunghiul există când cea mai mare latură e mai mică decât suma celorlalte două: ${a + b - 1} < ${a + b}.`,
      };
    },
  },
  {
    id: 'tr-in-q-laturi',
    make(rng) {
      const x = rng.int(5, 12);
      const kind = rng.pick(['isoscel', 'echilateral', 'oarecare'] as const);
      const sides = kind === 'echilateral' ? [x, x, x] : kind === 'isoscel' ? [x, x, x - 2] : [x, x - 1, x - 2];
      const why: Record<string, string> = { isoscel: 'Isoscel înseamnă cel puțin două laturi egale.', echilateral: 'Echilateral înseamnă toate trei egale.', oarecare: 'Oarecare înseamnă toate trei diferite.' };
      return {
        type: 'choice',
        prompt: `<p>Un triunghi are laturile ${sides.join(' cm, ')} cm. Cum este, după laturi (alege cel mai precis nume)?</p>`,
        options: (['isoscel', 'echilateral', 'oarecare'] as const).map((k) => (k === kind ? { text: k, correct: true } : { text: k, why: k === 'isoscel' && kind === 'echilateral' ? 'E și isoscel, dar are toate trei laturile egale: numele mai precis este echilateral.' : why[k] })),
        idea: ['Cel puțin două laturi egale: isoscel (cu trei egale e și echilateral). Toate trei diferite: oarecare.', 'Pune laturile una lângă alta. Câte au aceeași lungime?'],
        explain: why[kind],
      };
    },
  },
  {
    id: 'tr-in-q-unghiuri',
    make(rng) {
      const kind = rng.pick(['ascuțitunghic', 'dreptunghic', 'obtuzunghic'] as const);
      const big = kind === 'dreptunghic' ? 90 : kind === 'obtuzunghic' ? 5 * rng.int(20, 28) : 5 * rng.int(13, 17);
      const rest = 180 - big;
      // la ascuțitunghic ambele unghiuri rămase trebuie să fie sub cel mai mare
      const second = kind === 'ascuțitunghic' ? Math.ceil(rest / 2) : rng.int(15, rest - 15);
      const why: Record<string, string> = { 'ascuțitunghic': 'Ascuțitunghic: toate unghiurile sunt sub 90°.', dreptunghic: 'Dreptunghic: un unghi are exact 90°.', obtuzunghic: 'Obtuzunghic: un unghi trece de 90°.' };
      return {
        type: 'choice',
        prompt: `<p>Unghiurile unui triunghi au ${big}°, ${second}° și ${rest - second}°. Cum este triunghiul?</p>`,
        options: (['ascuțitunghic', 'dreptunghic', 'obtuzunghic'] as const).map((k) => (k === kind ? { text: k, correct: true } : { text: k, why: why[k] })),
        idea: ['Uită-te la cel mai mare unghi. El hotărăște numele triunghiului.', 'Compară cel mai mare unghi cu 90°. Mai mic, egal sau mai mare?'],
        explain: why[kind],
      };
    },
  },
  {
    id: 'tr-in-q-mediana',
    make: (rng) => ({
      type: 'choice',
      prompt: '<p>Segmentul care unește un vârf cu mijlocul laturii opuse se numește:</p>',
      figure: () => figMediana(),
      options: rng.shuffle([
        { text: 'mediană', correct: true },
        { text: 'înălțime', why: 'Înălțimea e perpendiculară pe latura opusă și nu cade neapărat la mijloc.' },
        { text: 'bisectoare', why: 'Bisectoarea împarte unghiul în două părți egale, nu latura.' },
        { text: 'latură', why: 'Latura unește două vârfuri.' },
      ]),
      idea: ['Mediana pornește dintr-un vârf și ajunge la mijlocul laturii opuse.', 'Mijlocul unei laturi o taie în două părți egale. Ce segment din vârf ajunge acolo?'],
      explain: 'Mediana ajunge în mijlocul laturii opuse.',
    }),
  },
];

export const introTri: LessonDef = {
  id: 'ce-este-triunghiul',
  title: 'Triunghiul: elemente și clasificare',
  short: 'laturi, unghiuri, felurile triunghiurilor',
  kind: 'intro',
  statement: `
    <p>Un <b>triunghi</b> <i>ABC</i> are trei <b>vârfuri</b> (<i>A</i>, <i>B</i>, <i>C</i>), trei <b>laturi</b> (<i>AB</i>, <i>BC</i>, <i>CA</i>) și trei <b>unghiuri</b> (∢<i>A</i>, ∢<i>B</i>, ∢<i>C</i>).</p>
    <p><b>După laturi</b>, un triunghi poate fi <b>oarecare</b> (toate trei diferite) sau <b>isoscel</b> (cel puțin două egale). Un caz particular de triunghi isoscel este cel <b>echilateral</b> (toate trei egale).</p>
    <p><b>După unghiuri</b>, poate fi <b>ascuțitunghic</b> (toate unghiurile sub 90°), <b>dreptunghic</b> (un unghi de 90°) sau <b>obtuzunghic</b> (un unghi mai mare de 90°).</p>
    <p>Din fiecare vârf pornesc trei linii importante: <b>înălțimea</b> (perpendiculara pe dreapta laturii opuse), <b>mediana</b> (până la mijlocul laturii opuse) și <b>bisectoarea</b> (împarte unghiul în două unghiuri egale).</p>
    <p>În orice triunghi, <b>fiecare latură e mai mică decât suma celorlalte două</b>. De aceea nu orice trei lungimi pot fi laturile unui triunghi.</p>`,
  margin: {
    statement: 'Un triunghi echilateral e și isoscel. Invers nu e neapărat adevărat.',
    explore: 'Pe pătrățele poți obține ușor un unghi drept. Un triunghi echilateral exact, nu.',
  },
  explore: {
    title: 'Încearcă pe orice triunghi',
    intro: 'Trage de vârfuri și urmărește cum se schimbă felul triunghiului.',
    mount(host) {
      const fig = dragFig({
        start: { A: pt(60, 230), B: pt(340, 230), C: pt(140, 70) },
        movable: ['A', 'B', 'C'],
        drag: dragTriangle,
        shape: ['A', 'B', 'C'],
        overlays: triAngleOvs(['arc', 'arc', 'arc'], [1, 2, 3]),
        readout: (p) => [
          { label: 'AB', value: cmText(lenCm(p.A, p.B)) },
          { label: 'BC', value: cmText(lenCm(p.B, p.C)) },
          { label: 'CA', value: cmText(lenCm(p.C, p.A)) },
        ],
        check: (p) => {
          const s = [lenCm(p.A, p.B), lenCm(p.B, p.C), lenCm(p.C, p.A)];
          const k = classify(s.map((x) => x * x), [angleDeg(p.B, p.A, p.C), angleDeg(p.A, p.B, p.C), angleDeg(p.A, p.C, p.B)]);
          return `Triunghiul e <b>${k.bySides}</b> și <b>${k.byAngles}</b>.`;
        },
      });
      host.appendChild(fig.el);
    },
  },
  proof,
  schoolProofs: [
    {
      title: 'Inegalitatea triunghiului',
      ipoteza: 'Δ<i>ABC</i>.',
      concluzie: '<i>BC</i> < <i>AB</i> + <i>AC</i>.',
      pasi: [
        '<i>BC</i> este segmentul care unește punctele <i>B</i> și <i>C</i>.',
        'Linia frântă <i>BAC</i> unește aceleași puncte și are lungimea <i>BA</i> + <i>AC</i>.',
        '<i>A</i> nu e pe dreapta <i>BC</i>, deci <i>BAC</i> nu este un segment. Segmentul este cel mai scurt drum între două puncte (îl acceptăm ca fapt cunoscut), deci <i>BC</i> < <i>BA</i> + <i>AC</i>.',
        'La fel se arată că <i>AB</i> < <i>BC</i> + <i>AC</i> și <i>AC</i> < <i>AB</i> + <i>BC</i>.',
      ],
    },
  ],
  example: ex,
  pitfalls: [
    {
      wrong: 'Laturi de 2 cm, 3 cm și 6 cm: e un triunghi oarecare.',
      why: 'Cele două laturi mici, puse cap la cap, nu ajung de la un capăt la altul al celei mari: 2 + 3 e mai mic decât 6.',
      right: 'Nu există un asemenea triunghi. Cu 4 cm, 5 cm și 6 cm există, pentru că 4 + 5 e mai mare decât 6.',
    },
    {
      wrong: 'Un triunghi cu un unghi de 100° și două de 40° e ascuțitunghic, că are mai multe unghiuri ascuțite.',
      why: 'Contează cel mai mare unghi. Ascuțitunghic înseamnă că toate trei sunt sub 90°.',
      right: 'E obtuzunghic, pentru că are un unghi de 100°.',
    },
    {
      wrong: 'Înălțimea cade mereu în interiorul triunghiului.',
      why: 'Dacă un unghi de la bază e obtuz, perpendiculara din vârf ajunge pe prelungirea bazei.',
      right: 'Într-un triunghi cu ∢B = 120°, înălțimea din A cade în afara triunghiului, pe prelungirea laturii BC.',
    },
  ],
  exercises,
  quiz,
};
