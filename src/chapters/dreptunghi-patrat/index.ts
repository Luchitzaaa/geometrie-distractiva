import type { Chapter } from '../../core/types';
import { withIdeas } from '../ideas';
import { attachPractice } from '../common';
import { withLife } from '../life';
import { introDP } from './lessons/intro';
import { dreptunghiLesson } from './lessons/dreptunghiul';
import { patratLesson } from './lessons/patratul';
import { PRACTICE } from './practice';
import { addExtras } from '../add-extras';
import { DREPTUNGHI_EXTRAS } from './extras';
import { DREPTUNGHI_GLOSSARY } from './glossary';

const lessons = withIdeas(addExtras(withLife('dreptunghi-patrat', attachPractice([introDP, dreptunghiLesson, patratLesson], PRACTICE)), DREPTUNGHI_EXTRAS));

export const dreptunghiPatrat: Chapter = {
  id: 'dreptunghi-patrat',
  title: 'Dreptunghiul și pătratul',
  grade: 'clasa a VII-a',
  ready: true,
  blurb: 'Diagonalele dreptunghiului și ale pătratului, aria și perimetrul.',
  lessons,
  glossary: DREPTUNGHI_GLOSSARY,
  notes: [{ text: 'Ce ai învățat la paralelogram e adevărat și aici.' }, { text: 'Ce scrie în lecția 2 e valabil doar la pătrat.', red: true }],
  test: [...lessons.flatMap((l) => l.quiz ?? []), ...lessons.flatMap((l) => l.practice?.findError ?? [])],
};
