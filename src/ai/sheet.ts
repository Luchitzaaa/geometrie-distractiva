// Fișă pentru profesor generată cu AI (Etapa 10). Fiecare problemă trece de solver și de verificările de formulare;
// ce nu trece se respinge, iar raportul spune câte și de ce. Tipurile fără solver nu intră deloc.
import { makeRng } from '../core/rng';
import type { Chapter } from '../core/types';
import type { SheetLevel } from '../core/router';
import { lessonPool } from '../pages/fisa';
import { SOLVERS } from './solvers';
import { verifyProblemWhy } from './verify';
import { plainPrompt } from './exercise-ai';
import type { AiSheet, AiSheetItem, Rejection } from './sheet-types';
export { SHEET_NOTE } from './sheet-types';


export type Ask = (tip: string, example: string) => Promise<unknown>;

export async function buildAiSheet(c: Chapter, n: number, seed: number, ask: Ask, level?: SheetLevel): Promise<AiSheet> {
  const rng = makeRng(seed);
  const all = c.lessons.flatMap((l) => lessonPool(l, level));
  const gens = all.filter((g) => 'id' in g && typeof (g as { id: unknown }).id === 'string' && (g as { id: string }).id in SOLVERS);
  const noSolver = all.length - gens.length;
  const items: AiSheetItem[] = [];
  const rejected: Rejection[] = [];
  if (!gens.length) return { items, rejected, noSolver };
  const order = rng.shuffle(gens);
  const seen: string[] = [];
  for (let slot = 0; items.length < n && slot < n * 4; slot++) {
    const g = order[slot % order.length];
    const tip = (g as unknown as { id: string }).id;
    const example = plainPrompt(g.make(makeRng(rng.int(1, 2 ** 31))).prompt);
    try {
      const why = verifyProblemWhy(tip, await ask(tip, example), seen);
      if ('ok' in why) {
        seen.push(why.ok.enunt);
        items.push({ n: items.length + 1, tip, enunt: why.ok.enunt, answer: why.ok.answer, unit: why.ok.unit });
      } else rejected.push({ tip, reason: why.why });
    } catch (e) {
      rejected.push({ tip, reason: e instanceof Error ? e.message : 'eroare' });
      if (/azi|mâine/.test(e instanceof Error ? e.message : '')) break;
    }
  }
  return { items, rejected, noSolver };
}
