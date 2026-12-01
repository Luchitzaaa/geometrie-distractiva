// Capitolele se descarcă atunci când sunt deschise: pagina de pornire are nevoie doar de cuprins.
// Un capitol nou = un folder în chapters/, o linie aici și una în registry.ts, apoi `npm run catalog`.
import type { Chapter, QuestionGen } from '../core/types';
import { CATALOG } from './catalog';
import { cleanChapter } from './clean';

const IMPORTS: Record<string, () => Promise<Chapter>> = {
  triunghi: () => import('./triunghi').then((m) => m.triunghi),
  paralelogram: () => import('./paralelogram').then((m) => m.paralelogram),
  'dreptunghi-patrat': () => import('./dreptunghi-patrat').then((m) => m.dreptunghiPatrat),
  romb: () => import('./romb').then((m) => m.romb),
  trapez: () => import('./trapez').then((m) => m.trapez),
  cerc: () => import('./cerc').then((m) => m.cerc),
  asemanare: () => import('./asemanare').then((m) => m.asemanare),
  'relatii-metrice': () => import('./relatii-metrice').then((m) => m.relatiiMetrice),
  'numere-reale': () => import('./numere-reale').then((m) => m.numereReale),
  ecuatii: () => import('./ecuatii').then((m) => m.ecuatii),
  date: () => import('./date').then((m) => m.date),
};

/** Id-urile capitolelor care se pot încărca. */
export const LOADABLE = Object.keys(IMPORTS);

const loaded = new Map<string, Chapter>();

/** Capitolele aduse până acum, în ordinea din cuprins. După `loadAll`, toate. */
export const chapters: Chapter[] = [];

export function register(c: Chapter): void {
  loaded.set(c.id, cleanChapter(c));
  chapters.splice(0, chapters.length, ...CATALOG.map((m) => loaded.get(m.id)).filter((x): x is Chapter => !!x));
}

/** Termenii tuturor capitolelor: o lecție poate folosi un cuvânt explicat în alt capitol. */
export const loadGlossaries = (): Promise<unknown> => import('./glossaries');

export async function loadChapter(id: string): Promise<Chapter | undefined> {
  if (!IMPORTS[id]) return undefined;
  const [chapter] = await Promise.all([loaded.get(id) ?? IMPORTS[id](), loadGlossaries()]);
  register(chapter);
  return chapter;
}

export async function loadAll(): Promise<void> {
  await Promise.all(LOADABLE.map(loadChapter));
}

/** Un capitol deja încărcat. */
export const findChapter = (id: string): Chapter | undefined => loaded.get(id);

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
