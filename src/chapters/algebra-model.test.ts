// Capitolele de algebră, după modelul Trapezului: toate elementele la fiecare lecție, calcule verificate.
import { describe, it, expect } from 'vitest';
import { chapters } from './registry';
import { chains } from './text-math';
import { makeRng } from '../core/rng';
import { wordCount, SHORT_MAX_WORDS, glossEntry } from '../core/glossary';

for (const id of ['numere-reale', 'ecuatii', 'date']) {
  const chapter = chapters.find((c) => c.id === id)!;
  describe(`${id}: cele 9 elemente la fiecare lecție`, () => {
    for (const l of chapter.lessons) {
      it(l.id, () => {
        expect(l.statement, 'enunț').toBeTruthy();
        expect(l.explore, 'vizual interactiv').toBeTruthy();
        expect(l.proof, 'de ce e adevărat').toBeTruthy();
        expect(l.example, 'problemă rezolvată').toBeTruthy();
        expect(l.example!.why, 'de ce la fiecare pas').toHaveLength(l.example!.steps.length);
        expect(l.pitfalls?.length ?? 0, 'greșeli frecvente').toBeGreaterThanOrEqual(2);
        expect(l.pitfalls!.length).toBeLessThanOrEqual(3);
        expect(l.exercises?.length, 'exerciții').toBe(3);
        for (const g of l.exercises!) expect(g.make(makeRng(1)).hints.length, g.id).toBeGreaterThanOrEqual(2);
        expect(l.quiz?.length ?? 0, 'mini-quiz').toBeGreaterThanOrEqual(3);
        expect(l.life, 'unde apare asta').toBeTruthy();
        expect((l.links?.needs?.length ?? 0) + (l.links?.next?.length ?? 0), 'legături').toBeGreaterThan(0);
        expect(l.statement, 'termeni apăsabili').toContain('data-g=');
        for (const m of l.statement.matchAll(/data-g="([^"]+)"/g)) expect(glossEntry(m[1]), m[1]).toBeTruthy();
      });

      it(`${l.id}: nicio greșeală tipică nu coincide cu răspunsul`, () => {
        for (const g of [...l.exercises!, ...l.quiz!])
          for (let s = 1; s <= 500; s++) {
            const q = g.make(makeRng(s * 13));
            if (q.type !== 'numeric') continue;
            for (const m of q.mistakes) expect(m.value, `${g.id}: ${q.prompt}`).not.toBe(q.answer);
          }
      });
    }

    it('termenii au „Pe larg” cu numere, „Nu am înțeles” și un „Pe scurt” scurt', () => {
      for (const e of chapter.glossary ?? []) {
        expect(e.long && /\d/.test(e.long), `${e.id}: pe larg cu numere`).toBeTruthy();
        expect(e.alt, `${e.id}: nu am înțeles`).toBeTruthy();
        expect(wordCount(e.short), e.id).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      }
    });
  });
}

describe('algebră: calculele din greșelile rescrise', () => {
  it('„cum e corect” la reprezentarea datelor are rezultate exacte', () => {
    let found = 0;
    for (const l of chapters.find((c) => c.id === 'date')!.lessons)
      for (const p of l.pitfalls!)
        for (const c of chains(p.right)) {
          found++;
          for (const v of c.values) expect(v, `${l.id}: ${c.text}`).toBeCloseTo(c.values[0], 9);
        }
    expect(found).toBeGreaterThanOrEqual(3);
  });
});
