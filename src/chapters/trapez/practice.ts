// Antrenamentul în plus pentru capitolul Trapezul: găsește greșeala, probleme în pași,
// probleme fără desen dat, probleme ca la Evaluarea Națională și demonstrațiile scrise ca în caiet.
// Toate numerele sunt calculate de cod.
import type { QuestionGen, ExamGen, SchoolProof, LessonDef, ChoiceOption } from '../../core/types';
import type { Rng } from '../../core/rng';
import { n, calc, bases, isoWithLeg, rightWithSlant } from './kit';
import { sketch } from './sketch';
import { aria, linieMijlocie, segmentDiagonale, perimetru } from './formulas';

/** Motivele pentru „găsește greșeala”: primul e cel bun, restul au explicația lor. */
const reasons = (good: string, ...bad: [string, string][]): ChoiceOption[] => [
  { text: good, correct: true },
  ...bad.map(([text, why]) => ({ text, why })),
];

// ——— Găsește greșeala ———

const feAria: QuestionGen = {
  id: 'fe-aria',
  make(rng) {
    const { B, b } = bases(rng, { maxB: 16 });
    const h = rng.int(2, 9);
    return {
      type: 'find-error',
      prompt: `<p>Andrei a calculat aria unui trapez cu bazele de ${n(B)} cm și ${n(b)} cm și înălțimea de ${n(h)} cm.</p>`,
      steps: [
        `Adun bazele: ${calc(`${n(B)} + ${n(b)} = ${n(B + b)}`)}`,
        `Înmulțesc cu înălțimea: ${calc(`${n(B + b)} · ${n(h)} = ${n((B + b) * h)}`)}`,
        `Deci aria trapezului este ${calc(`${n((B + b) * h)} cm²`)}`,
      ],
      wrongIndex: 2,
      reasons: reasons(
        'A uitat să împartă la 2.',
        ['A adunat greșit bazele.', `Nu, ${n(B)} + ${n(b)} = ${n(B + b)} e corect.`],
        ['Trebuia înmulțit cu o latură oblică.', 'În formula ariei intră înălțimea, nu laturile oblice.'],
        ['Bazele trebuiau scăzute.', 'Diferența bazelor apare la segmentul dintre diagonale, nu la arie.'],
      ),
      explain: `Aria = (B + b) · h : 2, deci ${calc(`${n((B + b) * h)} : 2 = ${n(aria(B, b, h))} cm²`)}`,
    };
  },
};

const feLm: QuestionGen = {
  id: 'fe-lm',
  make(rng) {
    const { B, b } = bases(rng, { even: true });
    const Lm = linieMijlocie(B, b);
    return {
      type: 'find-error',
      prompt: `<p>Ioana știe că linia mijlocie are ${n(Lm)} cm și baza mare ${n(B)} cm. Caută baza mică.</p>`,
      steps: [
        `Scriu formula: ${calc('Lm = (B + b) : 2')}`,
        `Pun numerele: ${calc(`${n(Lm)} = (${n(B)} + b) : 2`)}`,
        `Deci ${calc(`${n(B)} + b = ${n(Lm)}`)}`,
        `Și ${calc(`b = ${n(Lm)} − ${n(B)}`)}`,
      ],
      wrongIndex: 2,
      reasons: reasons(
        `Dacă jumătatea sumei e ${n(Lm)}, suma întreagă e dublul: ${n(2 * Lm)}.`,
        ['Formula de la început a liniei mijlocii este scrisă greșit.', 'Formula Lm = (B + b) : 2 e bună.'],
        ['Trebuia scăzut, nu adunat, în formulă.', 'La linia mijlocie bazele se adună.'],
        ['Greșeala e la ultimul pas, scăderea.', `Scăderea e bună: din sumă scazi baza mare. Greșeala e la pasul 3, unde suma trebuia să fie dublul, 2 · Lm.`],
      ),
      explain: `${calc(`B + b = 2 · ${n(Lm)} = ${n(2 * Lm)}`)}${calc(`b = ${n(2 * Lm)} − ${n(B)} = ${n(b)} cm`)}`,
    };
  },
};

