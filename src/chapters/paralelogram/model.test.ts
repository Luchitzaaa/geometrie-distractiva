// Capitolul Paralelogramul, după modelul Trapezului: toate elementele, explicații în straturi, calcule verificate.
import { describe, it, expect } from 'vitest';
import { paralelogram } from './index';
import { PARALELOGRAM_GLOSSARY } from './glossary';
import { PARALELOGRAM_EXTRAS } from './extras';
import * as popups from './popups';
import { armAngles, gateDiagonal, beam, spotArea } from './scenes';
import { chains } from '../text-math';
import { makeRng } from '../../core/rng';
import { wordCount, SHORT_MAX_WORDS, glossEntry } from '../../core/glossary';
import { pt } from '../../core/geometry';
import '../registry';

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

describe('paralelogram: cele 9 elemente la fiecare lecție', () => {
  for (const l of paralelogram.lessons) {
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
      // demonstrația se desenează doar în browser; la centrul de greutate „de ce?” e în lecție (verificat acolo)
      const proofWhy = PARALELOGRAM_EXTRAS[l.id].proofWhy;
      if (l.id !== 'centrul-de-greutate') expect(proofWhy?.length ?? 0).toBeGreaterThanOrEqual(5);
      expect(l.example!.why).toHaveLength(l.example!.steps.length);
      for (const w of [...l.example!.why!, ...(proofWhy ?? [])] as string[]) {
        expect(wordCount(w), w).toBeLessThanOrEqual(SHORT_MAX_WORDS);
        expect(/[şţŞŢ—–]/.test(w), w).toBe(false);
      }
    });
  }
});

describe('paralelogram: calculele din texte', () => {
  it('„cum e corect” și „unde apare asta” au rezultate exacte', () => {
    let found = 0;
    for (const l of paralelogram.lessons)
      for (const text of [...l.pitfalls!.map((p) => p.right), l.life!])
        for (const c of chains(text)) {
          found++;
          for (const v of c.values) expect(v, `${l.id}: ${c.text}`).toBeCloseTo(c.values[0], 9);
        }
    expect(found).toBeGreaterThanOrEqual(12);
  });
});

describe('paralelogram: explicații în straturi', () => {
  it('fiecare termen are „Pe larg” cu numere sau comparație și „Nu am înțeles”', () => {
    for (const e of PARALELOGRAM_GLOSSARY) {
      expect(e.long && /\d/.test(e.long), `${e.id}: pe larg cu numere`).toBeTruthy();
      expect(e.alt, `${e.id}: nu am înțeles`).toBeTruthy();
    }
  });

  it('explicațiile de pe desen au straturile și valorile de acum', () => {
    const p = { A: pt(60, 230), B: pt(280, 230), C: pt(360, 80), D: pt(140, 80) };
    const all = [
      popups.popLatura(p, 'A', 'B', 'D', 'C'),
      popups.popDiagonala(p, 'A'),
      popups.popDiagonala(p, 'B'),
      popups.popLiniaMijlocie(p),
      popups.popAtreiaLatura(p),
      popups.popMedianaBM(p),
      popups.popBazaPar(p),
      popups.popInaltimePar(p),
      popups.popLaturaOblica(p),
    ];
    for (const e of all) {
      expect(wordCount(e.short), e.title).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      expect(e.live, e.title).toContain('Acum');
      expect(e.long && /\d/.test(e.long), e.title).toBeTruthy();
      expect(e.alt, e.title).toBeTruthy();
      expect(/NaN|undefined|= ≈|[şţŞŢ—–]/.test(JSON.stringify(e)), e.title).toBe(false);
    }
    // AB = 220 px = 5,5 cm, DH = 150 px = 3,75 cm
    expect(popups.popInaltimePar(p).long).toContain('20,63');
  });
});

describe('paralelogram: prima lecție', () => {
  const lesson = paralelogram.lessons[0];
  const nums = (html: string) => [...plain(html).matchAll(/\d+/g)].map((m) => Number(m[0]));
  const solve: Record<string, (n: number[]) => number> = {
    'par-in-paralele': ([a]) => 180 - a,
    'par-in-al-patrulea': ([a, b, c]) => 360 - a - b - c,
    'par-in-inaltime': ([, bc]) => bc,
  };
  for (const g of lesson.exercises!) {
    it(`${g.id}: răspunsul iese și calculat separat`, () => {
      for (let s = 1; s <= 500; s++) {
        const q = g.make(makeRng(s * 37));
        if (q.type !== 'numeric') throw new Error('numeric');
        expect(q.answer, q.prompt).toBe(solve[g.id](nums(q.prompt)));
        expect(q.answer).toBeGreaterThan(0);
        for (const m of q.mistakes) expect(m.value, q.prompt).not.toBe(q.answer);
      }
    });
  }
  it('la „care e paralelogram”, doar varianta corectă are toți vecinii suplementari', () => {
    const g = lesson.quiz!.find((x) => x.id === 'par-in-q-care')!;
    for (let s = 1; s <= 500; s++) {
      const q = g.make(makeRng(s));
      if (q.type !== 'choice') throw new Error('choice');
      for (const o of q.options) {
        const v = nums(o.text);
        expect(v.reduce((x, y) => x + y, 0), o.text).toBe(360);
        const isPar = v.every((x, i) => x + v[(i + 1) % 4] === 180);
        expect(isPar, o.text).toBe(!!o.correct);
      }
    }
  });
});

describe('paralelogram: scenele din viața reală', () => {
  it('brațul, poarta, grinda și locul de parcare', () => {
    for (let a = 30; a <= 150; a += 5) expect(armAngles(a)[0] + armAngles(a)[1]).toBe(180);
    expect(gateDiagonal(16, 12)).toBe(2);
    expect(beam(8)).toBe(4);
    expect(spotArea(2.5, 5)).toBe(12.5);
  });
});
