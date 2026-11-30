// Capitolul Rombul, după modelul Trapezului: toate elementele, straturi, calcule verificate.
import { describe, it, expect } from 'vitest';
import { romb } from './index';
import { ROMB_EXTRAS } from './extras';
import * as popups from './popups';
import { rhomb } from './kit';
import { kiteString, kitePaper } from './scenes';
import { chains } from '../text-math';
import { makeRng } from '../../core/rng';
import { wordCount, SHORT_MAX_WORDS, glossEntry } from '../../core/glossary';
import '../registry';

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const nums = (html: string) => [...plain(html).matchAll(/\d+/g)].map((m) => Number(m[0]));

describe('romb: cele 9 elemente la fiecare lecție', () => {
  for (const l of romb.lessons) {
    it(l.id, () => {
      expect(l.statement, 'enunț').toBeTruthy();
      expect(l.explore, 'vizual interactiv').toBeTruthy();
      expect(l.proof, 'de ce e adevărat').toBeTruthy();
      expect(l.example, 'problemă rezolvată').toBeTruthy();
      expect(l.pitfalls?.length ?? 0, 'greșeli frecvente').toBeGreaterThanOrEqual(2);
      expect(l.pitfalls!.length).toBeLessThanOrEqual(3);
      expect(l.exercises?.length, 'exerciții').toBe(3);
      for (const g of l.exercises!) expect(g.make(makeRng(1)).hints.length, g.id).toBeGreaterThanOrEqual(2);
      expect(l.quiz?.length ?? 0, 'mini-quiz').toBeGreaterThanOrEqual(3);
      expect(l.life, 'unde apare asta').toBeTruthy();
      expect((l.links?.needs?.length ?? 0) + (l.links?.next?.length ?? 0), 'legături').toBeGreaterThan(0);
      for (const m of l.statement.matchAll(/data-g="([^"]+)"/g)) expect(glossEntry(m[1]), m[1]).toBeTruthy();
      expect(l.statement, 'termeni apăsabili').toContain('data-g=');
    });

    it(`${l.id}: câte un „de ce?” scurt la fiecare pas`, () => {
      const x = ROMB_EXTRAS[l.id];
      expect(l.example!.why).toHaveLength(l.example!.steps.length);
      expect(x.proofWhy!.length).toBeGreaterThanOrEqual(5);
      for (const w of [...x.exampleWhy!, ...x.proofWhy!]) {
        expect(wordCount(w), w).toBeLessThanOrEqual(SHORT_MAX_WORDS);
        expect(/[şţŞŢ—–]/.test(w), w).toBe(false);
      }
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
});

describe('romb: calculele din texte', () => {
  it('„cum e corect” și „unde apare asta” au rezultate exacte', () => {
    let found = 0;
    for (const l of romb.lessons)
      for (const text of [...l.pitfalls!.map((p) => p.right), l.life!])
        for (const c of chains(text)) {
          found++;
          for (const v of c.values) expect(v, `${l.id}: ${c.text}`).toBeCloseTo(c.values[0], 9);
        }
    expect(found).toBeGreaterThanOrEqual(6);
  });
});

describe('romb: explicații pe desen', () => {
  it('au straturile și valorile de acum', () => {
    const p = rhomb(160, 120);
    const all = [popups.popLaturaRomb(p, 'A', 'B'), popups.popDiagonalaRomb(p, 'A'), popups.popDiagonalaRomb(p, 'B'), popups.popDiagonalaArie(p, 'A'), popups.popDiagonalaArie(p, 'B')];
    for (const e of all) {
      expect(wordCount(e.short), e.title).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      expect(e.live, e.title).toContain('Acum');
      expect(e.long && /\d/.test(e.long), e.title).toBeTruthy();
      expect(e.alt, e.title).toBeTruthy();
      expect(/NaN|undefined|= ≈|[şţŞŢ—–]/.test(JSON.stringify(e)), e.title).toBe(false);
    }
    // semidiagonale de 4 cm și 3 cm: latura 5, aria 8 · 6 : 2
    expect(all[0].long).toContain('20 cm');
    expect(all[3].long).toBe('Aria este 8 · 6 : 2 = 24 cm².');
  });
});

describe('romb: prima lecție', () => {
  const lesson = romb.lessons[0];
  const solve: Record<string, (n: number[]) => number> = {
    'ro-in-latura': ([p]) => p / 4,
    'ro-in-perimetru': ([l]) => 4 * l,
    'ro-in-unghi': ([a]) => 180 - a,
  };
  for (const g of lesson.exercises!) {
    it(`${g.id}: răspunsul iese și calculat separat`, () => {
      for (let s = 1; s <= 500; s++) {
        const q = g.make(makeRng(s * 37));
        if (q.type !== 'numeric') throw new Error('numeric');
        expect(q.answer, q.prompt).toBe(solve[g.id](nums(q.prompt)));
        expect(Number.isInteger(q.answer) && q.answer > 0, q.prompt).toBe(true);
      }
    });
  }
});

describe('romb: scenele cu zmeul', () => {
  it('sfoara și hârtia', () => {
    expect(kiteString(60, 80)).toBe(200);
    expect(kitePaper(80, 60)).toBe(2400);
  });
});
