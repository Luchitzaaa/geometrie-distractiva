// Verifică toate problemele generate din capitolele noi, pe sute de seturi de numere aleatoare.
// (Trapezul are testele lui, în trapez/content.test.ts și trapez/practice.test.ts.)
import { describe, it, expect } from 'vitest';
import { makeRng } from '../core/rng';
import { isRound } from '../core/format';
import { checkNumeric } from '../core/quiz';
import { checkExpr } from '../math/check';
import { chapters } from './registry';
import type { Question, Mistake } from '../core/types';

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 104729 + 7);

function checkPart(p: { answer: number; tolerance?: number; mistakes: Mistake[] }, where: string) {
  expect(Number.isFinite(p.answer), `${where}: răspuns nefinit`).toBe(true);
  expect(isRound(p.answer, 2), `${where}: răspuns „urât” ${p.answer}`).toBe(true);
  expect(p.answer, `${where}: răspuns negativ sau zero`).toBeGreaterThan(0);
  expect(checkNumeric(p, String(p.answer).replace('.', ',')).status, `${where}: răspunsul corect nu e acceptat`).toBe('correct');
  for (const m of p.mistakes) {
    if (!Number.isFinite(m.value) || Math.abs(m.value - p.answer) <= 0.01) continue;
    const v = checkNumeric(p, String(Math.round(m.value * 100) / 100));
    expect(v.status, `${where}: greșeala ${m.value} trece drept corectă`).toBe('wrong');
  }
}

function checkQuestion(q: Question, where: string) {
  if (q.type === 'expr') expect(checkExpr(q, q.answer).status, where).toBe('correct');
  if (q.type === 'numeric') {
    checkPart(q, where);
    expect(q.explain.length, where).toBeGreaterThan(10);
  } else if (q.type === 'multi') {
    expect(q.parts.length, where).toBeGreaterThan(1);
    q.parts.forEach((p, i) => checkPart(p, `${where} ${p.label ?? i}`));
  } else if (q.type === 'choice') {
    expect(q.options.filter((o) => o.correct).length, `${where}: trebuie exact o variantă corectă`).toBe(1);
    for (const o of q.options) if (!o.correct) expect(o.why, `${where}: varianta „${o.text}” n-are explicație`).toBeTruthy();
    expect(new Set(q.options.map((o) => o.text)).size, `${where}: variante repetate`).toBe(q.options.length);
  } else if (q.type === 'find-error') {
    expect(q.wrongIndex).toBeGreaterThanOrEqual(0);
    expect(q.wrongIndex).toBeLessThan(q.steps.length);
    expect(q.reasons.filter((r) => r.correct).length, where).toBe(1);
    for (const r of q.reasons) if (!r.correct) expect(r.why, `${where}: ${r.text}`).toBeTruthy();
  }
  const all = JSON.stringify(q);
  expect(/[şţŞŢ]/.test(all), `${where}: ş/ţ cu sedilă`).toBe(false);
  expect(/NaN|undefined|Infinity/.test(all), `${where}: NaN sau undefined în text`).toBe(false);
}

const fresh = chapters.filter((c) => c.ready && c.id !== 'trapez');

describe('capitolele noi există', () => {
  it('geometria și capitolele de algebră gata', () => {
    expect(fresh.map((c) => c.id).sort()).toEqual(['asemanare', 'cerc', 'date', 'dreptunghi-patrat', 'ecuatii', 'numere-reale', 'paralelogram', 'relatii-metrice', 'romb', 'triunghi']);
    expect(fresh.length).toBeGreaterThanOrEqual(1);
  });
});

