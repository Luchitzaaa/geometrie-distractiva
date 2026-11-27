import type { Chapter, LessonDef, QuestionGen, ExamGen } from '../../core/types';
import { attachPractice, calc, reasons, scaledTriple } from '../common';
import { withLife } from '../life';
import { dragFig, ticksOv } from '../../core/dragfig';
import { num } from '../../core/format';
import { lenCm, cmText } from '../common';
import { dragRhomb, RHOMB_START } from './kit';
import { diagonaleRombLesson } from './lessons/diagonale';
import { ariaRombLesson } from './lessons/aria';

const introRomb: LessonDef = {
  id: 'ce-este-rombul',
  title: 'Ce este un romb',
  short: 'paralelogram cu toate laturile egale',
  kind: 'intro',
  statement: `
    <p>Un <b>romb</b> e un paralelogram care are <b>două laturi alăturate egale</b>. Cum laturile opuse sunt și ele egale, rezultă că <b>toate cele patru laturi sunt egale</b>.</p>
    <p>Rombul are tot ce are un paralelogram: laturile opuse paralele, unghiurile opuse egale, diagonalele care se înjumătățesc.</p>
    <p>Un romb cu un unghi drept e un pătrat.</p>`,
  margin: { statement: 'Perimetrul rombului: P = 4 · l.', explore: 'Oricum ai trage, cele patru laturi rămân egale.' },
  explore: {
    title: 'Încearcă pe orice romb',
    intro: 'Trage de <i>A</i> sau de <i>D</i>.',
    mount(host) {
      const fig = dragFig({
        start: RHOMB_START,
        movable: ['A', 'D'],
        drag: dragRhomb,
        shape: ['A', 'B', 'C', 'D'],
        noLabel: ['O'],
        overlays: [ticksOv('A', 'B'), ticksOv('B', 'C'), ticksOv('C', 'D'), ticksOv('D', 'A')],
        readout: (p) => [
          { label: 'AB = BC = CD = DA', value: cmText(lenCm(p.A, p.B)), em: true },
          { label: 'perimetrul', value: `≈ ${num(4 * lenCm(p.A, p.B))} cm` },
        ],
        check: (p) =>
          Math.abs(p.O.x - p.A.x - (p.O.y - p.D.y)) < 1e-9 ? 'Diagonalele sunt acum egale: rombul tău e <b>pătrat</b>.' : 'Un <b>romb</b>: laturi egale, dar unghiurile nu sunt drepte.',
      });
      host.appendChild(fig.el);
    },
  },
};

const feArie: QuestionGen = {
  id: 'romb-fe-aria',
  make(rng) {
    const d1 = 2 * rng.int(3, 10);
    const d2 = 2 * rng.int(2, 8);
    return {
      type: 'find-error',
      prompt: `<p>Andra calculează aria rombului cu diagonalele de ${d1} cm și ${d2} cm.</p>`,
      steps: [
        'Diagonalele rombului sunt perpendiculare.',
        `Aria rombului e produsul diagonalelor: ${calc(`${d1} · ${d2} = ${d1 * d2} cm²`)}`,
        `Răspuns: ${d1 * d2} cm².`,
      ],
      wrongIndex: 1,
      reasons: reasons(
        'Produsul diagonalelor trebuie împărțit la 2.',
        ['Diagonalele rombului nu sunt perpendiculare.', 'Ba sunt: asta e proprietatea rombului.'],
        ['Trebuia folosită latura la pătrat.', 'l² e aria pătratului, nu a rombului.'],
      ),
      explain: `${calc(`${d1} · ${d2} : 2 = ${(d1 * d2) / 2} cm²`)}`,
    };
  },
};

const feLatura: QuestionGen = {
  id: 'romb-fe-latura',
  make(rng) {
    const [a, b, c] = scaledTriple(rng, 20);
    return {
      type: 'find-error',
      prompt: `<p>Rombul are diagonalele de ${2 * a} cm și ${2 * b} cm. Tudor caută latura.</p>`,
      steps: [
        'Diagonalele sunt perpendiculare, deci în triunghiul AOB unghiul O e drept.',
        `${calc(`AB² = ${2 * a}² + ${2 * b}² = ${4 * a * a + 4 * b * b}`)}`,
        `${calc(`AB = √${4 * c * c} = ${2 * c} cm`)}`,
      ],
      wrongIndex: 1,
      reasons: reasons(
        'Catetele triunghiului AOB sunt jumătăți de diagonale.',
        ['Unghiul O nu e drept.', 'Diagonalele rombului sunt perpendiculare, deci e drept.'],
        ['Radicalul e calculat greșit.', `√${4 * c * c} = ${2 * c} e corect; greșeala e înainte.`],
      ),
      explain: `${calc(`AB² = ${a}² + ${b}² = ${c * c}, AB = ${c} cm`)}`,
    };
  },
};