const feLs: QuestionGen = {
  id: 'fe-ls',
  make(rng) {
    const { B, b } = bases(rng);
    return {
      type: 'find-error',
      prompt: `<p>Trapezul are bazele de ${n(B)} cm și ${n(b)} cm. Mihai caută segmentul PQ dintre mijloacele diagonalelor.</p>`,
      steps: [
        'P și Q stau pe linia mijlocie a trapezului.',
        `${calc(`PQ = (${n(B)} + ${n(b)}) : 2 = ${n(linieMijlocie(B, b))}`)}`,
        `Deci PQ are ${n(linieMijlocie(B, b))} cm.`,
      ],
      wrongIndex: 1,
      reasons: reasons(
        'A folosit formula liniei mijlocii. Pentru PQ bazele se scad: (B − b) : 2.',
        ['P și Q nu stau pe linia mijlocie.', 'Ba da, stau pe ea: asta e corect.'],
        ['Trebuiau adunate bazele și apoi înmulțită suma lor cu înălțimea trapezului.', 'Înălțimea nu intră în calculul lui PQ.'],
      ),
      explain: `${calc(`PQ = (${n(B)} − ${n(b)}) : 2 = ${n(segmentDiagonale(B, b))} cm`)}`,
    };
  },
};

const feUnghi: QuestionGen = {
  id: 'fe-unghi',
  make(rng) {
    const A = rng.int(40, 80);
    return {
      type: 'find-error',
      prompt: `<p>În trapezul ABCD cu AB ∥ CD, ∢A = ${A}°. Elena caută ∢D.</p>`,
      steps: ['∢A și ∢D sunt la capetele laturii neparalele AD.', `Deci ${calc(`∢D = ∢A = ${A}°`)}`],
      wrongIndex: 1,
      reasons: reasons(
        'Unghiurile alăturate unei laturi neparalele sunt suplementare, nu egale.',
        ['∢A și ∢D nu sunt pe aceeași latură.', 'Ba da: amândouă sunt la capetele lui AD.'],
        ['Suma celor două unghiuri alăturate aceleiași laturi ar trebui să fie 90°.', 'Suma e 180°, nu 90°.'],
      ),
      explain: `${calc(`∢D = 180° − ${A}° = ${180 - A}°`)}`,
    };
  },
};

const feIsoOarecare: QuestionGen = {
  id: 'fe-iso-oarecare',
  make(rng) {
    const A = rng.int(45, 80);
    return {
      type: 'find-error',
      prompt: `<p>Trapezul ABCD are AB ∥ CD și ∢A = ${A}°. Nu se spune nimic despre laturile neparalele. Vlad a scris:</p>`,
      steps: ['AB și CD sunt bazele trapezului.', `Unghiurile de lângă aceeași bază sunt egale, deci ${calc(`∢B = ∢A = ${A}°`)}`],
      wrongIndex: 1,
      reasons: reasons(
        'Proprietatea merge doar la trapezul isoscel, iar aici nu știm că e isoscel.',
        ['AB și CD nu sunt bazele trapezului, deci unghiurile nu se pot lega între ele.', 'Sunt baze: sunt laturile paralele.'],
        ['Trebuia ∢B = 180° − ∢A.', 'Și asta e greșit: 180° − ∢A e ∢D, perechea lui ∢A de pe latura AD.'],
      ),
      explain: 'Din datele problemei, ∢B nu se poate afla. Se poate afla doar ∢D = 180° − ∢A.',
    };
  },
};

const feProj: QuestionGen = {
  id: 'fe-proj',
  make(rng) {
    const t = isoWithLeg(rng);
    return {
      type: 'find-error',
      prompt: `<p>Trapezul isoscel ABCD are AB = ${n(t.B)} cm, CD = ${n(t.b)} cm și AD = ${n(t.l)} cm. Radu caută înălțimea.</p>`,
      steps: [
        'Duc înălțimea DE ⊥ AB, cu E pe AB.',
        `${calc(`AE = AB − CD = ${n(t.B - t.b)} cm`)}`,
        'În triunghiul dreptunghic ADE aplic Pitagora: DE² = AD² − AE².',
      ],
      wrongIndex: 1,
      reasons: reasons(
        `AE e doar jumătate din diferența bazelor: (AB − CD) : 2 = ${n(t.p)} cm.`,
        ['Înălțimea trebuia dusă din C, din D iese alt rezultat decât cel corect.', 'Se poate duce din D sau din C: iese la fel.'],
        ['Pitagora nu merge în triunghiul ADE.', 'Merge: triunghiul ADE e dreptunghic în E.'],
      ),
      explain: `${calc(`AE = ${n(t.p)}`)}${calc(`DE² = ${n(t.l * t.l)} − ${n(t.p * t.p)} = ${n(t.h * t.h)}, DE = ${n(t.h)} cm`)}`,
    };
  },
};

