// Verifică toate problemele generate din capitol, pe sute de seturi de numere aleatoare.
import { describe, it, expect } from 'vitest';
import { makeRng } from '../../core/rng';
import { isRound } from '../../core/format';
import { checkNumeric } from '../../core/quiz';
import { polygonArea, rotate, pt, dist, angleDeg } from '../../core/geometry';
import { trapez } from './index';
import { cutPieces } from './lessons/aria';
import { ISO_FULL, LEGS_H, shapeFromAngles } from './kit';
import { linieMijlocie, aria } from './formulas';
import type { Question } from '../../core/types';

const SEEDS = Array.from({ length: 400 }, (_, i) => i * 104729 + 1);

function checkQuestion(q: Question, where: string) {
  if (q.type === 'numeric') {
    expect(Number.isFinite(q.answer), `${where}: răspuns nefinit`).toBe(true);
    // Răspunsurile trebuie să se poată scrie de mână: cel mult 2 zecimale.
    expect(isRound(q.answer, 2), `${where}: răspuns „urât” ${q.answer}`).toBe(true);
    expect(q.answer, `${where}: răspuns negativ`).toBeGreaterThan(0);
    // Răspunsul corect, scris cu virgulă, trebuie acceptat.
    expect(checkNumeric(q, String(q.answer).replace('.', ',')).status, where).toBe('correct');
    // Fiecare greșeală cunoscută, dacă e diferită de răspuns, trebuie recunoscută cu mesajul ei.
    for (const m of q.mistakes) {
      if (!Number.isFinite(m.value) || Math.abs(m.value - q.answer) <= 0.01) continue;
      const v = checkNumeric(q, String(Math.round(m.value * 100) / 100));
      expect(v.status, `${where}: greșeala ${m.value} trece drept corectă`).toBe('wrong');
    }
    expect(q.explain.length).toBeGreaterThan(10);
  } else if (q.type === 'choice') {
    const correct = q.options.filter((o) => o.correct);
    expect(correct.length, `${where}: trebuie exact o variantă corectă`).toBe(1);
    for (const o of q.options) if (!o.correct) expect(o.why, `${where}: varianta „${o.text}” n-are explicație`).toBeTruthy();
    expect(new Set(q.options.map((o) => o.text)).size).toBe(q.options.length);
  }
  // Textele văzute de elev folosesc diacriticele corecte (ș, ț cu virgulă, nu cu sedilă).
  const all = JSON.stringify(q);
  expect(/[şţŞŢ]/.test(all), `${where}: ş/ţ cu sedilă`).toBe(false);
}

