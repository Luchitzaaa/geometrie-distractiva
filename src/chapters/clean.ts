// Coincidențe între numere: două greșeli diferite dau același rezultat, sau o greșeală iese chiar cât
// răspunsul (la unghiul de 90°, de pildă). Atunci cerem alte numere. Dacă tot nu scăpăm, scoatem
// greșelile care coincid cu răspunsul. Greșelile cu valoare zero sau negativă se scot mereu.
// Cerem alte numere și când răspunsul e chiar un număr din enunț (elevul l-ar putea copia fără să
// calculeze). Unde asta e chiar ideea lecției („unghiurile opuse sunt egale”), rămâne așa.
// Totul se întâmplă aici, într-un singur loc, pentru problemele din toate capitolele.
import type { Chapter, ExprQuestion, Mistake, Question, QuestionGen } from '../core/types';
import { checkExpr } from '../math/check';
import { valueOf } from '../math/parse';
import { equals } from '../math/exact';

/** De câte ori cerem alte numere înainte să ne mulțumim cu ce avem. */
export const TRIES = 40;

/** Unitățile la care un număr zero sau negativ nu poate fi scris de nimeni ca răspuns. */
const POSITIVE = /^(°|grade|mm|cm|dm|m|km|cm²|dm²|m²|cm³|lei|ani|elevi|bucăți|plăci|perechi|note|π cm|π cm²)$/;

type Part = { answer: number; unit: string; tolerance?: number; mistakes: Mistake[] };

const tolerance = (p: Part) => p.tolerance ?? 0.01;

function partClashes(p: Part): boolean {
  const tol = tolerance(p);
  return p.mistakes.some((m, i) => Math.abs(m.value - p.answer) <= tol || p.mistakes.slice(0, i).some((o) => o.msg !== m.msg && Math.abs(o.value - m.value) <= tol));
}

/** Aceeași valoare, chiar scrisă altfel („√4” și „2”). La soluțiile cu ± comparăm textul. */
function sameValue(a: string, b: string): boolean {
  if (a === b) return true;
  try {
    return equals(valueOf(a), valueOf(b));
  } catch {
    return false;
  }
}

function exprClashes(q: ExprQuestion): boolean {
  return q.mistakes.some((m, i) => checkExpr(q, m.expr).status === 'correct' || q.mistakes.slice(0, i).some((o) => o.msg !== m.msg && sameValue(o.expr, m.expr)));
}

/** Numerele alese fac ca un răspuns greșit să poată însemna două lucruri, sau să fie chiar cel bun. */
export function clashes(q: Question): boolean {
  if (q.type === 'numeric') return partClashes(q);
  if (q.type === 'multi') return q.parts.some(partClashes);
  if (q.type === 'expr') return exprClashes(q);
  return false;
}

/** Numerele scrise în enunț, cu semnul lipit de ele. */
function dataIn(html: string): number[] {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#?\w+;/g, ' ')
    .replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, '$1'); // „100 000” e un singur număr
  return [...text.matchAll(/(−?)(\d+(?:,\d+)?)/g)].map((m) => (m[1] ? -1 : 1) * Number(m[2].replace(',', '.')));
}

/** Răspunsul (sau al unei cerințe) e deja scris în enunț. */
export function echoes(q: Question): boolean {
  const parts: Part[] = q.type === 'numeric' ? [q] : q.type === 'multi' ? q.parts : [];
  if (!parts.length) return false;
  const data = dataIn(q.prompt);
  return parts.some((p) => data.some((d) => Math.abs(d - p.answer) <= tolerance(p)));
}

function cleanPart<T extends Part>(p: T): T {
  const tol = tolerance(p);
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

/** Aceeași problemă apare în lecție și în testul capitolului: o pregătim pe loc, o singură dată. */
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
    // același seed trece prin aceiași pași, deci un link cu număr dă mereu aceeași problemă
    gen.make = (rng) => {
      let q = make(rng);
      // prima alegere fără coincidențe între greșeli: o păstrăm dacă răspunsul din enunț nu se poate ocoli
      let spare: Question | undefined;
      for (let i = 1; i <= TRIES; i++) {
        if (!clashes(q)) {
          if (!echoes(q)) return cleanQuestion(q);
          spare ??= q;
        }
        if (i < TRIES) q = make(rng);
      }
      return cleanQuestion(spare ?? q);
    };
  }
  return c;
}
