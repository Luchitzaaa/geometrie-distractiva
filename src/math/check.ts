// Verificarea unui răspuns exact: întâi egalitatea ca număr, apoi (dacă întrebarea o cere) forma în care e scris.
import type { ExprQuestion } from '../core/types';
import { readAnswer, readSet, valueOf, type Node } from './parse';
import { equals, splitSquare, MathError } from './exact';

export type ExprVerdict =
  | { status: 'empty' | 'invalid'; msg: string }
  | { status: 'correct' }
  /** Număr corect, dar scris într-o formă neterminată. */
  | { status: 'form'; msg: string }
  | { status: 'wrong'; msg: string };

const isInt = (n: Node): n is Extract<Node, { t: 'num' }> => n.t === 'num' && n.value.d === 1;
const strip = (n: Node): Node => (n.t === 'paren' ? strip(n.arg) : n);

/** Termenii unei sume, fără semnul din față. */
function terms(n: Node): Node[] {
  const x = strip(n);
  if (x.t === 'bin' && (x.op === '+' || x.op === '-')) return [...terms(x.a), ...terms(x.b)];
  if (x.t === 'neg') return terms(x.arg);
  return [x];
}

/** Ce mai e de făcut ca expresia să fie în forma cea mai simplă. `null` dacă e gata. */
export function simplestIssue(node: Node): string | null {
  const seen = new Set<number>();
  const list = terms(node);
  for (const term of list) {
    let num = term;
    let den = 1;
    if (term.t === 'bin' && term.op === '/') {
      const d = strip(term.b);
      if (!isInt(d)) return 'La numitor mai ai un radical sau un calcul. Acolo trebuie să rămână un număr natural.';
      num = strip(term.a);
      den = d.value.n;
    }
    let coef: number | undefined;
    let radicand = 1;
    const factors = num.t === 'bin' && num.op === '*' ? [strip(num.a), strip(num.b)] : [num];
    for (const raw of factors) {
      const f = raw.t === 'neg' ? strip(raw.arg) : raw;
      if (f.t === 'num') {
        if (f.value.d !== 1) {
          if (factors.length > 1 || den !== 1) return 'Scrie coeficientul ca fracție, fără virgulă.';
        }
        if (coef !== undefined) return 'Mai ai o înmulțire de făcut între numerele din față.';
        coef = f.value.n;
      } else if (f.t === 'sqrt') {
        const a = strip(f.arg);
        if (!isInt(a)) return 'Sub radical trebuie să rămână un singur număr natural.';
        if (radicand !== 1) return 'Mai poți înmulți radicalii între ei.';
        const { k } = splitSquare(a.value.n);
        if (a.value.n < 2 || k > 1) return `Mai poți scoate un factor de sub radical: ${a.value.n} are un pătrat perfect în el.`;
        radicand = a.value.n;
      } else return 'Mai poți face un calcul. Scrie rezultatul ca un număr înmulțit cu un radical.';
    }
    if (den !== 1 && gcd(coef ?? 1, den) !== 1) return 'Fracția se mai poate simplifica.';
    if (seen.has(radicand) && list.length > 1) return 'Poți aduna termenii care au același radical.';
    seen.add(radicand);
  }
  return null;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

export function formIssue(node: Node, form: ExprQuestion['form']): string | null {
  if (form === 'simplest') return simplestIssue(node);
  if (form === 'entire') {
    let n = strip(node);
    if (n.t === 'neg') n = strip(n.arg);
    if (n.t !== 'sqrt' || !isInt(strip(n.arg))) return 'Trebuie să rămână un singur radical, cu tot numărul sub el, fără nimic în față.';
  }
  return null;
}

const GENERIC = 'Nu e egal cu rezultatul. Refă calculul pas cu pas; poți cere un indiciu.';

/** Mai multe soluții (de exemplu x² = 9): contează mulțimea, nu ordinea în care sunt scrise. */
function checkSet(q: Pick<ExprQuestion, 'answer' | 'form' | 'mistakes'>, raw: string): ExprVerdict {
  const same = (a: { value: ReturnType<typeof valueOf> }[], b: { value: ReturnType<typeof valueOf> }[]) =>
    a.every((x) => b.some((y) => equals(x.value, y.value))) && b.every((y) => a.some((x) => equals(x.value, y.value)));
  let got;
  try {
    got = readSet(raw);
  } catch (e) {
    return { status: 'invalid', msg: e instanceof MathError ? e.message : 'Nu pot citi ce ai scris.' };
  }
  const want = readSet(q.answer);
  if (same(got, want)) {
    const issue = got.map((x) => formIssue(x.node, q.form ?? 'any')).find(Boolean);
    return issue ? { status: 'form', msg: `Soluțiile sunt corecte, dar nu sunt aduse la forma cerută. ${issue}` } : { status: 'correct' };
  }
  const known = q.mistakes.find((m) => same(got, readSet(m.expr)));
  if (known) return { status: 'wrong', msg: known.msg };
  if (got.every((x) => want.some((y) => equals(x.value, y.value)))) return { status: 'wrong', msg: 'Ai găsit o soluție, dar mai e una: și numărul opus, ridicat la pătrat, dă același rezultat.' };
  return { status: 'wrong', msg: GENERIC };
}

export function checkExpr(q: Pick<ExprQuestion, 'answer' | 'form' | 'mistakes'>, typed: string): ExprVerdict {
  if (!typed.trim()) return { status: 'empty', msg: 'Scrie un răspuns, apoi apasă „Verifică”.' };
  // elevul poate scrie unitatea de la lungimi și arii („2√3 cm”); în expresii nu există necunoscuta m
  const raw = typed.replace(/\s*(?:cm²|cm2|cm\^2|cm|m²|m2|m)\.?\s*$/i, '');
  if (q.answer.startsWith('±')) return checkSet(q, raw);
  let read;
  try {
    read = readAnswer(raw);
  } catch (e) {
    return { status: 'invalid', msg: e instanceof MathError ? e.message : 'Nu pot citi ce ai scris.' };
  }
  const target = valueOf(q.answer);
  if (equals(read.value, target)) {
    const issue = formIssue(read.node, q.form ?? 'any');
    return issue ? { status: 'form', msg: `Numărul e corect, dar nu e adus la forma cerută. ${issue}` } : { status: 'correct' };
  }
  const known = q.mistakes.find((m) => equals(read.value, valueOf(m.expr)));
  return {
    status: 'wrong',
    msg: known?.msg ?? GENERIC,
  };
}