for (const c of fresh) {
  describe(`capitolul ${c.title}`, () => {
    for (const l of c.lessons) {
      const gens = [...(l.quiz ?? []), ...(l.exercises ?? []), ...(l.practice?.findError ?? []), ...(l.practice?.multi ?? []), ...(l.practice?.draw ?? [])];
      for (const g of gens) {
        it(`${l.id}/${g.id}`, () => {
          for (const s of SEEDS) {
            const q = g.make(makeRng(s));
            checkQuestion(q, `${g.id}#${s}`);
            if ('hints' in q) expect((q as { hints: string[] }).hints.length, g.id).toBeGreaterThanOrEqual(2);
          }
        });
      }
      for (const g of l.practice?.exam ?? []) {
        it(`${l.id}/${g.id} (ca la EN)`, () => {
          for (const s of SEEDS) {
            const e = g.make(makeRng(s));
            const pts = e.parts.map((p) => p.barem.reduce((t, b) => t + b.points, 0));
            expect(pts, g.id).toEqual([2, 3]);
            for (const v of Object.values(e.check)) {
              expect(Number.isFinite(v) && isRound(v, 2), `${g.id}#${s}: ${v}`).toBe(true);
            }
            expect(/NaN|undefined/.test(JSON.stringify(e)), g.id).toBe(false);
          }
        });
      }
    }

    it('lecțiile complete au toate cele 7 părți', () => {
      for (const l of c.lessons.filter((x) => x.kind === 'full')) {
        expect(l.statement, l.id).toBeTruthy();
        expect(l.explore, l.id).toBeTruthy();
        expect(l.proof, l.id).toBeTruthy();
        expect(l.example, l.id).toBeTruthy();
        expect(l.pitfalls?.length ?? 0, l.id).toBeGreaterThanOrEqual(2);
        expect(l.exercises?.length, l.id).toBe(3);
        expect(l.quiz?.length ?? 0, l.id).toBeGreaterThanOrEqual(3);
      }
    });

    it('testul capitolului are întrebări', () => {
      expect(c.test?.length ?? 0).toBeGreaterThanOrEqual(8);
    });
  });
}

describe('id-urile sunt unice în toată aplicația', () => {
  it('lecții (în capitol) și generatoare (peste tot)', () => {
    for (const c of chapters) {
      const ids = c.lessons.map((l) => l.id);
      expect(new Set(ids).size, c.id).toBe(ids.length);
    }
    const gens = chapters.flatMap((c) =>
      c.lessons.flatMap((l) => [
        ...(l.quiz ?? []),
        ...(l.exercises ?? []),
        ...(l.practice?.findError ?? []),
        ...(l.practice?.multi ?? []),
        ...(l.practice?.draw ?? []),
        ...(l.practice?.exam ?? []),
      ]),
    );
    const ids = gens.map((g) => g.id);
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dup).toEqual([]);
  });
});

describe('fiecare lecție are o comparație din viața reală', () => {
  it('în toate capitolele gata', () => {
    for (const c of chapters.filter((x) => x.ready)) {
      for (const l of c.lessons) {
        expect(l.life, `${c.id}/${l.id}`).toBeTruthy();
        expect(/[şţŞŢ—–]/.test(l.life!), `${c.id}/${l.id}: sedilă sau linie lungă`).toBe(false);
      }
    }
  });
});

// Textul pe care îl vede elevul: virgulă zecimală și minus adevărat, nu cratimă.
const INTERNAL = new Set(['answer', 'expr', 'of', 'value', 'check', 'accept', 'id', 'type', 'figure', 'draw']);

function visible(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v.replace(/<[^>]*>/g, ''));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!INTERNAL.has(k)) visible(x, out);
  return out;
}

describe('textul vizibil: virgulă zecimală și minus „−”', () => {
  for (const c of chapters.filter((c) => c.ready)) {
    it(c.title, () => {
      const bad = new Set<string>();
      for (const l of c.lessons) {
        const p = l.practice;
        const gens = [...(l.quiz ?? []), ...(l.exercises ?? []), ...(p?.findError ?? []), ...(p?.multi ?? []), ...(p?.draw ?? []), ...(p?.exam ?? [])];
        for (const g of gens) {
          for (const s of SEEDS.slice(0, 100)) {
            for (const t of visible(g.make(makeRng(s)))) if (/\d\.\d|-\d/.test(t)) bad.add(`${g.id}: ${t}`);
          }
        }
      }
      expect([...bad].slice(0, 10)).toEqual([]);
    });
  }
});