const feDrept: QuestionGen = {
  id: 'fe-drept',
  make(rng) {
    const t = rightWithSlant(rng);
    return {
      type: 'find-error',
      prompt: `<p>Trapezul dreptunghic ABCD (∢A = ∢D = 90°) are AB = ${n(t.B)} cm, CD = ${n(t.b)} cm și AD = ${n(t.h)} cm. Ana caută BC.</p>`,
      steps: [
        `Duc CF ⊥ AB. Atunci ${calc(`CF = AD = ${n(t.h)} cm`)}`,
        `${calc(`FB = (AB − CD) : 2 = ${n((t.B - t.b) / 2)} cm`)}`,
        'În triunghiul CFB: BC² = CF² + FB².',
      ],
      wrongIndex: 1,
      reasons: reasons(
        `La trapezul dreptunghic toată diferența e în colțul de lângă B: FB = AB − CD = ${n(t.B - t.b)} cm.`,
        ['CF nu e egal cu AD.', 'Este: AFCD e dreptunghi.'],
        ['În triunghiul CFB nu se poate aplica Pitagora, pentru că nu știm dacă are un unghi drept.', 'Se poate: triunghiul e dreptunghic în F.'],
      ),
      explain: `${calc(`FB = ${n(t.B - t.b)}`)}${calc(`BC² = ${n(t.h * t.h)} + ${n((t.B - t.b) ** 2)} = ${n(t.c * t.c)}, BC = ${n(t.c)} cm`)}`,
    };
  },
};

// ——— Probleme în mai mulți pași ———

const multiIso: QuestionGen = {
  id: 'multi-iso',
  make(rng) {
    const t = isoWithLeg(rng);
    const A = aria(t.B, t.b, t.h);
    return {
      type: 'multi',
      prompt: `<p>Trapezul isoscel ABCD are AB = ${n(t.B)} cm, CD = ${n(t.b)} cm și laturile neparalele de ${n(t.l)} cm. DE ⊥ AB, cu E pe AB.</p>`,
      figure: () => sketch({ kind: 'isoscel', B: t.B, b: t.b, h: t.h, height: 'D', equalLegs: true, labels: { AB: `${n(t.B)} cm`, CD: `${n(t.b)} cm`, AD: `${n(t.l)}` } }),
      parts: [
        {
          label: 'a)',
          prompt: 'Cât are AE?',
          answer: t.p,
          unit: 'cm',
          mistakes: [{ value: t.B - t.b, msg: 'Asta e toată diferența bazelor. AE e jumătate din ea.' }],
          explain: `${calc(`AE = (${n(t.B)} − ${n(t.b)}) : 2 = ${n(t.p)} cm`)}`,
        },
        {
          label: 'b)',
          prompt: 'Cât are înălțimea DE?',
          answer: t.h,
          unit: 'cm',
          mistakes: [{ value: t.l, msg: 'Latura oblică e ipotenuza; înălțimea e o catetă, mai scurtă.' }],
          explain: `${calc(`DE² = ${n(t.l * t.l)} − ${n(t.p * t.p)} = ${n(t.h * t.h)}, DE = ${n(t.h)} cm`)}`,
        },
        {
          label: 'c)',
          prompt: 'Cât e aria trapezului?',
          answer: A,
          unit: 'cm²',
          mistakes: [
            { value: (t.B + t.b) * t.h, msg: 'Ai uitat împărțirea la 2.' },
            { value: aria(t.B, t.b, t.l), msg: 'Ai folosit latura oblică în loc de înălțime.' },
          ],
          explain: `${calc(`(${n(t.B)} + ${n(t.b)}) · ${n(t.h)} : 2 = ${n(A)} cm²`)}`,
        },
      ],
    };
  },
};

