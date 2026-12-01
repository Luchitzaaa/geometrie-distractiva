// La unele numere, o greșeală prevăzută iese chiar cât răspunsul (la unghiul de 90°, de pildă) sau
// iese zero ori negativă. O scoatem aici, într-un singur loc, pentru toate problemele din toate capitolele.
import type { Chapter, ExprQuestion, Mistake, Question, QuestionGen } from '../core/types';
import { checkExpr } from '../math/check';

/** Unitățile la care un număr zero sau negativ nu poate fi scris de nimeni ca răspuns. */
const POSITIVE = /^(°|grade|mm|cm|dm|m|km|cm²|dm²|m²|cm³|lei|ani|elevi|bucăți|plăci|perechi|note|π cm|π cm²)$/;

type Part = { answer: number; unit: string; tolerance?: number; mistakes: Mistake[] };

function cleanPart<T extends Part>(p: T): T {
  const tol = p.tolerance ?? 0.01;
  const positive = POSITIVE.test(p.unit.trim());
  return { ...p, mistakes: p.mistakes.filter((m) => Math.abs(m.value - p.answer) > tol && !(positive && m.value <= 0)) };
}

const cleanExpr = (q: ExprQuestion): ExprQuestion => ({ ...q, mistakes: q.mistakes.filter((m) => checkExpr(q, m.expr).status !== 'correct') });

export function cleanQuestion<Q extends Question>(q: Q): Q {
  if (q.type === 'numeric') return cleanPart(q) as Q;
  if (q.type === 'expr') return cleanExpr(q) as Q;
  if (q.type === 'multi') return { ...q, parts: q.parts.map(cleanPart) } as Q;
  return q;
}

const done = new WeakSet<QuestionGen>();

/** Aceeași problemă apare în lecție și în testul capitolului: o curățăm pe loc, o singură dată. */
export function cleanChapter(c: Chapter): Chapter {
  const gens: QuestionGen[] = [...(c.test ?? [])];
  for (const l of c.lessons) {
    const p = l.practice ?? {};
    gens.push(...(l.quiz ?? []), ...(l.exercises ?? []), ...(p.findError ?? []), ...(p.multi ?? []), ...(p.draw ?? []));
  }
  for (const gen of gens) {
    if (done.has(gen)) continue;
    done.add(gen);
    const make = gen.make.bind(gen);
    gen.make = (rng) => cleanQuestion(make(rng));
  }
  return c;
}
