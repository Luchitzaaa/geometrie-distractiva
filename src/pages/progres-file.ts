// Fișierul de progres: forma lui și verificarea unui fișier primit.
import type { LessonProgress } from '../core/progress';
import type { MistakeEntry } from '../core/mistakes';

export interface ProgressFile {
  app: 'caiet-geometrie';
  v: 1;
  exported: string;
  name?: string;
  progress: { v: 1; lessons: Record<string, LessonProgress>; tests: Record<string, number> };
  mistakes: { v: 1; items: Record<string, MistakeEntry>; learned: number };
}

/** Verifică un fișier primit. Întoarce datele sau motivul pentru care nu e bun. */
export function parseProgressFile(text: string): ProgressFile | string {
  let d: unknown;
  try {
    d = JSON.parse(text);
  } catch {
    return 'Fișierul nu e un fișier de progres (nu se poate citi).';
  }
  const f = d as Partial<ProgressFile>;
  if (f?.app !== 'caiet-geometrie' || f.v !== 1) return 'Fișierul nu vine din această aplicație.';
  if (!f.progress || typeof f.progress.lessons !== 'object') return 'Fișierul nu are progresul pe lecții.';
  return {
    app: 'caiet-geometrie',
    v: 1,
    exported: String(f.exported ?? ''),
    name: typeof f.name === 'string' ? f.name.slice(0, 60) : undefined,
    progress: { v: 1, lessons: f.progress.lessons, tests: f.progress.tests ?? {} },
    mistakes: f.mistakes && typeof f.mistakes.items === 'object' ? { v: 1, items: f.mistakes.items, learned: Number(f.mistakes.learned) || 0 } : { v: 1, items: {}, learned: 0 },
  };
}
