import type { Chapter } from '../../core/types';
import { attachPractice } from '../common';
import { withLife } from '../life';
import { introDP } from './lessons/intro';
import { dreptunghiLesson } from './lessons/dreptunghiul';
import { patratLesson } from './lessons/patratul';
import { PRACTICE } from './practice';

const lessons = withLife('dreptunghi-patrat', attachPractice([introDP, dreptunghiLesson, patratLesson], PRACTICE));

export const dreptunghiPatrat: Chapter = {
  id: 'dreptunghi-patrat',
  title: 'Dreptunghiul și pătratul',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Diagonalele dreptunghiului și ale pătratului, aria și perimetrul.',
  lessons,
  notes: [{ text: 'Ce ai învățat la paralelogram e adevărat și aici.' }, { text: 'Lecția 2 merge doar la pătrat.', red: true }],
  test: [...lessons.flatMap((l) => l.quiz ?? []), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
