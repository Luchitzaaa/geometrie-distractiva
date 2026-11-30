// Capitolul Asemănare, după modelul Trapezului: toate elementele, explicații în straturi, calcule verificate.
import { describe, it, expect } from 'vitest';
import { asemanare, ASEMANARE_GLOSSARY } from './index';
import { cutStart } from './kit';
import * as popups from './popups';
import { chains } from '../text-math';
import { makeRng } from '../../core/rng';
import { wordCount, SHORT_MAX_WORDS, glossEntry } from '../../core/glossary';
import { pt } from '../../core/geometry';
import '../registry';

describe('asemănare: cele 9 elemente la fiecare lecție', () => {
  for (const l of asemanare.lessons) {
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
      expect(l.example!.why).toHaveLength(l.example!.steps.length);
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

describe('asemănare: calculele din texte', () => {
  it('„cum e corect” și „unde apare asta” au rezultate exacte', () => {
    let found = 0;
    for (const l of asemanare.lessons)
      for (const text of [...l.pitfalls!.map((p) => p.right), l.life!])
        for (const c of chains(text)) {
          found++;
          for (const v of c.values) expect(v, `${l.id}: ${c.text}`).toBeCloseTo(c.values[0], 9);
        }
    expect(found).toBeGreaterThanOrEqual(9);
  });
});

describe('asemănare: explicații în straturi', () => {
  it('fiecare termen are „Pe larg” cu numere și „Nu am înțeles”', () => {
    for (const e of ASEMANARE_GLOSSARY) {
      expect(e.long && /\d/.test(e.long), `${e.id}: pe larg cu numere`).toBeTruthy();
      expect(wordCount(e.short), e.id).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      expect(e.alt, `${e.id}: nu am înțeles`).toBeTruthy();
    }
  });

  it('explicațiile de pe desen au straturile și valorile de acum', () => {
    const units = { A: pt(60, 60), B: pt(180, 60), C: pt(60, 130), D: pt(240, 130) };
    const cut = cutStart(0.4);
    const skew = cutStart(0.4, 0.6);
    const all = [popups.popSegmentUnitati(units, 'A'), popups.popSegmentUnitati(units, 'C'), popups.popBucata(cut, 'A', 'M'), popups.popBucata(cut, 'N', 'C'), popups.popSegmentMN(cut), popups.popSegmentMN(skew), popups.popLaturaBC(cut)];
    for (const e of all) {
      expect(wordCount(e.short), e.title).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      expect(e.live, e.title).toContain('Acum');
      expect(e.long && /\d/.test(e.long), e.title).toBeTruthy();
      expect(e.alt, e.title).toBeTruthy();
      expect(/NaN|undefined|= ≈|[şţŞŢ—–]/.test(JSON.stringify(e)), e.title).toBe(false);
    }
    expect(all[0].long).toContain('6 : 9');
    expect(popups.popSegmentMN(cut).short).toContain('paralel cu BC');
    expect(popups.popSegmentMN(skew).short).toContain('nu este paralel');
  });
});