const multiDescompunere: QuestionGen = {
  id: 'multi-descompunere',
  make(rng) {
    const { B, b } = bases(rng, { maxB: 16 });
    const h = rng.int(2, 9);
    const r = b * h;
    const tr = ((B - b) * h) / 2;
    return {
      type: 'multi',
      prompt: `<p>Trapezul dreptunghic ABCD (∢A = ∢D = 90°) are AB = ${n(B)} cm, CD = ${n(b)} cm și AD = ${n(h)} cm. Ducem CF ⊥ AB și trapezul se împarte în dreptunghiul AFCD și triunghiul CFB.</p>`,
      figure: () => sketch({ kind: 'dreptunghic', B, b, h, height: 'C', labels: { AB: `${n(B)} cm`, CD: `${n(b)} cm`, AD: `${n(h)}` } }),
      parts: [
        {
          label: 'a)',
          prompt: 'Cât e aria dreptunghiului AFCD?',
          answer: r,
          unit: 'cm²',
          mistakes: [{ value: B * h, msg: 'Dreptunghiul are lățimea CD, nu AB.' }],
          explain: `${calc(`${n(b)} · ${n(h)} = ${n(r)} cm²`)}`,
        },
        {
          label: 'b)',
          prompt: 'Cât e aria triunghiului CFB?',
          answer: tr,
          unit: 'cm²',
          mistakes: [{ value: (B - b) * h, msg: 'Aria triunghiului e jumătate din produsul catetelor.' }],
          explain: `${calc(`FB = ${n(B)} − ${n(b)} = ${n(B - b)}`)}${calc(`${n(B - b)} · ${n(h)} : 2 = ${n(tr)} cm²`)}`,
        },
        {
          label: 'c)',
          prompt: 'Cât e aria trapezului?',
          answer: r + tr,
          unit: 'cm²',
          mistakes: [{ value: r, msg: 'Ai luat doar dreptunghiul. Adună și triunghiul.' }],
          explain: `${calc(`${n(r)} + ${n(tr)} = ${n(r + tr)} cm²`)} La fel ca din formulă: ${calc(`(${n(B)} + ${n(b)}) · ${n(h)} : 2 = ${n(aria(B, b, h))} cm²`)}`,
        },
      ],
    };
  },
};

const multiDreptPit: QuestionGen = {
  id: 'multi-drept-pitagora',
  make(rng) {
    const t = rightWithSlant(rng);
    return {
      type: 'multi',
      prompt: `<p>Trapezul dreptunghic ABCD (∢A = ∢D = 90°) are AB = ${n(t.B)} cm, CD = ${n(t.b)} cm și latura oblică BC = ${n(t.c)} cm.</p>`,
      parts: [
        {
          label: 'a)',
          prompt: 'Ducem CF ⊥ AB. Cât are FB?',
          answer: t.B - t.b,
          unit: 'cm',
          mistakes: [{ value: (t.B - t.b) / 2, msg: 'Împărțirea la 2 e pentru isoscel. Aici FB = AB − CD.' }],
          explain: `${calc(`FB = ${n(t.B)} − ${n(t.b)} = ${n(t.B - t.b)} cm`)}`,
        },
        {
          label: 'b)',
          prompt: 'Cât are înălțimea trapezului?',
          answer: t.h,
          unit: 'cm',
          mistakes: [{ value: t.c, msg: 'BC e oblică. Înălțimea e CF, catetă în triunghiul CFB.' }],
          explain: `${calc(`CF² = ${n(t.c * t.c)} − ${n((t.B - t.b) ** 2)} = ${n(t.h * t.h)}, CF = ${n(t.h)} cm`)}`,
        },
        {
          label: 'c)',
          prompt: 'Cât e perimetrul trapezului?',
          answer: perimetru(t.B, t.c, t.b, t.h),
          unit: 'cm',
          mistakes: [{ value: perimetru(t.B, t.c, t.b), msg: 'Lipsește latura AD, care e chiar înălțimea.' }],
          explain: `${calc(`${n(t.B)} + ${n(t.c)} + ${n(t.b)} + ${n(t.h)} = ${n(perimetru(t.B, t.c, t.b, t.h))} cm`)}`,
        },
      ],
    };
  },
};

// ——— Fără desen dat: elevul desenează în atelier ———
// Numerele sunt alese ca desenul să încapă în atelier pe telefon (cel mult 8 cm).