const multiRomb: QuestionGen = {
  id: 'romb-multi',
  make(rng) {
    const [a, b, c] = scaledTriple(rng, 25);
    return {
      type: 'multi',
      prompt: `<p>Rombul <i>ABCD</i> are diagonalele <i>AC</i> = ${2 * a} cm și <i>BD</i> = ${2 * b} cm.</p>`,
      parts: [
        { label: 'a)', prompt: 'Află aria.', answer: 2 * a * b, unit: 'cm²', mistakes: [{ value: 4 * a * b, msg: 'Împarte la 2.' }], explain: calc(`${2 * a} · ${2 * b} : 2 = ${2 * a * b} cm²`) },
        { label: 'b)', prompt: 'Află latura.', answer: c, unit: 'cm', mistakes: [{ value: 2 * c, msg: 'Folosește jumătățile diagonalelor.' }], explain: calc(`AB² = ${a}² + ${b}² = ${c * c}, AB = ${c} cm`) },
        { label: 'c)', prompt: 'Află perimetrul.', answer: 4 * c, unit: 'cm', mistakes: [{ value: 2 * c, msg: 'Rombul are patru laturi egale.' }], explain: calc(`4 · ${c} = ${4 * c} cm`) },
      ],
    };
  },
};

const enRomb: ExamGen = {
  id: 'romb-en',
  make(rng) {
    for (;;) {
      const [a, b, c] = scaledTriple(rng, 25);
      const S = 2 * a * b;
      const h = S / c;
      if (!Number.isInteger(h * 10)) continue;
      return {
        prompt: `<p>Rombul <i>ABCD</i> are <i>AC</i> = ${2 * a} cm și <i>BD</i> = ${2 * b} cm.</p>`,
        parts: [
          {
            label: 'a)',
            task: `Arată că <i>AB</i> = ${c} cm.`,
            barem: [
              { text: `<i>AC</i> ⊥ <i>BD</i> și se înjumătățesc în <i>O</i>: <i>AO</i> = ${a} cm, <i>BO</i> = ${b} cm`, points: 1 },
              { text: `În Δ<i>AOB</i>, dreptunghic în <i>O</i>: <i>AB</i>² = ${a * a} + ${b * b} = ${c * c}, <i>AB</i> = ${c} cm`, points: 1 },
            ],
          },
          {
            label: 'b)',
            task: 'Calculează aria rombului și distanța de la <i>D</i> la dreapta <i>AB</i>.',
            barem: [
              { text: `Aria = ${2 * a} · ${2 * b} : 2 = ${S} cm²`, points: 1 },
              { text: 'Aria = <i>AB</i> · <i>d</i>(<i>D</i>, <i>AB</i>)', points: 1 },
              { text: `<i>d</i>(<i>D</i>, <i>AB</i>) = ${S} : ${c} = ${num(h)} cm`, points: 1 },
            ],
          },
        ],
        check: { a, b, c, aria: S, h },
      };
    }
  },
};

const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  'diagonalele-rombului': { findError: [feLatura], multi: [multiRomb] },
  'aria-rombului': { findError: [feArie], exam: [enRomb] },
};

const lessons = withLife('romb', attachPractice([introRomb, diagonaleRombLesson, ariaRombLesson], PRACTICE));

export const romb: Chapter = {
  id: 'romb',
  title: 'Rombul',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Diagonalele rombului, latura și aria.',
  lessons,
  notes: [{ text: 'Rombul e paralelogram: tot ce știi de acolo merge și aici.' }, { text: 'Formula d₁ · d₂ : 2 cere diagonale perpendiculare.', red: true }],
  test: [...lessons.flatMap((l) => l.quiz ?? []), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
