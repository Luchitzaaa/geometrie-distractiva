import type { Chapter } from '../../core/types';
import { attachPractice } from '../common';
import { withLife } from '../life';
import { introPar } from './lessons/intro';
import { proprietatiLesson } from './lessons/proprietati';
import { diagonaleLesson } from './lessons/diagonale';
import { liniaMijlocieTriLesson } from './lessons/linia-mijlocie';
import { ariaParLesson } from './lessons/aria';
import { PRACTICE } from './practice';

const lessons = withLife('paralelogram', attachPractice([introPar, proprietatiLesson, diagonaleLesson, liniaMijlocieTriLesson, ariaParLesson], PRACTICE));

export const paralelogram: Chapter = {
  id: 'paralelogram',
  title: 'Paralelogramul',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Laturile, unghiurile și diagonalele paralelogramului, linia mijlocie în triunghi, aria.',
  lessons,
  notes: [
    { text: 'Tot ce e aici merge și la dreptunghi, romb și pătrat: și ele sunt paralelograme.' },
    { text: 'Lecția 3 e despre triunghi, dar demonstrația ei folosește un paralelogram.', red: true },
  ],
  test: [...lessons.flatMap((l) => l.quiz ?? []), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