/** Triplete pitagoreice mici, și cele înjumătățite (1,5 · 2 · 2,5). */
const SMALL: [number, number, number][] = [
  [3, 4, 5],
  [4, 3, 5],
  [1.5, 2, 2.5],
  [2, 1.5, 2.5],
];

const drawIso: QuestionGen = {
  id: 'draw-iso-h',
  make(rng) {
    // proiecția p, înălțimea h, latura l; B = b + 2p, cel mult 8 cm
    for (;;) {
      const [p, h, l] = rng.pick(SMALL);
      const b = rng.int(1, 4);
      const B = b + 2 * p;
      if (B > 8) continue;
      return {
        type: 'numeric',
        drawFirst: true,
        prompt: `<p>Un trapez isoscel are bazele de ${n(B)} cm și ${n(b)} cm, iar laturile neparalele de ${n(l)} cm. Desenează-l, apoi află înălțimea lui.</p>`,
        answer: h,
        unit: 'cm',
        mistakes: [{ value: l, msg: 'Latura oblică nu e înălțimea. Coboară o perpendiculară din D pe baza mare.' }],
        explain: `${calc(`proiecția = (${n(B)} − ${n(b)}) : 2 = ${n(p)}`)}${calc(`h² = ${n(l * l)} − ${n(p * p)} = ${n(h * h)}, h = ${n(h)} cm`)}`,
      };
    }
  },
};

const drawDrept: QuestionGen = {
  id: 'draw-drept-bc',
  make(rng) {
    for (;;) {
      const [d, h, c] = rng.pick(SMALL);
      const b = rng.int(2, 5);
      const B = b + d;
      if (B > 8) continue;
      return {
        type: 'numeric',
        drawFirst: true,
        prompt: `<p>Un trapez dreptunghic ABCD (∢A = ∢D = 90°) are AB = ${n(B)} cm, CD = ${n(b)} cm și AD = ${n(h)} cm. Desenează-l, apoi află latura BC.</p>`,
        answer: c,
        unit: 'cm',
        mistakes: [{ value: Math.hypot(h, d / 2), msg: 'Ai împărțit diferența bazelor la 2. La trapezul dreptunghic ea stă toată lângă B.' }],
        explain: `${calc(`FB = ${n(B)} − ${n(b)} = ${n(d)}`)}${calc(`BC² = ${n(h * h)} + ${n(d * d)} = ${n(c * c)}, BC = ${n(c)} cm`)}`,
      };
    }
  },
};

// ——— Ca la Evaluarea Națională (Subiectul al III-lea: a) 2 p, b) 3 p) ———

const enIso: ExamGen = {
  id: 'en-iso',
  make(rng: Rng) {
    const t = isoWithLeg(rng);
    const A = aria(t.B, t.b, t.h);
    return {
      prompt: `<p>Trapezul isoscel ABCD are AB ∥ CD, AB = ${n(t.B)} cm, CD = ${n(t.b)} cm și AD = ${n(t.l)} cm.</p>`,
      figure: () => sketch({ kind: 'isoscel', B: t.B, b: t.b, h: t.h, equalLegs: true, labels: { AB: `${n(t.B)} cm`, CD: `${n(t.b)} cm`, AD: `${n(t.l)}` } }),
      parts: [
        {
          label: 'a)',
          task: `Arată că înălțimea trapezului are ${n(t.h)} cm.`,
          barem: [
            { text: `DE ⊥ AB, E ∈ AB, și AE = (AB − CD) : 2 = ${n(t.p)} cm`, points: 1 },
            { text: `În triunghiul ADE, dreptunghic în E: DE² = AD² − AE², deci DE = ${n(t.h)} cm`, points: 1 },
          ],
        },
        {
          label: 'b)',
          task: 'Calculează aria trapezului ABCD.',
          barem: [
            { text: 'Aria = (AB + CD) · DE : 2', points: 1 },
            { text: `= (${n(t.B)} + ${n(t.b)}) · ${n(t.h)} : 2`, points: 1 },
            { text: `= ${n(A)} cm²`, points: 1 },
          ],
        },
      ],
      check: { B: t.B, b: t.b, l: t.l, h: t.h, aria: A },
    };
  },
};

