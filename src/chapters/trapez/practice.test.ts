import { describe, it, expect } from 'vitest';
import { makeRng } from '../../core/rng';
import { isRound } from '../../core/format';
import { checkNumeric } from '../../core/quiz';
import { ALL_PRACTICE } from './practice';
import { trapez } from './index';

const SEEDS = Array.from({ length: 200 }, (_, i) => 31 + i * 6151);
const nums = (html: string) => [...html.replace(/<[^>]+>/g, ' ').matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));

describe('antrenamentul în plus', () => {
  const all = Object.values(ALL_PRACTICE);

  it('găsește greșeala: un singur pas greșit, un singur motiv bun, fiecare motiv greșit explicat', () => {
    for (const g of all.flatMap((p) => p.findError ?? [])) {
      for (const s of SEEDS) {
        const q = g.make(makeRng(s));
        if (q.type !== 'find-error') throw new Error(g.id);
        expect(q.wrongIndex).toBeGreaterThanOrEqual(0);
        expect(q.wrongIndex).toBeLessThan(q.steps.length);
        expect(q.reasons.filter((r) => r.correct).length).toBe(1);
        for (const r of q.reasons) if (!r.correct) expect(r.why, `${g.id}: ${r.text}`).toBeTruthy();
      }
    }
  });

  it('probleme în pași și fără desen: răspunsuri curate, greșeli recunoscute', () => {
    for (const g of all.flatMap((p) => [...(p.multi ?? []), ...(p.draw ?? [])])) {
      for (const s of SEEDS) {
        const q = g.make(makeRng(s));
        const parts = q.type === 'multi' ? q.parts : q.type === 'numeric' ? [q] : [];
        expect(parts.length, g.id).toBeGreaterThan(0);
        for (const p of parts) {
          expect(isRound(p.answer, 2), `${g.id}#${s}: ${p.answer}`).toBe(true);
          expect(checkNumeric(p, String(p.answer).replace('.', ',')).status).toBe('correct');
          for (const m of p.mistakes) {
            if (Math.abs(m.value - p.answer) <= 0.01) continue;
            expect(checkNumeric(p, String(Math.round(m.value * 100) / 100)).status, `${g.id}: ${m.msg}`).toBe('wrong');
          }
        }
      }
    }
  });

  it('problemele fără desen încap în atelier pe telefon (bazele de cel mult 8 cm)', () => {
    for (const g of all.flatMap((p) => p.draw ?? [])) {
      for (const s of SEEDS) {
        const q = g.make(makeRng(s));
        if (q.type !== 'numeric') throw new Error(g.id);
        expect(q.drawFirst).toBe(true);
        expect(Math.max(...nums(q.prompt).filter((x) => x !== 90))).toBeLessThanOrEqual(8);
      }
    }
  });

  it('stil EN: a) are 2 puncte, b) are 3, iar datele din „arată că” se potrivesc între ele', () => {
    for (const g of all.flatMap((p) => p.exam ?? [])) {
      for (const s of SEEDS) {
        const e = g.make(makeRng(s));
        const pts = e.parts.map((p) => p.barem.reduce((t, b) => t + b.points, 0));
        expect(pts, g.id).toEqual([2, 3]);
        const c = e.check;
        if (g.id === 'en-iso') {
          const p = (c.B - c.b) / 2;
          expect(p * p + c.h * c.h).toBeCloseTo(c.l * c.l, 9);
          expect(c.aria).toBeCloseTo(((c.B + c.b) * c.h) / 2, 9);
        }
        if (g.id === 'en-drept') {
          expect((c.B - c.b) ** 2 + c.h * c.h).toBeCloseTo(c.c * c.c, 9);
          expect(c.P).toBeCloseTo(c.B + c.b + c.c + c.h, 9);
          expect(c.Lm).toBeCloseTo((c.B + c.b) / 2, 9);
        }
        if (g.id === 'en-lm-ls') {
          expect(c.Lm).toBeCloseTo((c.B + c.b) / 2, 9);
          expect(c.Ls).toBeCloseTo((c.B - c.b) / 2, 9);
          expect(c.Ls).toBeGreaterThan(0);
        }
      }
    }
  });

  it('demonstrațiile de caiet au ipoteză, concluzie și pași, iar reciprocele sunt marcate', () => {
    const sp = trapez.lessons.flatMap((l) => l.schoolProofs ?? []);
    expect(sp.length).toBeGreaterThanOrEqual(8);
    for (const p of sp) {
      expect(p.ipoteza && p.concluzie).toBeTruthy();
      expect(p.pasi.length).toBeGreaterThanOrEqual(2);
      if (/[Rr]eciproca/.test(p.title)) expect(p.tag).toBe('reciprocă');
    }
  });
});
