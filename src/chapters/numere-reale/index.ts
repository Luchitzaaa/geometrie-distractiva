import type { Chapter, LessonDef, QuestionGen, ExamGen } from '../../core/types';
import { attachPractice, reasons } from '../common';
import { withLife } from '../life';
import { mm } from '../../math/mathml';
import { scoatereLesson } from './lessons/scoatere';
import { patrateLesson } from './lessons/patrate';
import { irationaleLesson, comparareLesson } from './lessons/irationale';
import { modulLesson, operatiiLesson } from './lessons/modul-operatii';
import { rationalizareLesson, mediiLesson, ecuatiaLesson } from './lessons/rat-medii-ecuatie';
import { pickRoot, root } from './generators';
import { REALE_GLOSSARY } from './glossary';
import { MORE_PRACTICE } from './practice';
import { SCENES } from './scenes';

const feRadical: QuestionGen = {
  id: 'rad-fe',
  make(rng) {
    const { a, b, n } = pickRoot(rng, 7, 400);
    return {
      type: 'find-error',
      prompt: `<p>Mara a scos factorii de sub radical din ${mm(`√${n}`)}.</p>`,
      steps: [`Scrie ${mm(`${n} = ${a * a}·${b}`)}.`, `Desface radicalul: ${mm(`√(${a * a}·${b}) = √${a * a}·√${b}`)}.`, `Calculează: ${mm(`√${a * a}·√${b} = ${root(a * a, b)}`)}.`],
      wrongIndex: 2,
      reasons: reasons(
        `Radicalul lui ${a * a} e ${a}, nu ${a * a}.`,
        [`${n} nu e ${a * a} · ${b}.`, `Ba da: ${a * a} · ${b} = ${n}.`],
        ['Radicalul unui produs nu se desface.', 'Se desface, când factorii sunt pozitivi.'],
      ),
      explain: `Rezultatul corect: ${mm(`√${n} = ${root(a, b)}`)}.`,
    };
  },
};

const enRadical: ExamGen = {
  id: 'rad-en',
  make(rng) {
    const b = rng.pick([2, 3, 5]);
    const x = rng.int(3, 6);
    const y = rng.int(2, x - 1);
    const sum = x + y;
    const diff = x - y;
    return {
      prompt: `<p>Fie numerele ${mm(`a = √${x * x * b} + √${y * y * b}`)} și ${mm(`b = √${x * x * b} − √${y * y * b}`)}.</p>`,
      parts: [
        {
          label: 'a)',
          task: `Arată că ${mm(`a = ${root(sum, b)}`)}.`,
          barem: [
            { text: `${mm(`√${x * x * b} = ${root(x, b)}`)} și ${mm(`√${y * y * b} = ${root(y, b)}`)}`, points: 1 },
            { text: `${mm(`a = ${root(x, b)} + ${root(y, b)} = ${root(sum, b)}`)}`, points: 1 },
          ],
        },
        {
          label: 'b)',
          task: `Calculează ${mm('a·b')}.`,
          barem: [
            { text: `${mm(`b = ${root(x, b)} − ${root(y, b)} = ${root(diff, b)}`)}`, points: 1 },
            { text: `${mm(`a·b = ${root(sum, b)}·${root(diff, b)}`)}`, points: 1 },
            { text: `${mm(`a·b = ${sum}·${diff}·${b} = ${sum * diff * b}`)}`, points: 1 },
          ],
        },
      ],
      check: { x, y, b, produs: sum * diff * b },
    };
  },
};

const PRACTICE: Record<string, NonNullable<LessonDef['practice']>> = {
  ...MORE_PRACTICE,
  'scoaterea-factorilor': { findError: [feRadical], exam: [enRadical] },
};

// ordinea din programă
const lessons = withLife(
  'numere-reale',
  attachPractice([patrateLesson, irationaleLesson, comparareLesson, modulLesson, scoatereLesson, operatiiLesson, rationalizareLesson, mediiLesson, ecuatiaLesson], PRACTICE).map((l) =>
    SCENES[l.id] ? { ...l, lifeScene: SCENES[l.id] } : l,
  ),
);

export const numereReale: Chapter = {
  id: 'numere-reale',
  subject: 'algebra',
  title: 'Mulțimea numerelor reale',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Radicali, numere iraționale, modul, operații, raționalizare, medii și ecuația x² = a.',
  lessons,
  glossary: REALE_GLOSSARY,
  notes: [{ text: 'Începe cu rădăcina pătrată. Celelalte lecții se sprijină pe ea.' }, { text: 'Răspunsurile cu radicali se scriu cu tastatura matematică de sub câmp. La două soluții folosești ±.', red: true }],
  // două întrebări din fiecare lecție, plus problemele „găsește greșeala”
  test: [...lessons.flatMap((l) => (l.quiz ?? []).slice(0, 2)), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
