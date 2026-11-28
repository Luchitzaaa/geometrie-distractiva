// Lista capitolelor. Un capitol nou = un folder în chapters/ + o linie aici. Nimic altceva nu se rescrie.
import type { Chapter, QuestionGen } from '../core/types';
import { addGlossary } from '../core/glossary';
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

// Termenii tuturor capitolelor intră în glosarul comun.
for (const c of chapters) if (c.glossary) addGlossary(c.glossary);

export const findChapter = (id: string): Chapter | undefined => chapters.find((c) => c.id === id);

/**
 * Găsește un generator de probleme după id, în orice lecție a capitolului: quiz, exerciții sau antrenament.
 * Caietul de greșeli îl folosește ca să refacă problema cu alte numere.
 */
export function findGen(chapterId: string, lessonId: string, genId: string): QuestionGen | undefined {
  const l = findChapter(chapterId)?.lessons.find((x) => x.id === lessonId);
  if (!l) return undefined;
  const p = l.practice ?? {};
  const all: QuestionGen[] = [...(l.quiz ?? []), ...(l.exercises ?? []), ...(p.findError ?? []), ...(p.multi ?? []), ...(p.draw ?? [])];
  return all.find((g) => g.id === genId);
}

/** Lecția din care vine un generator (pentru testul capitolului, care amestecă lecțiile). */
export function lessonOfGen(chapterId: string, genId: string): string | undefined {
  const c = findChapter(chapterId);
  return c?.lessons.find((l) => findGen(chapterId, l.id, genId))?.id;
}
