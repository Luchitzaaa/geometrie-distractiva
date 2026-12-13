// Formulele afișate cu MathML (nativ în browser, fără biblioteci și fără fonturi în plus).
import { parse, type Node } from './parse';

const row = (x: string) => `<mrow>${x}</mrow>`;
const mo = (x: string) => `<mo>${x}</mo>`;

function render(n: Node): string {
  switch (n.t) {
    case 'num':
      return `<mn>${n.text}</mn>`;
    case 'var':
      return `<mi>${n.name}</mi>`;
    case 'sqrt':
      return `<msqrt>${render(n.arg)}</msqrt>`;
    case 'paren':
      return row(mo('(') + render(n.arg) + mo(')'));
    case 'abs':
      return row(mo('|') + render(n.arg) + mo('|'));
    case 'neg':
      return row(mo('−') + render(n.arg));
    case 'pow':
      return `<msup>${row(render(n.base))}${n.exp < 0 ? row(mo('−') + `<mn>${-n.exp}</mn>`) : `<mn>${n.exp}</mn>`}</msup>`;
    case 'bin': {
      if (n.op === '/') {
        // la fracție, parantezele din jurul numărătorului și numitorului nu mai sunt necesare
        const bare = (x: Node) => render(x.t === 'paren' ? x.arg : x);
        return `<mfrac>${row(bare(n.a))}${row(bare(n.b))}</mfrac>`;
      }
      // 2√3 și ab se scriu lipite; între două numere punem punct
      const tight = n.op === '*' && !!n.implicit && n.b.t !== 'num';
      const sign = n.op === '+' ? mo('+') : n.op === '-' ? mo('−') : tight ? mo('&#x2062;') : mo('·');
      return row(render(n.a) + sign + render(n.b));
    }
  }
}

/**
 * O formulă din text scris simplu: `mm('√(a²·b) = a√b')`. Semnele de relație despart părțile.
 * Dacă o parte nu se poate citi, textul apare așa cum e (nu stricăm pagina).
 */
export function mm(src: string, opts: { block?: boolean } = {}): string {
  // „:” rămâne scris ca în caiet, nu devine linie de fracție
  const parts = src.split(/(=|≠|≈|<|>|≤|≥|:|±|;|∈|⊂)/);
  const body = parts
    .map((p, i) => {
      if (i % 2) return mo(p === '<' ? '&lt;' : p === '>' ? '&gt;' : p);
      if (!p.trim()) return '';
      try {
        return render(parse(p, { vars: true }));
      } catch {
        return `<mtext>${p.replace(/</g, '&lt;')}</mtext>`;
      }
    })
    .join('');
  return `<math${opts.block ? ' display="block"' : ''}>${row(body)}</math>`;
}