describe('problemele din capitolul Trapezul', () => {
  for (const lesson of trapez.lessons) {
    for (const g of lesson.quiz ?? []) {
      it(`quiz ${lesson.id}/${g.id}`, () => {
        for (const s of SEEDS) checkQuestion(g.make(makeRng(s)), `${g.id}#${s}`);
      });
    }
    for (const g of lesson.exercises ?? []) {
      it(`exercițiu ${lesson.id}/${g.id}`, () => {
        for (const s of SEEDS) {
          const ex = g.make(makeRng(s));
          checkQuestion(ex, `${g.id}#${s}`);
          expect(ex.hints.length).toBeGreaterThanOrEqual(2);
        }
      });
    }
  }

  it('lecțiile complete au toate cele 7 părți', () => {
    for (const l of trapez.lessons.filter((x) => x.kind === 'full')) {
      expect(l.statement, l.id).toBeTruthy();
      expect(l.explore, l.id).toBeTruthy();
      expect(l.proof, l.id).toBeTruthy();
      expect(l.example, l.id).toBeTruthy();
      expect(l.pitfalls?.length ?? 0, l.id).toBeGreaterThanOrEqual(2);
      expect(l.exercises?.length, l.id).toBe(3);
      expect(l.quiz?.length ?? 0, l.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('id-urile lecțiilor și ale întrebărilor sunt unice', () => {
    const ids = trapez.lessons.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const q = trapez.lessons.flatMap((l) => [...(l.quiz ?? []), ...(l.exercises ?? [])].map((g) => g.id));
    expect(new Set(q).size).toBe(q.length);
  });
});

describe('animația ariei: bucățile tăiate formează dreptunghiul Lm × h', () => {
  it('pe trapeze aleatoare', () => {
    const r = makeRng(3);
    for (let i = 0; i < 300; i++) {
      const yb = 200;
      const yt = 200 - (20 + r.next() * 150);
      const ax = r.next() * 100;
      const B = 60 + r.next() * 200;
      const b = 10 + r.next() * (B - 20);
      const dx = ax - 40 + r.next() * (B - b + 80);
      const v = { A: pt(ax, yb), B: pt(ax + B, yb), C: pt(dx + b, yt), D: pt(dx, yt) };
      const c = cutPieces(v);
      const trapArea = polygonArea([v.A, v.B, v.C, v.D]);
      // dreptunghiul are lățimea = linia mijlocie și aceeași arie ca trapezul
      expect(dist(c.rect[0], c.rect[1])).toBeCloseTo(linieMijlocie(B, b), 9);
      expect(polygonArea(c.rect)).toBeCloseTo(trapArea, 6);
      expect(polygonArea(c.rect)).toBeCloseTo(aria(B, b, yb - yt), 6);
      // după rotirea cu 180° în jurul lui M / N, fiecare bucată ajunge pe latura dreptunghiului
      for (const [piece, o] of [
        [c.left, c.M],
        [c.right, c.N],
      ] as const) {
        if (!piece) continue;
        for (const p of piece.map((q) => rotate(q, o, 180))) {
          expect(p.y).toBeGreaterThanOrEqual(yt - 1e-6);
          expect(p.y).toBeLessThanOrEqual(yb + 1e-6);
        }
      }
    }
  });
});

describe('problemele care dau laturile oblice descriu trapeze care există', () => {
  // numerele din enunț, în ordine
  const nums = (html: string) => [...html.replace(/<[^>]+>/g, ' ').matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
  /** Există un trapez cu bazele B > b, laturile oblice l1, l2 și înălțimea h? */
  const exists = (B: number, b: number, l1: number, l2: number, h: number) => {
    if (l1 < h || l2 < h) return false;
    const p1 = Math.sqrt(l1 * l1 - h * h);
    const p2 = Math.sqrt(l2 * l2 - h * h);
    return [p1 + p2, Math.abs(p1 - p2)].some((v) => Math.abs(v - (B - b)) < 1e-6);
  };
  const gens = trapez.lessons.flatMap((l) => [...(l.quiz ?? []), ...(l.exercises ?? [])]);
  for (const id of ['perimetru', 'perimetru-cu-h']) {
    it(id, () => {
      const g = gens.find((x) => x.id === id)!;
      for (const s of SEEDS) {
        const [B, b, l1, l2, h] = nums(g.make(makeRng(s)).prompt);
        expect(exists(B, b, l1, l2, h), `seed ${s}: B=${B}, b=${b}, laturi ${l1}, ${l2}, h=${h}`).toBe(true);
      }
    });
  }
  it('LEGS_H: fiecare latură oblică e ipotenuza dintre h și proiecția ei', () => {
    for (const t of LEGS_H) {
      expect(t.l1 * t.l1).toBe(t.p1 * t.p1 + t.h * t.h);
      expect(t.l2 * t.l2).toBe(t.p2 * t.p2 + t.h * t.h);
    }
  });
});

describe('schițele cu unghiuri au unghiurile desenate exact cât scrie pe ele', () => {
  it('shapeFromAngles', () => {
    for (let A = 15; A <= 150; A += 5) {
      for (let Bang = 15; Bang <= 165 - A; Bang += 5) {
        const { b, offset } = shapeFromAngles(A, Bang, 12, 4);
        if (b <= 1) continue; // prea îngust ca să fie desenat; nu se folosește
        const v = { A: pt(0, 4), B: pt(12, 4), C: pt(offset + b, 0), D: pt(offset, 0) };
        expect(angleDeg(v.D, v.A, v.B)).toBeCloseTo(A, 6);
        expect(angleDeg(v.A, v.B, v.C)).toBeCloseTo(Bang, 6);
        expect(b).toBeLessThan(12);
      }
    }
  });
});

describe('trapezele isoscele „întregi” folosite în probleme', () => {
  it('au latura și diagonala cu adevărat întregi și consistente', () => {
    expect(ISO_FULL.length).toBeGreaterThan(5);
    for (const t of ISO_FULL) {
      const p = (t.B - t.b) / 2;
      const m = (t.B + t.b) / 2;
      expect(t.l * t.l).toBeCloseTo(p * p + t.h * t.h, 9);
      expect(t.d * t.d).toBeCloseTo(m * m + t.h * t.h, 9);
      expect(Number.isInteger(t.l) && Number.isInteger(t.d)).toBe(true);
    }
  });
});
