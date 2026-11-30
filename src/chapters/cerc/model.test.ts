// Capitolul Cercul, după modelul Trapezului: toate elementele, explicații în straturi, calcule verificate.
import { describe, it, expect } from 'vitest';
import { cerc } from './index';
import { CERC_GLOSSARY } from './glossary';
import { CERC_EXTRAS } from './extras';
import * as popups from './popups';
import { clockAngle, viewAngle, wheelDistance } from './scenes';
import { chains } from '../text-math';
import { makeRng } from '../../core/rng';
import { wordCount, SHORT_MAX_WORDS, glossEntry } from '../../core/glossary';
import { pt } from '../../core/geometry';
import '../registry';

describe('cerc: cele 9 elemente la fiecare lecție', () => {
  for (const l of cerc.lessons) {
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
      const x = CERC_EXTRAS[l.id];
      expect(l.example!.why).toHaveLength(l.example!.steps.length);
      expect(x.proofWhy!.length).toBeGreaterThanOrEqual(4);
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
          for (const m of q.mistakes) expect(m.value, `${g.id}: ${q.prompt} / ${m.msg}`).not.toBe(q.answer);
        }
    });
  }
});

describe('cerc: calculele din texte', () => {
  it('„cum e corect” și „unde apare asta” au rezultate exacte', () => {
    let found = 0;
    for (const l of cerc.lessons)
      for (const text of [...l.pitfalls!.map((p) => p.right), l.life!])
        for (const c of chains(text)) {
          found++;
          for (const v of c.values) expect(v, `${l.id}: ${c.text}`).toBeCloseTo(c.values[0], 9);
        }
    expect(found).toBeGreaterThanOrEqual(12);
  });
});

describe('cerc: explicații în straturi', () => {
  it('fiecare termen are „Pe larg” cu numere și „Nu am înțeles”', () => {
    for (const e of CERC_GLOSSARY) {
      expect(e.long && /\d/.test(e.long), `${e.id}: pe larg cu numere`).toBeTruthy();
      expect(wordCount(e.short), e.id).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      expect(e.alt, `${e.id}: nu am înțeles`).toBeTruthy();
    }
  });

  it('explicațiile de pe desen au straturile și valorile de acum', () => {
    // O în (200, 140), puncte pe cercul de rază 100 (2,5 cm)
    const p = { O: pt(200, 140), A: pt(120, 200), B: pt(280, 200), P: pt(200, 40), T: pt(200, 240) };
    const all = [
      popups.popRaza(p, 'A'),
      popups.popCoarda(p),
      popups.popDistanta(p),
      popups.popLaturaInscris(p, 'A'),
      popups.popLaturaInscris(p, 'B'),
      popups.popTangenta(p),
      popups.popLaturaPoligon(6, 2.5, 2.5),
    ];
    for (const e of all) {
      expect(wordCount(e.short), e.title).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      expect(e.live, e.title).toContain('Acum');
      expect(e.long && /\d/.test(e.long), e.title).toBeTruthy();
      expect(e.alt, e.title).toBeTruthy();
      expect(/NaN|undefined|= ≈|[şţŞŢ—–]/.test(JSON.stringify(e)), e.title).toBe(false);
    }
    // coarda AB: 160 px = 4 cm; distanța de la centru: 60 px = 1,5 cm
    expect(all[1].long).toContain('4 cm');
    expect(all[2].long).toContain('1,5 cm');
  });
});

describe('cerc: scenele din viața reală', () => {
  it('ceasul, poarta și roata', () => {
    expect(clockAngle(3)).toBe(90);
    expect(clockAngle(6)).toBe(180);
    expect(clockAngle(11)).toBe(30);
    expect(viewAngle(60)).toBe(30);
    expect(wheelDistance(30, 1)).toBeCloseTo(188.4956, 3);
  });
  it('de pe arcul mare, unghiul spre doi stâlpi e jumătate din cel din centru', () => {
    const on = (d: number) => [90 * Math.cos((d * Math.PI) / 180), 90 * Math.sin((d * Math.PI) / 180)];
    const [a, b] = [on(240), on(300)];
    for (let d = -30; d <= 210; d += 10) {
      const q = on(d);
      const u = [a[0] - q[0], a[1] - q[1]];
      const v = [b[0] - q[0], b[1] - q[1]];
      const angle = (Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180) / Math.PI;
      expect(angle, `P la ${d}°`).toBeCloseTo(viewAngle(60), 6);
    }
  });
});
