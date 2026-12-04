import type { Chapter } from '../../core/types';
import { withIdeas } from '../ideas';
import { intro } from './lessons/intro';
import { liniaMijlocie } from './lessons/linia-mijlocie';
import { segmentDiag } from './lessons/segment-diagonale';
import { ariaLesson } from './lessons/aria';
import { unghiuriLesson } from './lessons/unghiuri';
import { isoUnghiuri } from './lessons/isoscel-unghiuri';
import { isoDiagonale } from './lessons/isoscel-diagonale';
import { isoProiectie } from './lessons/isoscel-proiectie';
import { dreptunghic } from './lessons/dreptunghic';
import { withPractice, ALL_PRACTICE } from './practice';
import { withLife } from '../life';
import { TRAPEZ_GLOSSARY } from './glossary';
import { withExtras } from './extras';

const lessons = withIdeas(withExtras(withLife('trapez', withPractice([intro, liniaMijlocie, segmentDiag, ariaLesson, unghiuriLesson, isoUnghiuri, isoDiagonale, isoProiectie, dreptunghic]))));

export const trapez: Chapter = {
  id: 'trapez',
  title: 'Trapezul',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Linia mijlocie, aria, trapezul isoscel și cel dreptunghic.',
  lessons,
  glossary: TRAPEZ_GLOSSARY,
  notes: [{ text: 'Lecțiile 1-4 merg la orice trapez.' }, { text: 'Lecțiile 5-7 merg doar la trapezul isoscel.', red: true }],
  // Testul capitolului ia întrebări din toate lecțiile.
  // plus câteva probleme „găsește greșeala”
  test: [...lessons.flatMap((l) => l.quiz ?? []), ...Object.values(ALL_PRACTICE).flatMap((p) => p.findError ?? [])],
};
