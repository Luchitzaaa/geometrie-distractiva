// Cuprinsul: titlurile și atât cât trebuie pentru pagina de pornire, fără conținutul lecțiilor.
// Datele din catalog-data.ts sunt scrise automat din capitole (`npm run catalog`); un test verifică potrivirea.
import type { Chapter, LessonDef } from '../core/types';
import { CATALOG_DATA } from './catalog-data';

export interface LessonMeta {
  id: string;
  title: string;
  kind: LessonDef['kind'];
  /** Câte exerciții are, dacă are demonstrație și quiz: de ele depinde progresul. */
  exercises: number;
  proof: boolean;
  quiz: boolean;
  badge?: string;
}

export interface ChapterMeta {
  id: string;
  title: string;
  blurb: string;
  ready: boolean;
  subject?: 'geometrie' | 'algebra';
  lessons: LessonMeta[];
}

export const toLessonMeta = (l: LessonDef): LessonMeta => ({ id: l.id, title: l.title, kind: l.kind, exercises: l.exercises?.length ?? 0, proof: !!l.proof, quiz: !!l.quiz?.length, ...(l.badge ? { badge: l.badge } : {}) });

export const toMeta = (c: Chapter): ChapterMeta => ({
  id: c.id,
  title: c.title,
  blurb: c.blurb,
  ready: c.ready,
  ...(c.subject ? { subject: c.subject } : {}),
  lessons: c.lessons.map(toLessonMeta),
});

export const CATALOG: ChapterMeta[] = CATALOG_DATA;

export const findMeta = (id: string): ChapterMeta | undefined => CATALOG.find((c) => c.id === id);

export const lessonTitle = (chapter: string, lesson: string): string | undefined => findMeta(chapter)?.lessons.find((l) => l.id === lesson)?.title;
