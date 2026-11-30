// Acordul numeralului în toate problemele generate: „o dată” (nu „1 ori”), „39 de ani”, „14 picioare”.
import { describe, it, expect } from 'vitest';
import { makeRng } from '../core/rng';
import { cuNumar } from '../core/format';
import { chapters } from './registry';

const NOUNS = 'grade|unități|părți|segmente|paralele|elevi|ani|lei|note|bile|cutii|pătrate|plăci|metri|aruncări|picioare|capete|bancnote|elemente|perechi|bucăți|laturi|puncte|cărți|triunghiuri|numere|coloane|rânduri|bilete|ore|zile|ori';
const RE = new RegExp(`(?<![\\d,./])(\\d+) (de )?(${NOUNS})(?![a-zăâîșț])`, 'g');
const needsDe = (n: number) => n >= 20 && (n % 100 === 0 || n % 100 >= 20);

/** Greșelile de acord dintr-un text. Calculele („6 · 7 = 42 lei”) rămân cum se scriu la matematică. */
export function agreementErrors(html: string): string[] {
  const t = html.replace(/<[^>]+>/g, ' ').replace(/⁢/g, '').replace(/\s+/g, ' ');
  return [...t.matchAll(RE)].flatMap((m) => {
    const [whole, digits, de, noun] = m;
    const n = Number(digits);
    if (/[=·:−+] ?$/.test(t.slice(0, m.index))) return [];
    const bad = n === 1 || (noun !== 'ori' && !de && needsDe(n)) || (!!de && !needsDe(n));
    return bad ? [whole] : [];
  });
}

const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

describe('acordul numeralului', () => {
  it('funcția de scriere', () => {
    expect([1, 14, 19, 20, 39, 100, 101, 120].map((n) => cuNumar(n, 'ani'))).toEqual(['1 ani', '14 ani', '19 ani', '20 de ani', '39 de ani', '100 de ani', '101 ani', '120 de ani']);
  });
  it('testul prinde greșelile cunoscute', () => {
    expect(agreementErrors('Au 39 ani, 14 de picioare și a ieșit de 1 ori. Corect: 22 de lei, 6 · 7 = 42 lei.')).toEqual(['39 ani', '14 de picioare', '1 ori']);
  });
  it('nicio problemă generată nu le conține', () => {
    const found = new Map<string, string>();
    for (const c of chapters)
      for (const l of c.lessons) {
        const p = l.practice ?? {};
        for (const g of [...(l.exercises ?? []), ...(l.quiz ?? []), ...(p.findError ?? []), ...(p.multi ?? []), ...(p.draw ?? []), ...(p.exam ?? [])])
          for (let i = 0; i < 400; i++) {
            const bad = strings(g.make(makeRng(i * 7919 + 3))).flatMap(agreementErrors);
            if (bad.length) {
              found.set(g.id, bad[0]);
              break;
            }
          }
      }
    expect(Object.fromEntries(found)).toEqual({});
  }, 60_000);
});
