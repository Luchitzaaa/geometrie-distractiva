// Lista capitolelor. Un capitol nou = un folder în chapters/ + o linie aici. Nimic altceva nu se rescrie.
import type { Chapter } from '../core/types';
import './glossaries';
import { register } from './loader';
import { trapez } from './trapez';
import { triunghi } from './triunghi';
import { paralelogram } from './paralelogram';
import { dreptunghiPatrat } from './dreptunghi-patrat';
import { romb } from './romb';
import { cerc } from './cerc';
import { numereReale } from './numere-reale';
import { ecuatii } from './ecuatii';
import { date } from './date';
import { asemanare } from './asemanare';
import { relatiiMetrice } from './relatii-metrice';


export const chapters: Chapter[] = [
  triunghi,
  paralelogram,
  dreptunghiPatrat,
  romb,
  trapez,
  cerc,
  asemanare,
  relatiiMetrice,
  numereReale,
  ecuatii,
  date,
];

// Registrul aduce totul deodată: îl folosesc testele și unealta care scrie cuprinsul.
// Aplicația nu îl importă; ea ia fiecare capitol când are nevoie de el (vezi loader.ts).
for (const c of chapters) register(c);

export { findChapter, findGen, lessonOfGen } from './loader';
