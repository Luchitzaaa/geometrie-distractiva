// Lista capitolelor. Un capitol nou = un folder în chapters/ + o linie aici. Nimic altceva nu se rescrie.
import type { Chapter } from '../core/types';
import { trapez } from './trapez';

const soon = (id: string, title: string): Chapter => ({ id, title, grade: '', blurb: '', ready: false, lessons: [] });

export const chapters: Chapter[] = [
  soon('triunghi', 'Triunghiul'),
  soon('paralelogram', 'Paralelogramul'),
  soon('romb', 'Rombul'),
  trapez,
  soon('cerc', 'Cercul'),
];

export const findChapter = (id: string): Chapter | undefined => chapters.find((c) => c.id === id);
