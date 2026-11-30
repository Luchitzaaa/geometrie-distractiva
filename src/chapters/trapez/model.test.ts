// Capitolul model: fiecare lecție are toate elementele, explicațiile au straturile lor,
// iar calculele scrise de mână în texte ies corect.
import { describe, it, expect } from 'vitest';
import { trapez } from './index';
import { TRAPEZ_GLOSSARY } from './glossary';
import * as popups from './popups';
import { measure } from './model';
import { INTRO_STEPS } from './lessons/intro';
import { makeRng } from '../../core/rng';
import { wordCount, SHORT_MAX_WORDS } from '../../core/glossary';
import '../registry';

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/** Calculele de forma „(10 + 4) : 2 = 7” dintr-un text, cu rezultatul fiecărui membru. */
function chains(html: string): { text: string; values: number[] }[] {
  const part = String.raw`[\d(](?:[\d\s+−·:()²°]|,(?=\d))*`;
  const re = new RegExp(`${part}(?:=\\s*${part})+`, 'g');
  return [...plain(html).matchAll(re)].map(([text]) => ({
    text,
    values: text.split('=').map((side) => {
      const js = side.replace(/°/g, '').replace(/,/g, '.').replace(/²/g, '**2').replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/');
      return Function(`"use strict"; return (${js});`)() as number;
    }),
  }));
}

describe('trapez: cele 9 elemente la fiecare lecție', () => {
  for (const l of trapez.lessons) {
    it(l.id, () => {
      expect(l.statement, 'enunț').toBeTruthy();
      expect(l.explore, 'vizual interactiv').toBeTruthy();
      expect(l.proof, 'de ce e adevărat').toBeTruthy();
      expect(l.example, 'problemă rezolvată').toBeTruthy();
      expect(l.pitfalls?.length ?? 0, 'greșeli frecvente').toBeGreaterThanOrEqual(2);
      expect(l.pitfalls!.length).toBeLessThanOrEqual(4);
      expect(l.exercises?.length, 'exerciții').toBe(3);
      for (const g of l.exercises!) expect(g.make(makeRng(1)).hints.length, g.id).toBeGreaterThanOrEqual(2);
      expect(l.quiz?.length ?? 0, 'mini-quiz').toBeGreaterThanOrEqual(3);
      expect(l.life, 'unde apare asta').toBeTruthy();
      expect((l.links?.needs?.length ?? 0) + (l.links?.next?.length ?? 0), 'legături').toBeGreaterThan(0);
    });
  }

  it('lecția despre perimetru îl are în titlu, în enunț, în formulă și într-o secțiune', () => {
    const l = trapez.lessons.find((x) => x.id === 'aria-si-perimetrul')!;
    expect(l.title).toContain('perimetrul');
    expect(plain(l.statement)).toContain('Perimetrul');
    expect(l.formula).toContain('P = AB + BC + CD + DA');
    expect(l.extra?.map((e) => e.title)).toContain('Perimetrul');
  });
});

describe('trapez: calculele din texte', () => {
  it('„cum e corect” și „unde apare asta” au rezultate exacte', () => {
    let found = 0;
    for (const l of trapez.lessons) {
      for (const text of [...l.pitfalls!.map((p) => p.right), l.life!])
        for (const c of chains(text)) {
          found++;
          for (const v of c.values) expect(v, `${l.id}: ${c.text}`).toBeCloseTo(c.values[0], 9);
        }
    }
    expect(found).toBeGreaterThanOrEqual(20);
  });

  it('verificatorul prinde un calcul greșit', () => {
    const [c] = chains('Lm = (10 + 4) : 2 = 8 cm.');
    expect(c.values).toEqual([7, 8]);
  });
});

describe('trapez: explicații în straturi', () => {
  it('fiecare termen din glosar are „Pe larg” cu numere și „Nu am înțeles”', () => {
    for (const e of TRAPEZ_GLOSSARY) {
      expect(e.long, `${e.id}: pe larg`).toBeTruthy();
      expect(/\d/.test(e.long!), `${e.id}: pe larg fără numere`).toBe(true);
      expect(e.alt, `${e.id}: nu am înțeles`).toBeTruthy();
    }
  });

  it('explicațiile de pe desen au toate straturile și valorile de acum', () => {
    const m = measure({ kind: 'oarecare', yBot: 230, yTop: 80, ax: 40, bx: 340, cx: 270, dx: 110 });
    for (const [name, make] of Object.entries(popups)) {
      const e = make(m);
      expect(wordCount(e.short), name).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      expect(e.live, name).toContain('Acum');
      expect(e.long && /\d/.test(e.long), name).toBeTruthy();
      expect(e.alt, name).toBeTruthy();
      expect(/NaN|undefined|[şţŞŢ—–]/.test(JSON.stringify(e)), name).toBe(false);
    }
  });
});

describe('prima lecție', () => {
  const lesson = trapez.lessons[0];
  const nums = (html: string) => [...plain(html).matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
  const solve: Record<string, (n: number[]) => number> = {
    // MN, NP, PQ, QM; bazele sunt MN și PQ
    'tz-care-baza': ([mn, , pq]) => Math.max(mn, pq),
    // de k ori, suma
    'tz-baze-din-suma': ([k, sum]) => (sum * k) / (k + 1),
    // perimetru, AB, CD, AD
    'tz-latura-lipsa': ([p, ab, cd, ad]) => p - ab - cd - ad,
  };
  for (const g of lesson.exercises!) {
    it(`${g.id}: răspunsul iese și calculat separat, din numerele enunțului`, () => {
      for (let s = 1; s <= 500; s++) {
        const q = g.make(makeRng(s * 31));
        if (q.type !== 'numeric') throw new Error('numeric');
        expect(q.answer, q.prompt).toBe(solve[g.id](nums(q.prompt)));
        expect(q.answer).toBeGreaterThan(0);
        for (const m of q.mistakes) expect(m.value, `${g.id}: greșeală egală cu răspunsul`).not.toBe(q.answer);
      }
    });
  }

  it('problema rezolvată descrie un trapez care există', () => {
    // AB = 12, CD = 6, AD = 5, BC = 7: laturile 5 și 7 cu diferența bazelor 6 formează un triunghi
    expect(nums(lesson.example!.answer)).toEqual([6, 7, 30]);
    expect(5 + 6).toBeGreaterThan(7);
    expect(5 + 7).toBeGreaterThan(6);
    expect(12 + 7 + 6 + 5).toBe(30);
  });

  it('demonstrația are un „de ce” pentru fiecare pas', () => {
    expect(lesson.example!.why).toHaveLength(lesson.example!.steps.length);
    expect(INTRO_STEPS).toHaveLength(5);
  });
});
