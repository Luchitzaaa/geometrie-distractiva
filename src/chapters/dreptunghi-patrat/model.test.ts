// Capitolul Dreptunghiul și pătratul, după modelul Trapezului: toate elementele, straturi, calcule verificate.
import { describe, it, expect } from 'vitest';
import { dreptunghiPatrat } from './index';
import { DREPTUNGHI_GLOSSARY } from './glossary';
import { DREPTUNGHI_EXTRAS } from './extras';
import * as popups from './popups';
import { frameDiagonals, shortcut } from './scenes';
import { chains } from '../text-math';
import { makeRng } from '../../core/rng';
import { wordCount, SHORT_MAX_WORDS, glossEntry } from '../../core/glossary';
import { pt } from '../../core/geometry';
import '../registry';

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const nums = (html: string) => [...plain(html).matchAll(/\d+/g)].map((m) => Number(m[0]));

describe('dreptunghi și pătrat: cele 9 elemente la fiecare lecție', () => {
  for (const l of dreptunghiPatrat.lessons) {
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
      const x = DREPTUNGHI_EXTRAS[l.id];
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

describe('dreptunghi și pătrat: calculele din texte', () => {
  it('„cum e corect” și „unde apare asta” au rezultate exacte', () => {
    let found = 0;
    for (const l of dreptunghiPatrat.lessons)
      for (const text of [...l.pitfalls!.map((p) => p.right), l.life!])
        for (const c of chains(text)) {
          found++;
          for (const v of c.values) expect(v, `${l.id}: ${c.text}`).toBeCloseTo(c.values[0], 9);
        }
    expect(found).toBeGreaterThanOrEqual(6);
  });
});

describe('dreptunghi și pătrat: explicații în straturi', () => {
  it('fiecare termen are „Pe larg” cu numere și „Nu am înțeles”', () => {
    for (const e of DREPTUNGHI_GLOSSARY) {
      expect(e.long && /\d/.test(e.long), `${e.id}: pe larg cu numere`).toBeTruthy();
      expect(e.alt, `${e.id}: nu am înțeles`).toBeTruthy();
    }
  });

  it('explicațiile de pe desen au straturile și valorile de acum', () => {
    const p = { A: pt(60, 230), B: pt(300, 230), C: pt(300, 90), D: pt(60, 90) };
    const all = [popups.popLaturaDr(p, 'A', 'B', 'C', 'D'), popups.popDiagonalaDr(p, 'A'), popups.popDiagonalaDr(p, 'B'), popups.popLaturaPatrat(p, 'A', 'B'), popups.popDiagonalaPatrat(p)];
    for (const e of all) {
      expect(wordCount(e.short), e.title).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      expect(e.live, e.title).toContain('Acum');
      expect(e.long && /\d/.test(e.long), e.title).toBeTruthy();
      expect(e.alt, e.title).toBeTruthy();
      expect(/NaN|undefined|= ≈|[şţŞŢ—–]/.test(JSON.stringify(e)), e.title).toBe(false);
    }
  });
});

describe('dreptunghi și pătrat: prima lecție', () => {
  const lesson = dreptunghiPatrat.lessons[0];
  const solve: Record<string, (n: number[]) => number> = {
    'dp-in-opusa': ([a]) => a,
    'dp-in-latura': ([p]) => p / 4,
    'dp-in-egal': ([s, a]) => (4 * s - 2 * a) / 2,
  };
  for (const g of lesson.exercises!) {
    it(`${g.id}: răspunsul iese și calculat separat`, () => {
      for (let s = 1; s <= 500; s++) {
        const q = g.make(makeRng(s * 37));
        if (q.type !== 'numeric') throw new Error('numeric');
        expect(q.answer, q.prompt).toBe(solve[g.id](nums(q.prompt)));
        expect(Number.isInteger(q.answer) && q.answer > 0, q.prompt).toBe(true);
        if (g.id === 'dp-in-egal') expect(q.answer, q.prompt).not.toBe(nums(q.prompt)[1]);
      }
    });
  }
});

describe('dreptunghi și pătrat: scenele din viața reală', () => {
  it('diagonalele ramei sunt egale doar la unghi drept', () => {
    for (let a = 70; a <= 110; a += 5) {
      const [p, q] = frameDiagonals(80, 60, a);
      if (a === 90) {
        expect(p).toBe(100);
        expect(q).toBe(100);
      } else expect(Math.abs(p - q)).toBeGreaterThan(1);
      // prima diagonală e cea din A: mai lungă la unghi ascuțit
      if (a < 90) expect(p).toBeGreaterThan(q);
    }
  });
  it('scurtătura prin teren', () => {
    const [d, e] = shortcut(10);
    expect(d).toBeCloseTo(Math.SQRT2 * 10, 9);
    expect(e).toBe(20);
  });
});
