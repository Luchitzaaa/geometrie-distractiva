import { describe, it, expect } from 'vitest';
import { pt, angleDeg, dist, polygonArea } from '../../core/geometry';
import { makeRng } from '../../core/rng';
import * as F from './formulas';
import { triFromAngles, triAngles } from './kit';
import { classify } from './lessons/intro';
import { roundKeepSum, BASE_TRIPLES, scaledTriple } from '../common';

const rand = makeRng(11);
const randTri = () => ({ A: pt(rand.int(0, 300), rand.int(0, 200)), B: pt(rand.int(0, 300), rand.int(0, 200)), C: pt(rand.int(0, 300), rand.int(0, 200)) });

describe('formulele triunghiului, verificate pe figuri construite din coordonate', () => {
  it('suma unghiurilor și unghiul exterior', () => {
    for (let i = 0; i < 300; i++) {
      const { A, B, C } = randTri();
      if (Math.abs(polygonArea([A, B, C])) < 50) continue;
      const a = angleDeg(B, A, C);
      const b = angleDeg(A, B, C);
      const c = angleDeg(A, C, B);
      expect(a + b + c).toBeCloseTo(180, 9);
      expect(F.unghiAlTreilea(a, b)).toBeCloseTo(c, 9);
      // D pe prelungirea lui BC dincolo de C
      const D = pt(2 * C.x - B.x, 2 * C.y - B.y);
      expect(angleDeg(A, C, D)).toBeCloseTo(F.unghiExterior(a, b), 9);
    }
  });

  it('isoscelul: unghiurile de la bază, din vârf și invers', () => {
    for (let v = 10; v < 180; v += 7) {
      const A = pt(0, 10);
      const half = Math.tan(((v / 2) * Math.PI) / 180) * 10;
      const B = pt(-half, 0);
      const C = pt(half, 0);
      expect(angleDeg(A, B, C)).toBeCloseTo(F.unghiBaza(v), 9);
      expect(F.unghiVarf(F.unghiBaza(v))).toBeCloseTo(v, 9);
    }
  });

  it('mediana pe ipotenuză și cateta opusă lui 30°', () => {
    for (let i = 0; i < 100; i++) {
      const b = rand.int(1, 50);
      const c = rand.int(1, 50);
      const A = pt(0, 0);
      const B = pt(b, 0);
      const C = pt(0, c);
      const M = pt(b / 2, c / 2);
      expect(dist(A, M)).toBeCloseTo(F.medianaIpotenuza(dist(B, C)), 9);
    }
    const t = triFromAngles(90, 60, 5);
    // ∢C = 30°, cateta opusă lui e AB = 5
    expect(angleDeg(t.A, t.C, t.B)).toBeCloseTo(30, 9);
    expect(F.cateta30(dist(t.B, t.C))).toBeCloseTo(5, 9);
  });

  it('Pitagora și reciproca', () => {
    for (const [a, b, c] of BASE_TRIPLES) {
      expect(F.ipotenuza(a, b)).toBeCloseTo(c, 12);
      expect(F.cateta(c, a)).toBeCloseTo(b, 12);
      expect(F.esteDreptunghic(c, a, b)).toBe(true);
      expect(F.esteDreptunghic(a, b, c + 1)).toBe(false);
    }
    for (let i = 0; i < 200; i++) {
      const [a, b, c] = scaledTriple(rand, 30);
      expect(a * a + b * b).toBe(c * c);
      expect(c).toBeLessThanOrEqual(30);
    }
  });

  it('aria = baza · înălțimea : 2 (comparată cu aria din coordonate)', () => {
    for (let i = 0; i < 300; i++) {
      const b = rand.int(1, 40);
      const h = rand.int(1, 40);
      const ax = rand.int(-20, 60);
      const area = Math.abs(polygonArea([pt(0, 0), pt(b, 0), pt(ax, h)]));
      expect(F.ariaTriunghi(b, h)).toBeCloseTo(area, 9);
      expect(F.inaltimeDinArie(area, b)).toBeCloseTo(h, 9);
    }
  });

  it('triFromAngles desenează exact unghiurile cerute', () => {
    for (let a = 10; a < 170; a += 9) {
      for (let b = 10; a + b < 175; b += 11) {
        const t = triFromAngles(a, b);
        expect(angleDeg(t.B, t.A, t.C)).toBeCloseTo(a, 8);
        expect(angleDeg(t.A, t.B, t.C)).toBeCloseTo(b, 8);
      }
    }
  });

  it('rotunjirea care păstrează suma: fiecare valoare la sub 1° de cea reală', () => {
    for (let i = 0; i < 500; i++) {
      const { A, B, C } = randTri();
      if (Math.abs(polygonArea([A, B, C])) < 50) continue;
      const real = [angleDeg(B, A, C), angleDeg(A, B, C), angleDeg(A, C, B)];
      const r = triAngles({ A, B, C });
      expect(r[0] + r[1] + r[2]).toBe(180);
      r.forEach((v, k) => expect(Math.abs(v - real[k])).toBeLessThan(1));
    }
    expect(roundKeepSum([59.5, 60.4, 60.1], 180).reduce((x, y) => x + y)).toBe(180);
  });

  it('clasificarea triunghiurilor', () => {
    expect(classify([4, 4, 4], [60, 60, 60])).toEqual({ bySides: 'echilateral', byAngles: 'ascuțitunghic' });
    expect(classify([9, 16, 25], [90, 53, 37]).byAngles).toBe('dreptunghic');
    expect(classify([4, 4, 9], [30, 30, 120])).toEqual({ bySides: 'isoscel', byAngles: 'obtuzunghic' });
  });
});
