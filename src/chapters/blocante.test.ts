// Teste de regresie pentru bug-urile blocante găsite la audit (30.11).
import { describe, it, expect } from 'vitest';
import { makeRng } from '../core/rng';
import { checkNumeric } from '../core/quiz';
import { parseAnswer } from '../core/format';
import { checkExpr } from '../math/check';
import { chapters, findChapter } from './registry';
import { system } from './ecuatii/generators';

const SEEDS = Array.from({ length: 3000 }, (_, i) => i);
const plain = (s: string) => s.replace(/<[^>]+>/g, '').replace(/⁢/g, '').replace(/\s+/g, '');
const gen = (chapter: string, id: string) =>
  findChapter(chapter)!
    .lessons.flatMap((l) => [...(l.exercises ?? []), ...(l.quiz ?? []), ...(l.practice?.findError ?? [])])
    .find((g) => g.id === id)!;

describe('B1: triunghiul din exercițiul LUL există', () => {
  it('AB, AC și BC respectă inegalitatea triunghiului', () => {
    for (const s of SEEDS) {
      const q = gen('asemanare', 'cr-lul').make(makeRng(s));
      const t = plain(q.prompt);
      const [ab, ac, bc] = ['AB', 'AC', 'BC'].map((n) => Number(t.match(new RegExp(`${n}=(\\d+)`))![1]));
      const [x, y, z] = [ab, ac, bc].sort((a, b) => a - b);
      expect(x + y, `${s}: ${ab}, ${ac}, ${bc}`).toBeGreaterThan(z);
    }
  });
});

describe('B2: la reducere, pasul greșit chiar e greșit', () => {
  it('al doilea membru drept nu e 0, deci „8x = c₁” diferă de suma corectă', () => {
    for (const s of SEEDS) {
      const q = gen('ecuatii', 'red-fe').make(makeRng(s));
      if (q.type !== 'find-error') throw new Error('tip');
      const wrong = plain(q.steps[q.wrongIndex]).replace(/^Scrie/, '').replace(/\.$/, '');
      expect(plain(q.explain), `${s}: ${wrong}`).not.toContain(wrong);
    }
  });
  it('generatorul de sisteme rămâne cu soluție verificată', () => {
    for (const s of SEEDS) {
      const y = system(makeRng(s), 'reduction');
      expect(y.a1 * y.x + y.b1 * y.y).toBe(y.c1);
      expect(y.a2 * y.x + y.b2 * y.y).toBe(y.c2);
    }
  });
});

describe('B3: la egalități, pasul greșit nu nimerește soluția', () => {
  it('rezultatul scris greșit diferă de cel corect', () => {
    for (const s of SEEDS) {
      const q = gen('ecuatii', 'eg-fe').make(makeRng(s));
      if (q.type !== 'find-error') throw new Error('tip');
      const wrong = Number(q.steps[2].match(/(-?\d+)\.$/)![1]);
      const right = Number(plain(q.explain).match(/(\d+)$/)![1]);
      expect(wrong, `${s}: ${plain(q.prompt)}`).not.toBe(right);
    }
  });
});

describe('B5: răspunsul scris cu unitatea', () => {
  const q = (unit: string) => ({ answer: 30, unit, mistakes: [] });
  it('unitatea cerută e acceptată', () => {
    for (const [unit, typed] of [
      ['lei', '30 lei'],
      ['lei', '30 de lei'],
      ['m', '30 m'],
      ['m', '30m'],
      ['m²', '30 m²'],
      ['m²', '30 m2'],
      ['ani', '30 de ani'],
      ['cm', '30 cm'],
      ['cm²', '30 cm²'],
      ['°', '30°'],
      ['°', '30 de grade'],
      ['lei', '30'],
    ])
      expect(checkNumeric(q(unit), typed).status, `${typed} (${unit})`).toBe('correct');
  });
  it('altă unitate decât cea cerută primește o explicație, nu „corect”', () => {
    for (const [unit, typed] of [
      ['m', '30 cm'],
      ['lei', '30 m'],
      ['m²', '30 m'],
    ]) {
      const v = checkNumeric(q(unit), typed);
      expect(v.status, typed).toBe('invalid');
      expect(v.status === 'invalid' && v.msg).toContain(`se cere în ${unit}`);
    }
  });
  it('fiecare unitate folosită în aplicație se poate scrie lângă răspuns', () => {
    for (const c of chapters)
      for (const l of c.lessons)
        for (const g of [...(l.exercises ?? []), ...(l.quiz ?? []), ...(l.practice?.multi ?? []), ...(l.practice?.draw ?? [])])
          for (const s of [1, 2, 3, 4, 5]) {
            const x = g.make(makeRng(s));
            const parts = x.type === 'numeric' ? [x] : x.type === 'multi' ? x.parts : [];
            for (const p of parts) {
              if (!p.unit) continue;
              const typed = `${String(p.answer).replace('.', ',')} ${p.unit}`;
              expect(checkNumeric(p, typed).status, `${g.id}: „${typed}”`).toBe('correct');
            }
          }
  });
  it('fără unitate cunoscută, citirea rămâne ca înainte', () => {
    expect(parseAnswer('12 cm')).toBe(12);
    expect(parseAnswer('7,5')).toBe(7.5);
    expect(parseAnswer('30 lei')).toBeNull();
  });
  it('și la răspunsurile cu radicali', () => {
    const e = { answer: '2√3', form: 'simplest' as const, mistakes: [] };
    for (const typed of ['2√3', '2√3 cm', '2√3cm', '2√3 m', '2√3 cm²']) expect(checkExpr(e, typed).status, typed).toBe('correct');
  });
});

describe('B4: graficul din exercițiul cu diferența se poate citi', () => {
  it('toate valorile sunt între 1 și 12, câte un număr pe axă pentru fiecare', () => {
    for (const s of SEEDS) {
      const q = gen('date', 'tab-diferenta').make(makeRng(s));
      if (q.type !== 'numeric') throw new Error('tip');
      const ys = q.explain.match(/(\d+) − (\d+)/)!.slice(1).map(Number);
      expect(ys[0]).toBeLessThanOrEqual(12);
      expect(ys[1]).toBeGreaterThanOrEqual(1);
      expect(q.answer).toBe(ys[0] - ys[1]);
      expect(q.answer).toBeGreaterThan(0);
    }
  });
});
