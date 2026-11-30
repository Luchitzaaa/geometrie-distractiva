// Verificarea răspunsurilor. Fără DOM, ca să poată fi testată.
import { parseAnswer, num } from './format';
import type { NumericQuestion, Mistake } from './types';

export type Verdict =
  | { status: 'empty' | 'invalid'; msg: string }
  | { status: 'correct'; msg: string }
  | { status: 'wrong'; msg: string; known: boolean };

const close = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

export function checkNumeric(q: Pick<NumericQuestion, 'answer' | 'tolerance' | 'mistakes'> & { unit?: string }, raw: string): Verdict {
  if (!raw.trim()) return { status: 'empty', msg: 'Scrie un număr mai întâi.' };
  const v = parseAnswer(raw, q.unit);
  if (v === null) {
    // un număr urmat de altă unitate decât cea cerută
    if (q.unit && /^\s*-?\d+(?:[.,]\d+)?\s*[a-zăâîșț²°]+\.?\s*$/i.test(raw)) return { status: 'invalid', msg: `Răspunsul se cere în ${q.unit}. Poți scrie doar numărul.` };
    return { status: 'invalid', msg: 'Nu înțeleg numărul. Scrie-l așa: 7,5 sau 15/2.' };
  }
  const tol = q.tolerance ?? 0.01;
  if (close(v, q.answer, tol)) return { status: 'correct', msg: 'Corect.' };
  const m = diagnose(q.mistakes, q.answer, v, tol);
  if (m) return { status: 'wrong', msg: m.msg, known: true };
  return {
    status: 'wrong',
    msg: `Nu iese ${num(v)}. Refă calculul pas cu pas.`,
    known: false,
  };
}

/** Caută greșeala care dă exact numărul scris de elev. Ignoră greșelile care dau, întâmplător, răspunsul bun. */
export function diagnose(mistakes: Mistake[], answer: number, value: number, tol = 0.01): Mistake | null {
  for (const m of mistakes) {
    if (!Number.isFinite(m.value)) continue;
    if (close(m.value, answer, tol)) continue;
    if (close(m.value, value, tol)) return m;
  }
  return null;
}
