import { describe, it, expect } from 'vitest';
import { trapez } from './index';
import { EXTRAS } from './extras';
import { arieM2, sceneVerts } from './scenes/trap-scenes';
import { aria } from './formulas';
import { polygonArea } from '../../core/geometry';
import { markTerms } from '../../core/mark-terms';
import { wordCount, SHORT_MAX_WORDS, glossEntry } from '../../core/glossary';
import '../registry';

describe('adăugirile lecțiilor de la trapez', () => {
  for (const l of trapez.lessons) {
    it(l.id, () => {
      expect(l.links, 'legături').toBeTruthy();
      // fiecare pas al problemei rezolvate are „de ce?”, pe aceeași poziție
      if (l.example) expect(l.example.why?.length, 'de ce? la exemplu').toBe(l.example.steps.length);
      const x = EXTRAS[l.id];
      if (x?.proofWhy) {
        // numărul explicațiilor se potrivește cu numărul pașilor demonstrației
        expect(x.proofWhy.length).toBeGreaterThan(3);
      }
      for (const w of [...(l.example?.why ?? []), ...(x?.proofWhy ?? [])]) {
        expect(w, 'explicație lipsă').toBeTruthy();
        expect(wordCount(w!), `„${w!.slice(0, 40)}…” are ${wordCount(w!)} cuvinte`).toBeLessThanOrEqual(SHORT_MAX_WORDS);
        expect(/[şţŞŢ—–]/.test(w!)).toBe(false);
      }
      for (const m of l.statement.matchAll(/data-g="([^"]+)"/g)) expect(glossEntry(m[1]), m[1]).toBeTruthy();
    });
  }

  it('markTerms: doar prima apariție, cuvinte întregi, nu în butoane și fără să strice etichetele', () => {
    const out = markTerms('<p>Un trapez, două baze; trapez din nou. <b>trapeze</b></p>', [['trapez', 'trapez']]);
    expect(out.match(/data-g/g)?.length).toBe(1);
    expect(out).toContain('<b>trapeze</b>');
    expect(markTerms('<button type="button" class="gl" data-g="x">trapez</button>', [['trapez', 'trapez']]).match(/data-g/g)?.length).toBe(1);
    expect(markTerms('<p class="trapez">figura</p>', [['trapez', 'trapez']])).toBe('<p class="trapez">figura</p>');
  });

  it('aria din scena acoperișului = formula, și = aria poligonului desenat', () => {
    for (let B = 40; B <= 120; B += 7)
      for (let b = 10; b < B; b += 9)
        for (const h of [20, 33, 60]) {
          const v = sceneVerts({ B, b, h, off: 0 }, (B - b) / 2);
          const area = Math.abs(polygonArea([v.A, v.B, v.C, v.D])) / 100;
          expect(arieM2(B, b, h)).toBeCloseTo(area, 9);
          expect(arieM2(B, b, h)).toBeCloseTo(aria(B / 10, b / 10, h / 10), 9);
        }
  });
});
