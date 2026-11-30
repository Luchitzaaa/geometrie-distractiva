import type { Chapter } from '../../core/types';
import { attachPractice } from '../common';
import { withLife } from '../life';
import { introTri } from './lessons/intro';
import { sumaLesson } from './lessons/suma';
import { isoscelLesson } from './lessons/isoscel';
import { dreptunghicLesson } from './lessons/dreptunghic';
import { pitagoraLesson } from './lessons/pitagora';
import { ariaTriLesson } from './lessons/aria';
import { PRACTICE } from './practice';
import { addExtras } from '../add-extras';
import { TRIUNGHI_EXTRAS } from './extras';
import { TRIUNGHI_GLOSSARY } from './glossary';

const lessons = addExtras(withLife('triunghi', attachPractice([introTri, sumaLesson, isoscelLesson, dreptunghicLesson, pitagoraLesson, ariaTriLesson], PRACTICE)), TRIUNGHI_EXTRAS);

export const triunghi: Chapter = {
  id: 'triunghi',
  title: 'Triunghiul',
  grade: 'clasele a VI-a și a VII-a',
  ready: true,
  blurb: 'Suma unghiurilor, triunghiul isoscel și cel dreptunghic, teorema lui Pitagora, aria.',
  lessons,
  glossary: TRIUNGHI_GLOSSARY,
  notes: [
    { text: 'Lecțiile 1-3 sunt din clasa a VI-a. Pitagora cu demonstrație și aria vin în clasa a VII-a.' },
    { text: 'Lecțiile 3 și 4 merg doar la triunghiul dreptunghic.', red: true },
  ],
  test: [...lessons.flatMap((l) => l.quiz ?? []), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
