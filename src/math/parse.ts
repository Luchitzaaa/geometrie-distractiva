// Parserul pentru expresiile scrise de elev (și pentru formulele din lecții):
// numere cu virgulă, + − · : /, paranteze, √, puteri, înmulțire subînțeleasă („2√3”).
import * as X from './exact';

export type Node =
  | { t: 'num'; text: string; value: X.Frac }
  | { t: 'var'; name: string }
  | { t: 'sqrt'; arg: Node }
  | { t: 'abs'; arg: Node }
  | { t: 'paren'; arg: Node }
  | { t: 'neg'; arg: Node }
  | { t: 'pow'; base: Node; exp: number }
  | { t: 'bin'; op: '+' | '-' | '*' | '/'; a: Node; b: Node; implicit?: boolean };

type Tok = { k: 'num' | 'var' | 'op' | 'sup'; v: string };

function lex(src: string, vars: boolean): Tok[] {
  const s = src.replace(/−|–/g, '-').replace(/[·×]/g, '*').replace(/:/g, '/').replace(/\\sqrt|sqrt|rad/gi, '√');
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) i++;
    else if (/\d/.test(c)) {
      const m = s.slice(i).match(/^\d+(?:[.,]\d+)?/)![0];
      out.push({ k: 'num', v: m });
      i += m.length;
    } else if ('+-*/()^√|'.includes(c)) {
      out.push({ k: 'op', v: c });
      i++;
    } else if (c === '²' || c === '³') {
      out.push({ k: 'sup', v: c === '²' ? '2' : '3' });
      i++;
    } else if (vars && /[a-zA-Z]/.test(c)) {
      out.push({ k: 'var', v: c });
      i++;
    } else throw new X.MathError(`Nu înțeleg semnul „${c}”.`);
  }
  return out;
}

const numNode = (text: string): Node => {
  const [int, dec = ''] = text.split(/[.,]/);
  return { t: 'num', text: text.replace('.', ','), value: X.frac(Number(int + dec), 10 ** dec.length) };
};

export function parse(src: string, opts: { vars?: boolean } = {}): Node {
  const toks = lex(src, !!opts.vars);
  if (toks.length > 120) throw new X.MathError('Expresia e prea lungă.');
  let i = 0;
  const peek = () => toks[i];
  const isOp = (v: string) => toks[i]?.k === 'op' && toks[i].v === v;
  const fail = () => new X.MathError('Expresia nu e completă sau are o greșeală de scriere.');

  const expr = (): Node => {
    let a = term();
    while (isOp('+') || isOp('-')) {
      const op = toks[i++].v as '+' | '-';
      a = { t: 'bin', op, a, b: term() };
    }
    return a;
  };
  const term = (): Node => {
    let a = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const op = toks[i++].v as '*' | '/';
        a = { t: 'bin', op, a, b: unary() };
      } else if (isOp('√') || isOp('(') || peek()?.k === 'var') {
        a = { t: 'bin', op: '*', a, b: unary(), implicit: true };
      } else return a;
    }
  };
  const unary = (): Node => {
    if (isOp('-')) {
      i++;
      return { t: 'neg', arg: unary() };
    }
    return power();
  };
  const power = (): Node => {
    let a = atom();
    for (;;) {
      if (peek()?.k === 'sup') a = { t: 'pow', base: a, exp: Number(toks[i++].v) };
      else if (isOp('^')) {
        i++;
        let sign = 1;
        if (isOp('-')) {
          i++;
          sign = -1;
        }
        if (peek()?.k !== 'num' || /[.,]/.test(peek().v)) throw fail();
        a = { t: 'pow', base: a, exp: sign * Number(toks[i++].v) };
      } else return a;
    }
  };
  const atom = (): Node => {
    const tk = peek();
    if (!tk) throw fail();
    if (tk.k === 'num') {
      i++;
      return numNode(tk.v);
    }
    if (tk.k === 'var') {
      i++;
      return { t: 'var', name: tk.v };
    }
    if (tk.v === '√') {
      i++;
      if (isOp('(')) {
        const p = atom() as Extract<Node, { t: 'paren' }>;
        return { t: 'sqrt', arg: p.arg };
      }
      // „√12”, „√a”: radicalul ia numărul (cu puterea lui) care urmează
      return { t: 'sqrt', arg: power() };
    }
    if (tk.v === '|') {
      i++;
      const arg = expr();
      if (!isOp('|')) throw fail();
      i++;
      return { t: 'abs', arg };
    }
    if (tk.v === '(') {
      i++;
      const arg = expr();
      if (!isOp(')')) throw fail();
      i++;
      return { t: 'paren', arg };
    }
    throw fail();
  };

  const root = expr();
  if (i !== toks.length) throw fail();
  return root;
}

export function evaluate(n: Node): X.Surd {
  switch (n.t) {
    case 'num':
      return X.rational(n.value.n, n.value.d);
    case 'var':
      throw new X.MathError('Răspunsul trebuie să fie un număr, fără litere.');
    case 'sqrt':
      return X.sqrt(evaluate(n.arg));
    case 'paren':
      return evaluate(n.arg);
    case 'abs': {
      const v = evaluate(n.arg);
      // semnul unui număr nenul cu radicali se vede sigur și din valoarea aproximativă
      return X.toNumber(v) < 0 ? X.neg(v) : v;
    }
    case 'neg':
      return X.neg(evaluate(n.arg));
    case 'pow':
      return X.pow(evaluate(n.base), n.exp);
    case 'bin': {
      const a = evaluate(n.a);
      const b = evaluate(n.b);
      return n.op === '+' ? X.add(a, b) : n.op === '-' ? X.sub(a, b) : n.op === '*' ? X.mul(a, b) : X.div(a, b);
    }
  }
}

/** Citește un răspuns: acceptă și „x = 3” sau „3 = x”. */
export function readAnswer(raw: string): { node: Node; value: X.Surd } {
  const src = raw.trim().replace(/^[a-z]\s*=\s*/i, '').replace(/\s*=\s*[a-z]$/i, '');
  const node = parse(src);
  return { node, value: evaluate(node) };
}

export const valueOf = (src: string): X.Surd => evaluate(parse(src));

/** Soluțiile scrise de elev sau cerute: „±3”, „3; -3”, „x = ±√5”. */
export function readSet(raw: string): { node: Node; value: X.Surd }[] {
  const name = /^[a-z]\s*=\s*/i;
  const src = raw.trim().replace(name, '');
  return src.split(';').flatMap((part) => {
    const p = part.trim().replace(name, '');
    if (!p.startsWith('±')) return [readAnswer(p)];
    const one = readAnswer(p.slice(1));
    return [one, { node: one.node, value: X.neg(one.value) }];
  });
}