const enDrept: ExamGen = {
  id: 'en-drept',
  make(rng: Rng) {
    const t = rightWithSlant(rng);
    const P = perimetru(t.B, t.c, t.b, t.h);
    const Lm = linieMijlocie(t.B, t.b);
    return {
      prompt: `<p>Trapezul dreptunghic ABCD are AB ∥ CD, ∢A = 90°, AB = ${n(t.B)} cm, CD = ${n(t.b)} cm și BC = ${n(t.c)} cm.</p>`,
      figure: () => sketch({ kind: 'dreptunghic', B: t.B, b: t.b, h: t.h, labels: { AB: `${n(t.B)} cm`, CD: `${n(t.b)} cm`, BC: `${n(t.c)}` } }),
      parts: [
        {
          label: 'a)',
          task: `Arată că AD = ${n(t.h)} cm.`,
          barem: [
            { text: `CF ⊥ AB, F ∈ AB; AFCD e dreptunghi, deci AF = CD și FB = AB − CD = ${n(t.B - t.b)} cm`, points: 1 },
            { text: `În triunghiul CFB, dreptunghic în F: CF² = BC² − FB², deci CF = ${n(t.h)} cm, iar AD = CF = ${n(t.h)} cm`, points: 1 },
          ],
        },
        {
          label: 'b)',
          task: 'Calculează perimetrul trapezului și lungimea liniei mijlocii.',
          barem: [
            { text: `P = AB + BC + CD + DA = ${n(P)} cm`, points: 1 },
            { text: 'Linia mijlocie = (AB + CD) : 2', points: 1 },
            { text: `= ${n(Lm)} cm`, points: 1 },
          ],
        },
      ],
      check: { B: t.B, b: t.b, c: t.c, h: t.h, P, Lm },
    };
  },
};

const enLmLs: ExamGen = {
  id: 'en-lm-ls',
  make(rng: Rng) {
    const { B, b } = bases(rng, { even: true, minB: 8 });
    const Lm = linieMijlocie(B, b);
    const Ls = segmentDiagonale(B, b);
    return {
      prompt: `<p>În trapezul ABCD (AB ∥ CD), AB = ${n(B)} cm și CD = ${n(b)} cm. M și N sunt mijloacele laturilor AD și BC, iar dreapta MN intersectează diagonala AC în Q și diagonala BD în P.</p>`,
      figure: () => sketch({ kind: 'oarecare', B, b, h: Math.max(3, B / 3), midline: true, Ls: true, labels: { AB: `${n(B)} cm`, CD: `${n(b)} cm` } }),
      parts: [
        {
          label: 'a)',
          task: `Arată că MN = ${n(Lm)} cm.`,
          barem: [
            { text: 'MN e linie mijlocie în trapez, deci MN = (AB + CD) : 2', points: 1 },
            { text: `MN = (${n(B)} + ${n(b)}) : 2 = ${n(Lm)} cm`, points: 1 },
          ],
        },
        {
          label: 'b)',
          task: `Arată că PQ = ${n(Ls)} cm.`,
          barem: [
            { text: `MP e linie mijlocie în triunghiul ABD, deci MP = AB : 2 = ${n(B / 2)} cm`, points: 1 },
            { text: `MQ e linie mijlocie în triunghiul ACD, deci MQ = CD : 2 = ${n(b / 2)} cm`, points: 1 },
            { text: `PQ = MP − MQ = ${n(Ls)} cm`, points: 1 },
          ],
        },
      ],
      check: { B, b, Lm, Ls },
    };
  },
};

// ——— Demonstrațiile scrise ca în caiet ———

