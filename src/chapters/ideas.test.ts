// „Explică-mi ideea” la quiz-urile din Paralelogram, Trapez, Cerc, Romb și Dreptunghi/Pătrat.
import { describe, it, expect } from 'vitest';
import { chapters } from './registry';
import { IDEAS } from './ideas';
import { makeRng } from '../core/rng';

const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
// Propoziții cerute exact așa de utilizator, cu 13 cuvinte (peste regula de 12): de decis dacă se scurtează.
const LONG_OK = new Set(['Fiecare latură a triunghiului mic e jumătate din latura paralelă a celui mare.']);
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);

describe('ideas: fiecare id aprobat există și are idea pe quiz sau exercițiu', () => {
  const found = new Set<string>();
  for (const c of chapters) {
    for (const l of c.lessons) {
      for (const g of [...(l.exercises ?? []), ...(l.quiz ?? [])]) {
        if (!IDEAS[g.id]) continue;
        found.add(g.id);
        it(`${c.id} / ${g.id}`, () => {
          for (let seed = 1; seed <= 10; seed++) {
            const q: any = g.make(makeRng(seed));
            if (q.type !== 'numeric' && q.type !== 'choice') continue;
            expect(q.idea, 'lipsește idea').toEqual(IDEAS[g.id]);
            for (const t of q.idea!) {
              expect(t).toBeTruthy();
              for (const s of sentences(t!)) expect(words(s), s).toBeLessThanOrEqual(LONG_OK.has(s) ? 13 : 12);
            }
          }
        });
      }
    }
  }
  it('toate id-urile din IDEAS sunt găsite într-un capitol', () => {
    expect(Object.keys(IDEAS).filter((i) => !found.has(i))).toEqual([]);
  });
});

// Figuri la Paralelogram (stabilite cu utilizatorul). Rămân fără figură: par-in-q-care, par-in-q-diagonale, par-in-q-trapez, par-in-q-special, par-q-adevarat, cg-q-ce.
const PAR_FIG = ['par-in-paralele','par-in-al-patrulea','par-in-inaltime','par-unghi-b','par-q-c','par-perimetru','par-q-p','par-latura','par-ao','par-bd','par-q-bd','par-p-aob','par-q-diag','lmt-mn','lmt-bc','lmt-q-bc','lmt-perimetru','lmt-q-paralel','cg-vf','cg-mediana','cg-gd','cg-q-raport','par-aria','par-aria-q','par-aria-h','par-aria-doua-h','par-aria-q-jumatate','par-aria-q-formula'];
const PAR_NOFIG = ['par-in-q-care','par-in-q-diagonale','par-in-q-trapez','par-in-q-special','par-q-adevarat','cg-q-ce'];
describe('paralelogram: figuri', () => {
  const par = chapters.find((c) => c.id === 'paralelogram')!;
  const gens = par.lessons.flatMap((l) => [...(l.exercises ?? []), ...(l.quiz ?? [])]);
  for (const id of [...PAR_FIG, ...PAR_NOFIG]) {
    it(id, () => {
      const g = gens.find((x) => x.id === id);
      expect(g, 'generatorul există').toBeTruthy();
      for (let seed = 1; seed <= 10; seed++) {
        const r: any = g!.make(makeRng(seed));
        const q = r.question ?? r;
        expect(typeof q.figure === 'function', `${id} figure`).toBe(PAR_FIG.includes(id));
      }
    });
  }
});
