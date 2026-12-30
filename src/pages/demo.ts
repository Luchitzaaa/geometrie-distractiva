// Date de exemplu pentru tabloul profesorului: o grupă inventată, ca să se vadă cum arată rezumatul.
// Nu vin de la niciun elev și nu se salvează nicăieri. Numele spun limpede că sunt de exemplu.
import type { ProgressFile } from './progres-file';
import type { LessonProgress } from '../core/progress';
import type { MistakeEntry } from '../core/mistakes';
import { CATALOG } from '../chapters/catalog';
import { makeRng } from '../core/rng';

export const DEMO_NOTE = 'Date de exemplu, inventate. Nu sunt ale unor elevi reali.';

/** Greșeli inventate, câte două pentru lecțiile din exemplu. */
const SAMPLE: Record<string, string[]> = {
  'triunghi/suma-unghiurilor': ['A scăzut din 360° în loc să scadă din 180°.', 'A uitat unul dintre unghiurile cunoscute.'],
  'triunghi/teorema-lui-pitagora': ['A adunat catetele, nu pătratele lor.', 'A uitat să extragă radicalul.'],
  'triunghi/aria-triunghiului': ['A uitat împărțirea la 2.', 'A folosit o latură în loc de înălțime.'],
  'paralelogram/laturile-si-unghiurile': ['A crezut că unghiurile alăturate sunt egale.', 'A calculat semiperimetrul în loc de perimetru.'],
  'paralelogram/aria-paralelogramului': ['A împărțit la 2, ca la triunghi.', 'A înmulțit cele două laturi.'],
  'trapez/linia-mijlocie': ['A uitat împărțirea la 2.', 'A scăzut bazele în loc să le adune.'],
};

export function demoFiles(): ProgressFile[] {
  const rng = makeRng(2026);
  const lessons = CATALOG.flatMap((c) => c.lessons.map((l) => ({ key: `${c.id}/${l.id}`, chapter: c.id, lesson: l.id }))).filter((l) => ['triunghi', 'paralelogram', 'trapez'].includes(l.chapter));
  return Array.from({ length: 6 }, (_, s) => {
    const progress: Record<string, LessonProgress> = {};
    const items: Record<string, MistakeEntry> = {};
    for (const l of lessons) {
      if (rng.next() > (l.chapter === 'trapez' ? 0.35 : 0.8)) continue;
      const good = rng.next() < 0.55;
      progress[l.key] = good ? { seen: true, proof: true, ex: { a: true, b: true, c: true }, quiz: 1 } : { seen: true, ex: { a: true }, quiz: rng.int(1, 3) / 4 };
      const sample = SAMPLE[l.key];
      if (!sample || (good && rng.next() < 0.8)) continue;
      const what = sample[rng.next() < 0.7 ? 0 : 1];
      const key = `${l.key}/demo`;
      items[key] = { key, chapter: l.chapter, lesson: l.lesson, gen: 'demo', what, box: rng.next() < 0.6 ? 1 : 2, due: 0, wrong: rng.int(1, 3), added: 0 };
    }
    return {
      app: 'caiet-geometrie',
      v: 1,
      exported: `2026-11-${String(20 + s).padStart(2, '0')}T12:00:00.000Z`,
      name: `Elev demo ${s + 1}`,
      progress: { v: 1, lessons: progress, tests: {} },
      mistakes: { v: 1, items, learned: 0 },
    };
  });
}