const SP: Record<string, SchoolProof[]> = {
  'linia-mijlocie': [
    {
      title: 'Linia mijlocie în trapez',
      ipoteza: 'ABCD trapez, AB ∥ CD; M mijlocul lui AD, N mijlocul lui BC',
      concluzie: 'MN ∥ AB ∥ CD și MN = (AB + CD) : 2',
      pasi: [
        'Fie {E} = DN ∩ AB (dreptele se taie, pentru că DN nu e paralelă cu AB).',
        'În triunghiurile DCN și EBN: CN ≡ NB (N e mijloc), ∢DNC ≡ ∢ENB (opuse la vârf), ∢DCN ≡ ∢EBN (alterne interne, CD ∥ BE, secanta BC). Din cazul ULU, ΔDCN ≡ ΔEBN.',
        'Rezultă DN ≡ NE și CD ≡ BE.',
        'În triunghiul ADE, M e mijlocul lui AD, iar N e mijlocul lui DE, deci MN e linie mijlocie: MN ∥ AE și MN = AE : 2.',
        'Cum AE = AB + BE = AB + CD, rezultă MN = (AB + CD) : 2 și MN ∥ AB ∥ CD.',
      ],
    },
  ],
  'segmentul-dintre-diagonale': [
    {
      title: 'Segmentul dintre mijloacele diagonalelor',
      ipoteza: 'ABCD trapez, AB ∥ CD, AB > CD; P mijlocul lui BD, Q mijlocul lui AC',
      concluzie: 'PQ = (AB − CD) : 2',
      pasi: [
        'Fie M mijlocul lui AD. În triunghiul ABD, MP e linie mijlocie, deci MP ∥ AB și MP = AB : 2.',
        'În triunghiul ACD, MQ e linie mijlocie, deci MQ ∥ CD și MQ = CD : 2.',
        'Cum CD ∥ AB, dreptele MP și MQ sunt paralele cu AB și trec prin M. Prin M trece o singură paralelă la AB (axioma paralelelor), deci M, Q, P sunt coliniare.',
        'P și Q sunt de aceeași parte a lui M, iar MQ = CD : 2 < AB : 2 = MP, deci Q e între M și P.',
        'PQ = MP − MQ = AB : 2 − CD : 2 = (AB − CD) : 2.',
      ],
    },
  ],
  'aria-si-perimetrul': [
    {
      title: 'Aria trapezului',
      ipoteza: 'ABCD trapez, AB ∥ CD, h distanța dintre baze',
      concluzie: 'aria ABCD = (AB + CD) · h : 2',
      pasi: [
        'Diagonala AC împarte trapezul în triunghiurile ABC și ACD.',
        'În triunghiul ABC, înălțimea dusă din C pe AB este distanța dintre baze, deci are lungimea h: aria ABC = AB · h : 2.',
        'În triunghiul ACD, înălțimea dusă din A pe dreapta CD are tot lungimea h: aria ACD = CD · h : 2.',
        'aria ABCD = aria ABC + aria ACD = AB · h : 2 + CD · h : 2 = (AB + CD) · h : 2.',
      ],
    },
  ],
  'unghiurile-alaturate': [
    {
      title: 'Unghiurile alăturate unei laturi neparalele',
      ipoteza: 'ABCD trapez, AB ∥ CD',
      concluzie: '∢A + ∢D = 180° și ∢B + ∢C = 180°',
      pasi: [
        'Dreptele paralele AB și CD sunt tăiate de secanta AD.',
        '∢DAB și ∢ADC sunt unghiuri interne de aceeași parte a secantei, deci sunt suplementare: ∢A + ∢D = 180°.',
        'La fel, cu secanta BC: ∢B + ∢C = 180°.',
      ],
    },
  ],
  'isoscel-unghiurile': [
    {
      title: 'Unghiurile de la baze ale trapezului isoscel',
      ipoteza: 'ABCD trapez, AB ∥ CD, AB > CD, AD ≡ BC',
      concluzie: '∢A ≡ ∢B și ∢C ≡ ∢D',
      pasi: [
        'Ducem DE ⊥ AB și CF ⊥ AB, cu E, F pe AB. DE ≡ CF, fiind distanța dintre baze.',
        'Triunghiurile ADE și BCF sunt dreptunghice, cu AD ≡ BC (ipoteză) și DE ≡ CF. Din cazul IC, ΔADE ≡ ΔBCF, deci ∢DAE ≡ ∢CBF, adică ∢A ≡ ∢B.',
        '∢D = 180° − ∢A și ∢C = 180° − ∢B (unghiuri alăturate unei laturi neparalele), deci ∢C ≡ ∢D.',
      ],
    },
    {
      title: 'Reciproca: un trapez cu unghiurile de la baza mare egale e isoscel',
      tag: 'reciprocă',
      ipoteza: 'ABCD trapez, AB ∥ CD, AB > CD, ∢A ≡ ∢B',
      concluzie: 'AD ≡ BC',
      pasi: [
        'Cum AB e baza mare și ∢A ≡ ∢B, unghiurile A și B sunt ascuțite, deci perpendicularele din D și C cad pe segmentul AB: DE ⊥ AB, CF ⊥ AB.',
        'DE ≡ CF, fiind distanța dintre baze.',
        'Triunghiurile ADE și BCF sunt dreptunghice, cu DE ≡ CF și ∢DAE ≡ ∢CBF. Din cazul CU, ΔADE ≡ ΔBCF, deci AD ≡ BC.',
      ],
    },
  ],
  'isoscel-diagonalele': [
    {
      title: 'Diagonalele trapezului isoscel',
      ipoteza: 'ABCD trapez isoscel, AB ∥ CD, AD ≡ BC',
      concluzie: 'AC ≡ BD',
      pasi: [
        'Comparăm triunghiurile ABD și BAC: latura AB e comună, AD ≡ BC (ipoteză), ∢DAB ≡ ∢CBA (unghiurile de la baza trapezului isoscel).',
        'Din cazul LUL, ΔABD ≡ ΔBAC, deci BD ≡ AC.',
      ],
    },
    {
      title: 'Reciproca: un trapez cu diagonalele egale e isoscel',
      tag: 'reciprocă',
      ipoteza: 'ABCD trapez, AB ∥ CD, AB > CD, AC ≡ BD',
      concluzie: 'AD ≡ BC',
      pasi: [
        'Ducem DE ⊥ AB și CF ⊥ AB, cu E, F pe dreapta AB. DE ≡ CF, fiind distanța dintre baze.',
        'Triunghiurile DEB și CFA sunt dreptunghice, cu DB ≡ CA (ipoteză) și DE ≡ CF. Din cazul IC, ΔDEB ≡ ΔCFA, deci ∢DBA ≡ ∢CAB.',
        'Triunghiurile ABD și BAC au AB comună, BD ≡ AC și ∢ABD ≡ ∢BAC. Din cazul LUL, ΔABD ≡ ΔBAC, deci AD ≡ BC.',
      ],
    },
  ],
  'isoscel-proiectia': [
    {
      title: 'Proiecția laturii neparalele pe baza mare',
      ipoteza: 'ABCD trapez isoscel, AB ∥ CD, AB > CD; DE ⊥ AB, CF ⊥ AB, cu E, F pe AB',
      concluzie: 'AE = BF = (AB − CD) : 2',
      pasi: [
        'DCFE are DE ∥ CF (ambele perpendiculare pe AB) și DC ∥ EF, plus un unghi drept, deci e dreptunghi: EF = DC.',
        'ΔADE ≡ ΔBCF (cazul IC: AD ≡ BC, DE ≡ CF), deci AE = BF.',
        'AB = AE + EF + FB = 2 · AE + CD, de unde AE = (AB − CD) : 2.',
      ],
    },
  ],
  'trapezul-dreptunghic': [
    {
      title: 'Trapezul dreptunghic',
      ipoteza: 'ABCD trapez, AB ∥ CD, ∢A = 90°',
      concluzie: '∢D = 90° și AD = h',
      pasi: [
        '∢A + ∢D = 180° (unghiuri alăturate laturii neparalele AD), deci ∢D = 90°.',
        'AD ⊥ AB și AD ⊥ CD, deci AD e chiar distanța dintre dreptele paralele AB și CD: AD = h.',
      ],
    },
  ],
};

const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  'linia-mijlocie': { findError: [feLm] },
  'segmentul-dintre-diagonale': { findError: [feLs], exam: [enLmLs] },
  'aria-si-perimetrul': { findError: [feAria] },
  'unghiurile-alaturate': { findError: [feUnghi] },
  'isoscel-unghiurile': { findError: [feIsoOarecare] },
  'isoscel-proiectia': { findError: [feProj], multi: [multiIso], draw: [drawIso], exam: [enIso] },
  'trapezul-dreptunghic': { findError: [feDrept], multi: [multiDescompunere, multiDreptPit], draw: [drawDrept], exam: [enDrept] },
};

/** Adaugă antrenamentul și demonstrațiile de caiet la lecțiile capitolului. */
export function withPractice(lessons: LessonDef[]): LessonDef[] {
  return lessons.map((l) => ({ ...l, practice: PRACTICE[l.id] ?? l.practice, schoolProofs: SP[l.id] ?? l.schoolProofs }));
}

/** Pentru teste: toate generatoarele noi. */
export const ALL_PRACTICE = PRACTICE;
