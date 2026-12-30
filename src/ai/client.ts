// Clientul spre Worker. Totul e în spatele ENABLE_AI_HELP; oprit sau fără adresă, nu face nicio cerere.
import { ENABLE_AI_HELP, AI_ENDPOINT } from '../core/flags';
import { SOLVERS } from './solvers';
import { verifyProblem, explanationOk, type Verified } from './verify';

export const AI_NOTE = 'Generat de AI, poate greși.';
const TIMEOUT_MS = 16_000;

export const aiAvailable = (tip: string): boolean => ENABLE_AI_HELP && AI_ENDPOINT.length > 0 && tip in SOLVERS;
export const aiExplainAvailable = (): boolean => ENABLE_AI_HELP && AI_ENDPOINT.length > 0;

export class AiError extends Error {}

const FRIENDLY: Record<number, string> = {
  429: 'Ai folosit tot ajutorul AI de azi. Revino mâine.',
  502: 'AI-ul nu a răspuns acum. Încearcă mai târziu.',
  504: 'AI-ul a răspuns prea încet. Încearcă din nou.',
};

async function post<T>(path: string, body: unknown, fetchFn: typeof fetch = fetch): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetchFn(`${AI_ENDPOINT}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal });
    if (!res.ok) throw new AiError(FRIENDLY[res.status] ?? 'Ajutorul AI nu merge acum.');
    return (await res.json()) as T;
  } catch (e) {
    if (e instanceof AiError) throw e;
    throw new AiError('Ajutorul AI nu merge acum. Poți continua cu indiciile.');
  } finally {
    clearTimeout(timer);
  }
}

/** O singură cerere de problemă, fără verificare (verificarea o face apelantul). */
export function requestProblem(tip: string, example: string, fetchFn?: typeof fetch): Promise<unknown> {
  const s = SOLVERS[tip];
  if (!s) throw new AiError('Pentru acest tip de problemă nu există ajutor AI.');
  return post<unknown>('/api/problema', { tip, enunt: example.slice(0, 600), nrParam: s.n, intervale: s.ranges }, fetchFn);
}

/** „Problemă nouă”: până la 3 încercări; ce nu trece verificarea se aruncă. Null = folosește generatorul cu seed. */
export async function newProblem(tip: string, example: string, previous: string[], fetchFn?: typeof fetch): Promise<Verified | null> {
  if (!SOLVERS[tip]) return null;
  for (let i = 0; i < 3; i++) {
    try {
      const raw = await requestProblem(tip, example, fetchFn);
      const ok = verifyProblem(tip, raw, previous);
      if (ok) return ok;
    } catch (e) {
      if (i === 2 || (e instanceof AiError && /azi|mâine/.test(e.message))) throw e;
    }
  }
  return null;
}

/** „Explică-mi greșeala”. Null = nu s-a putut; aplicația rămâne la indicii. */
export async function explainMistake(tip: string, enunt: string, wrong: string, correct: string, fetchFn?: typeof fetch): Promise<string | null> {
  const r = await post<{ text?: string }>('/api/explica', { tip, enunt: enunt.slice(0, 600), raspunsElev: wrong.slice(0, 40), raspunsCorect: correct.slice(0, 40) }, fetchFn);
  return typeof r.text === 'string' && explanationOk(r.text, correct) ? r.text.trim() : null;
}
