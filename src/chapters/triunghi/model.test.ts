// Capitolul Triunghiul, după modelul Trapezului: toate elementele, explicații în straturi, calcule verificate.
import { describe, it, expect } from 'vitest';
import { triunghi } from './index';
import { TRIUNGHI_GLOSSARY } from './glossary';
import { TRIUNGHI_EXTRAS } from './extras';
import * as popups from './popups';
import { ladderMiddle, diagonal, sailArea, hangerAngle } from './scenes';
import { INTRO_TRI_STEPS } from './lessons/intro';
import { chains } from '../text-math';
import { makeRng } from '../../core/rng';
import { wordCount, SHORT_MAX_WORDS, glossEntry } from '../../core/glossary';
import { pt } from '../../core/geometry';
import '../registry';

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

describe('triunghi: cele 9 elemente la fiecare lecție', () => {
  for (const l of triunghi.lessons) {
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
      const x = TRIUNGHI_EXTRAS[l.id];
      expect(l.example!.why).toHaveLength(l.example!.steps.length);
      expect(x.proofWhy!.length).toBeGreaterThanOrEqual(5);
      for (const w of [...x.exampleWhy!, ...x.proofWhy!]) {
        expect(wordCount(w), w).toBeLessThanOrEqual(SHORT_MAX_WORDS);
        expect(/[şţŞŢ—–]/.test(w), w).toBe(false);
      }
    });
  }
});

describe('triunghi: calculele din texte', () => {
  it('„cum e corect” și „unde apare asta” au rezultate exacte', () => {
    let found = 0;
    for (const l of triunghi.lessons)
      for (const text of [...l.pitfalls!.map((p) => p.right), l.life!])
        for (const c of chains(text)) {
          found++;
          for (const v of c.values) expect(v, `${l.id}: ${c.text}`).toBeCloseTo(c.values[0], 9);
        }
    expect(found).toBeGreaterThanOrEqual(12);
  });
});

describe('triunghi: explicații în straturi', () => {
  it('fiecare termen are „Pe larg” cu numere și „Nu am înțeles”', () => {
    for (const e of TRIUNGHI_GLOSSARY) {
      expect(e.long && /\d/.test(e.long), `${e.id}: pe larg cu numere`).toBeTruthy();
      expect(e.alt, `${e.id}: nu am înțeles`).toBeTruthy();
    }
  });

  it('explicațiile de pe desen au straturile și valorile de acum', () => {
    const p = { A: pt(80, 230), B: pt(320, 230), C: pt(80, 70) };
    const all = [
      popups.popLatura(p, 'A', 'B', 'C'),
      popups.popLaturaEgala(p, 'A', 'B'),
      popups.popBaza(p),
      popups.popIpotenuza(p),
      popups.popCateta(p, 'B'),
      popups.popCateta(p, 'C'),
      popups.popMediana(p),
      popups.popBazaArie(p),
      popups.popInaltime(p),
      popups.popBisectoare(p),
    ];
    for (const e of all) {
      expect(wordCount(e.short), e.title).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      expect(e.live, e.title).toContain('Acum');
      expect(e.long && /\d/.test(e.long), e.title).toBeTruthy();
      expect(e.alt, e.title).toBeTruthy();
      expect(/NaN|undefined|= ≈|[şţŞŢ—–]/.test(JSON.stringify(e)), e.title).toBe(false);
    }
  });
});

describe('triunghi: prima lecție', () => {
  const lesson = triunghi.lessons[0];
  const nums = (html: string) => [...plain(html).matchAll(/\d+/g)].map((m) => Number(m[0]));
  const solve: Record<string, (n: number[]) => number> = {
    'tr-in-perimetru': ([base, leg]) => 2 * leg + base,
    'tr-in-echilateral': ([p]) => p / 3,
    // cea mai mare lungime întreagă strict mai mică decât suma
    'tr-in-a-treia': ([a, b]) => a + b - 1,
  };
  for (const g of lesson.exercises!) {
    it(`${g.id}: răspunsul iese și calculat separat, iar figura există`, () => {
      for (let s = 1; s <= 500; s++) {
        const q = g.make(makeRng(s * 37));
        if (q.type !== 'numeric') throw new Error('numeric');
        const n = nums(q.prompt);
        expect(q.answer, q.prompt).toBe(solve[g.id](n));
        if (g.id === 'tr-in-perimetru') expect(2 * n[1], q.prompt).toBeGreaterThan(n[0]);
        for (const m of q.mistakes) expect(m.value).not.toBe(q.answer);
      }
    });
  }
  it('întrebarea cu lungimi: exact un set formează un triunghi', () => {
    const g = lesson.quiz!.find((x) => x.id === 'tr-in-q-exista')!;
    for (let s = 1; s <= 500; s++) {
      const q = g.make(makeRng(s));
      if (q.type !== 'choice') throw new Error('choice');
      for (const o of q.options) {
        const [a, b, c] = nums(o.text).sort((x, y) => x - y);
        expect(a + b > c, o.text).toBe(!!o.correct);
      }
    }
  });
  it('întrebările de clasificare dau un singur răspuns corect, potrivit cu numerele', () => {
    const sides = lesson.quiz!.find((x) => x.id === 'tr-in-q-laturi')!;
    const angles = lesson.quiz!.find((x) => x.id === 'tr-in-q-unghiuri')!;
    for (let s = 1; s <= 500; s++) {
      const a = sides.make(makeRng(s));
      const b = angles.make(makeRng(s));
      if (a.type !== 'choice' || b.type !== 'choice') throw new Error('choice');
      const l = nums(a.prompt);
      const equal = new Set(l).size;
      expect(a.options.find((o) => o.correct)!.text).toBe(equal === 1 ? 'echilateral' : equal === 2 ? 'isoscel' : 'oarecare');
      const u = nums(b.prompt);
      expect(u.reduce((x, y) => x + y, 0), b.prompt).toBe(180);
      const max = Math.max(...u);
      expect(b.options.find((o) => o.correct)!.text, b.prompt).toBe(max === 90 ? 'dreptunghic' : max > 90 ? 'obtuzunghic' : 'ascuțitunghic');
      expect(Math.min(...u)).toBeGreaterThan(0);
    }
  });
  it('problema rezolvată: 5, 5, 8 chiar e obtuzunghic', () => {
    expect(8 * 8).toBeGreaterThan(5 * 5 + 5 * 5);
    expect(plain(lesson.example!.problem)).toContain('106°');
    expect(INTRO_TRI_STEPS).toHaveLength(5);
  });
});

describe('triunghi: scenele din viața reală', () => {
  it('mijlocul scării stă mereu la jumătate din lungime de colț', () => {
    for (let foot = 8; foot <= 38; foot++) expect(ladderMiddle(40, foot)).toBeCloseTo(20, 9);
  });
  it('diagonala, vela și umerașul', () => {
    expect(diagonal(80, 60)).toBe(100);
    expect(sailArea(3, 5)).toBe(7.5);
    expect(hangerAngle(10, 10)).toBeCloseTo(60, 9);
    for (let arm = 22; arm <= 30; arm++) for (let bar = 24; bar <= 42; bar++) expect(Number.isFinite(hangerAngle(arm, bar))).toBe(true);
  });
});
