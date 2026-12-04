// Verificările de pe partea aplicației: nimic de la AI nu se afișează până nu trece de ele.
import { SOLVERS } from './solvers';

export interface Verified {
  enunt: string;
  params: number[];
  answer: number;
  unit: string;
}

const nums = (s: string): number[] => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((t) => Number(t.replace(',', '.')));

export type Why = { ok: Verified } | { why: string };

const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

/** Verificările de formulare (Etapa 10): propoziții scurte, o întrebare, fără cuvintele scoase, diacritice, unitatea de măsură. */
export function formulationProblem(enunt: string, unit = ''): string | null {
  if (enunt.split(/(?<=[.?!])\s+/).some((sent) => words(sent) > 20)) return 'propoziție de peste 20 de cuvinte';
  if (/respectiv|corespunzător|analog/i.test(enunt)) return 'conține „respectiv/corespunzător/analog”';
  if (/proporțional/i.test(enunt) && !/raportul/i.test(enunt)) return '„proporțional” fără „raportul”';
  if (/(^|\s)(si|cat|sa)(\s|[?.,])|\bintre\b|\bintr-/i.test(enunt)) return 'diacritice lipsă';
  if (unit.includes('°') && !/°|grade/i.test(enunt) && !/unghi|arc/i.test(enunt)) return 'lipsește unitatea de măsură';
  if (unit.includes('cm') && !/cm/i.test(enunt)) return 'lipsește unitatea de măsură';
  return null;
}

/**
 * Problema de la AI e acceptată doar dacă: tipul are solver, parametrii sunt buni pentru solver,
 * toate numerele din enunț sunt parametri (și invers), enunțul are o singură întrebare, e diferit de cel dinainte
 * și trece verificările de formulare. Răspunsul îl calculează solverul.
 */
export function verifyProblemWhy(tip: string, raw: unknown, previous: string[] = []): Why {
  const solver = SOLVERS[tip];
  if (!solver) return { why: 'tip fără solver' };
  if (typeof raw !== 'object' || raw === null) return { why: 'răspuns invalid' };
  const o = raw as { enunt?: unknown; params?: unknown };
  if (typeof o.enunt !== 'string' || !Array.isArray(o.params) || o.params.length !== solver.n) return { why: 'număr greșit de parametri' };
  const enunt = o.enunt.trim();
  const params = o.params as number[];
  if (!enunt || enunt.length > 600 || !params.every((p) => typeof p === 'number')) return { why: 'enunt sau parametri invalizi' };
  if ((enunt.match(/\?/g) ?? []).length !== 1) return { why: 'nu are exact o întrebare' };
  if (previous.includes(enunt)) return { why: 'enunț repetat' };
  const inText = nums(enunt).sort((a, b) => a - b);
  const wanted = [...params].sort((a, b) => a - b);
  if (inText.length !== wanted.length || inText.some((x, i) => x !== wanted[i])) return { why: 'numerele din enunț nu sunt parametrii' };
  const answer = solver.solve(params);
  if (answer === null) return { why: 'parametrii nu dau o problemă bună (verificat cu solverul)' };
  const f = formulationProblem(enunt, solver.unit);
  if (f) return { why: f };
  return { ok: { enunt, params, answer, unit: solver.unit } };
}

export function verifyProblem(tip: string, raw: unknown, previous: string[] = []): Verified | null {
  const r = verifyProblemWhy(tip, raw, previous);
  return 'ok' in r ? r.ok : null;
}

/** Același filtru ca în Worker: explicația nu spune rezultatul și are cel mult 4 propoziții. */
export function explanationOk(text: string, correct: string): boolean {
  const t = text.trim();
  if (!t || t.length > 700) return false;
  if (t.split(/(?<=[.?!])\s+/).filter(Boolean).length > 4) return false;
  const ans = correct.replace(',', '.').match(/\d+(?:\.\d+)?/)?.[0];
  return !(ans && nums(t).map(String).includes(ans));
}
