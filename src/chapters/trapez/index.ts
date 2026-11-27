import type { Chapter } from '../../core/types';
import { intro } from './lessons/intro';
import { liniaMijlocie } from './lessons/linia-mijlocie';
import { segmentDiag } from './lessons/segment-diagonale';
import { ariaLesson } from './lessons/aria';
import { unghiuriLesson } from './lessons/unghiuri';

const lessons = [intro, liniaMijlocie, segmentDiag, ariaLesson, unghiuriLesson];

export const trapez: Chapter = {
  id: 'trapez',
  title: 'Trapezul',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Linia mijlocie, aria, trapezul isoscel și cel dreptunghic.',
  lessons,
  // Testul capitolului ia întrebări din toate lecțiile.
  test: lessons.flatMap((l) => l.quiz ?? []),
};
