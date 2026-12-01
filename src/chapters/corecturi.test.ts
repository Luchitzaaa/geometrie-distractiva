// Greșeli găsite la revizuirea conținutului: să nu se întoarcă.
/// <reference types="vite/client" />
import { describe, it, expect } from 'vitest';
import { chapters } from './registry';
import { approx, isExact } from '../core/format';

const sources = import.meta.glob('./**/lessons/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('corecturi de conținut', () => {
  it('radicalul e definit ca număr pozitiv sau zero', () => {
    const l = chapters.find((c) => c.id === 'numere-reale')!.lessons.find((x) => x.id === 'scoaterea-factorilor')!;
    expect(l.statement.replace(/<[^>]+>/g, '')).toContain('e numărul pozitiv sau zero care ridicat la pătrat');
    for (const [file, code] of Object.entries(sources)) expect(code, file).not.toMatch(/e numărul care ridicat la pătrat/);
  });
  it('notele de capitol nu trimit la lecții care nu există', () => {
    for (const c of chapters) {
      const first = c.lessons[0].kind === 'intro' ? 0 : 1;
      for (const n of c.notes ?? [])
        for (const m of n.text.matchAll(/Lecți(?:a|ile) (\d+)(?:-(\d+))?/g))
          for (const k of [m[1], m[2]].filter(Boolean).map(Number)) {
            expect(k, `${c.id}: ${n.text}`).toBeGreaterThanOrEqual(first);
            expect(k, `${c.id}: ${n.text}`).toBeLessThan(first + c.lessons.length);
          }
    }
  });
  it('calculele din problemele rezolvate nu se lipesc de textul din jur', () => {
    for (const c of chapters)
      for (const l of c.lessons)
        for (const step of l.example?.steps ?? []) {
          expect(step, `${c.id}/${l.id}`).not.toMatch(/[^\s>]<span class="calc"/);
          // textul pur, fără etichete: după un calcul vine un spațiu sau un semn, nu direct alt cuvânt
          const text = step.replace(/<span class="calc">/g, '\u0001').replace(/<[^>]+>/g, '');
          expect(text, `${c.id}/${l.id}`).not.toMatch(/[^\s]\u0001/);
        }
    const hex = chapters.find((c) => c.id === 'cerc')!.lessons.find((l) => l.id === 'poligoane-regulate')!;
    expect(hex.example!.steps[0].replace(/<[^>]+>/g, '')).toMatch(/cm\s+P/);
  });
  it('„≈” apare numai la numere rotunjite', () => {
    expect(approx(4)).toBe('4');
    expect(approx(Math.sqrt(16))).toBe('4');
    expect(approx(4 * Math.tan(Math.PI / 4))).toBe('4');
    expect(approx(Math.sqrt(21))).toBe('≈ 4,58');
    expect(approx(Math.sqrt(25) * 100, 0)).toBe('500');
    expect(approx(Math.sqrt(52) * 100, 0)).toBe('≈ 721');
    expect(isExact(2.5)).toBe(true);
    expect(isExact(1 / 3)).toBe(false);
  });
});
