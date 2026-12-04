import type { Chapter } from '../../core/types';
import { withIdeas } from '../ideas';
import { attachPractice } from '../common';
import { withLife } from '../life';
import { introPar } from './lessons/intro';
import { proprietatiLesson } from './lessons/proprietati';
import { diagonaleLesson } from './lessons/diagonale';
import { liniaMijlocieTriLesson } from './lessons/linia-mijlocie';
import { ariaParLesson } from './lessons/aria';
import { centrulDeGreutateLesson } from './lessons/centrul-de-greutate';
import { PRACTICE } from './practice';
import { addExtras } from '../add-extras';
import { PARALELOGRAM_EXTRAS } from './extras';
import { PARALELOGRAM_GLOSSARY } from './glossary';

const lessons = withIdeas(addExtras(withLife('paralelogram', attachPractice([introPar, proprietatiLesson, diagonaleLesson, liniaMijlocieTriLesson, centrulDeGreutateLesson, ariaParLesson], PRACTICE)), PARALELOGRAM_EXTRAS));

export const paralelogram: Chapter = {
  id: 'paralelogram',
  title: 'Paralelogramul',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Laturile, unghiurile și diagonalele paralelogramului, linia mijlocie în triunghi, centrul de greutate, aria.',
  lessons,
  glossary: PARALELOGRAM_GLOSSARY,
  notes: [
    { text: 'Tot ce e aici merge și la dreptunghi, romb și pătrat: și ele sunt paralelograme.' },
    { text: 'Linia mijlocie și centrul de greutate sunt despre triunghi, dar se demonstrează cu un paralelogram.', red: true },
  ],
  test: [...lessons.flatMap((l) => l.quiz ?? []), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
