// Aritmetică exactă cu fracții și radicali: un număr e o sumă de termeni q·√r,
// unde q e o fracție, iar r e un număr natural fără factori pătrați (r = 1 înseamnă termenul rațional).
// Nicio verificare nu folosește zecimale aproximative.

export interface Frac {
  n: number;
  d: number;
}

export class MathError extends Error {}

const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

const safe = (v: number): number => {
  if (!Number.isSafeInteger(v)) throw new MathError('Numărul e prea mare.');
  return v;
};

export function frac(n: number, d = 1): Frac {
  if (d === 0) throw new MathError('Nu se poate împărți la 0.');
  const g = gcd(n, d) || 1;
  const sign = d < 0 ? -1 : 1;
  return { n: safe((sign * n) / g) + 0, d: safe(Math.abs(d) / g) };
}

const fAdd = (a: Frac, b: Frac): Frac => frac(safe(a.n * b.d + b.n * a.d), safe(a.d * b.d));
const fMul = (a: Frac, b: Frac): Frac => frac(safe(a.n * b.n), safe(a.d * b.d));

/** n = k² · r, cu r fără factori pătrați. */
export function splitSquare(n: number): { k: number; r: number } {
  if (!Number.isSafeInteger(n) || n < 0) throw new MathError('Aici radicalul se calculează doar dintr-un număr natural.');
  if (n > 1e12) throw new MathError('Numărul e prea mare.');
  if (n === 0) return { k: 0, r: 1 };
  let k = 1;
  let r = n;
  for (let p = 2; p * p <= r; p++) {
    while (r % (p * p) === 0) {
      r /= p * p;
      k *= p;
    }
  }
  return { k, r };
}

/** Număr exact: radicand → coeficient. Fără termeni nuli. */
export type Surd = ReadonlyMap<number, Frac>;

function build(terms: Iterable<[number, Frac]>): Surd {
  const m = new Map<number, Frac>();
  for (const [r, q] of terms) {
    const cur = m.get(r);
    m.set(r, cur ? fAdd(cur, q) : q);
  }
  for (const [r, q] of m) if (q.n === 0) m.delete(r);
  return m;
}

export const rational = (n: number, d = 1): Surd => build([[1, frac(n, d)]]);
export const surd = (coef: number, radicand: number, den = 1): Surd => {
  const { k, r } = splitSquare(radicand);
  return build([[r, frac(safe(coef * k), den)]]);
};

export const add = (a: Surd, b: Surd): Surd => build([...a, ...b]);
export const neg = (a: Surd): Surd => build([...a].map(([r, q]) => [r, frac(-q.n, q.d)] as [number, Frac]));
export const sub = (a: Surd, b: Surd): Surd => add(a, neg(b));

export function mul(a: Surd, b: Surd): Surd {
  const out: [number, Frac][] = [];
  for (const [r1, q1] of a)
    for (const [r2, q2] of b) {
      const { k, r } = splitSquare(safe(r1 * r2));
      out.push([r, fMul(fMul(q1, q2), frac(k))]);
    }
  return build(out);
}

/** Inversul: merge pentru unul sau doi termeni (prin conjugată). */
export function inv(a: Surd): Surd {
  const t = [...a];
  if (t.length === 0) throw new MathError('Nu se poate împărți la 0.');
  if (t.length === 1) {
    const [r, q] = t[0];
    // 1 / (q√r) = √r / (q·r)
    return build([[r, frac(q.d, safe(q.n * r))]]);
  }
  if (t.length === 2) {
    const conj = build([t[0], [t[1][0], frac(-t[1][1].n, t[1][1].d)]]);
    const den = mul(a, conj);
    return mul(conj, inv(den));
  }
  throw new MathError('Împărțirea asta e prea complicată pentru aici.');
}
export const div = (a: Surd, b: Surd): Surd => mul(a, inv(b));

export function pow(a: Surd, e: number): Surd {
  if (!Number.isInteger(e) || Math.abs(e) > 12) throw new MathError('Exponentul trebuie să fie un număr întreg mic.');
  let out = rational(1);
  for (let i = 0; i < Math.abs(e); i++) out = mul(out, a);
  return e < 0 ? inv(out) : out;
}

/** Radicalul unui număr rațional pozitiv: √(p/q) = √(p·q) / q. */
export function sqrt(a: Surd): Surd {
  if (a.size === 0) return a;
  if (a.size > 1 || !a.has(1)) throw new MathError('Aici nu se lucrează cu radical sub radical.');
  const q = a.get(1)!;
  if (q.n < 0) throw new MathError('Nu există radical dintr-un număr negativ.');
  return surd(1, safe(q.n * q.d), q.d);
}

export function equals(a: Surd, b: Surd): boolean {
  if (a.size !== b.size) return false;
  for (const [r, q] of a) {
    const o = b.get(r);
    if (!o || o.n !== q.n || o.d !== q.d) return false;
  }
  return true;
}

/** Doar pentru desene și pentru comparat vizual; verificările folosesc equals. */
export const toNumber = (a: Surd): number => [...a].reduce((t, [r, q]) => t + (q.n / q.d) * Math.sqrt(r), 0);

/** Scrierea simplă, în forma pe care o poate citi parserul: „2√3”, „1/2 + 3√5/4”. */
export function show(a: Surd): string {
  if (a.size === 0) return '0';
  return [...a]
    .sort((x, y) => x[0] - y[0])
    .map(([r, q], i) => {
      const abs = Math.abs(q.n);
      const body = r === 1 ? `${abs}` : `${abs === 1 ? '' : abs}√${r}`;
      const full = q.d === 1 ? body : `${body}/${q.d}`;
      if (i === 0) return q.n < 0 ? `-${full}` : full;
      return `${q.n < 0 ? ' - ' : ' + '}${full}`;
    })
    .join('');
}
