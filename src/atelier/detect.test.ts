import { describe, it, expect } from 'vitest';
import { pt, rotate, type Pt } from '../core/geometry';
import { classify, isConvex, findQuads } from './detect';
import { emptyDrawing, addPoint, addSegment, resolve, type Drawing } from './model';

const N = ['A', 'B', 'C', 'D'];
const cm = (x: number, y: number) => pt(x * 40, y * 40); // 1 cm = 40 unități
const spin = (ps: Pt[], deg: number) => ps.map((p) => rotate(p, pt(200, 200), deg));

describe('detectorul de patrulatere', () => {
  const cases: [string, Pt[], string][] = [
    ['pătrat', [cm(1, 5), cm(4, 5), cm(4, 2), cm(1, 2)], 'pătrat'],
    ['dreptunghi', [cm(1, 5), cm(6, 5), cm(6, 2), cm(1, 2)], 'dreptunghi'],
    ['romb', [cm(3, 6), cm(6, 4), cm(3, 2), cm(0, 4)], 'romb'],
    ['pătrat rotit cu 45°', [cm(3, 6), cm(5, 4), cm(3, 2), cm(1, 4)], 'pătrat'],
    ['paralelogram', [cm(1, 5), cm(6, 5), cm(7, 2), cm(2, 2)], 'paralelogram'],
    ['trapez isoscel', [cm(1, 5), cm(7, 5), cm(5, 2), cm(3, 2)], 'trapez isoscel'],
    ['trapez dreptunghic', [cm(1, 5), cm(7, 5), cm(4, 2), cm(1, 2)], 'trapez dreptunghic'],
    ['trapez oarecare', [cm(1, 5), cm(8, 5), cm(5, 2), cm(2, 2)], 'trapez'],
    ['patrulater oarecare', [cm(1, 5), cm(7, 6), cm(6, 2), cm(2, 3)], 'patrulater'],
  ];
  for (const [name, pts, kind] of cases) {
    it(`${name}, în orice poziție`, () => {
      for (const deg of [0, 17, 90, 133, 271]) expect(classify(spin(pts, deg), N).kind).toBe(kind);
    });
  }

  it('spune de ce nu e isoscel, cu măsurătorile elevului', () => {
    const r = classify([cm(1, 5), cm(8, 5), cm(5, 2), cm(2, 2)], N);
    expect(r.why.join(' ')).toMatch(/Nu e isoscel: BC = 4,24 cm, dar DA = 3,16 cm/);
  });

  it('respinge patrulaterele concave și cele cu laturi care se taie', () => {
    expect(isConvex([cm(1, 5), cm(7, 5), cm(4, 4), cm(4, 1)])).toBe(false); // colț intrat
    expect(isConvex([cm(1, 5), cm(5, 1), cm(5, 5), cm(1, 1)])).toBe(false); // „fundă”
    expect(classify([cm(1, 5), cm(5, 1), cm(5, 5), cm(1, 1)], N).kind).toBe('nu-e-convex');
  });

  it('acceptă un desen făcut cu mâna, puțin strâmb (toleranță 1,5°)', () => {
    // baza mică e înclinată cu ~1°
    expect(classify([cm(1, 5), cm(7, 5), cm(5, 2.05), cm(3, 2)], N).kind).toMatch(/trapez/);
  });

  it('găsește trapezul printre segmentele din atelier, numit ABCD', () => {
    let dr: Drawing = emptyDrawing();
    const ids: string[] = [];
    for (const p of [cm(1, 5), cm(7, 5), cm(5, 2), cm(3, 2)]) {
      const r = addPoint(dr, { type: 'free', x: p.x, y: p.y });
      dr = r.dr;
      ids.push(r.id);
    }
    dr = addSegment(dr, ids[0], ids[1]);
    dr = addSegment(dr, ids[1], ids[2]);
    dr = addSegment(dr, ids[2], ids[3]);
    dr = addSegment(dr, ids[3], ids[0]);
    dr = addSegment(dr, ids[0], ids[2]); // o diagonală nu încurcă
    const q = findQuads(dr, resolve(dr));
    expect(q.length).toBe(1);
    expect(q[0].names.join('')).toBe('ABCD');
    expect(q[0].kind).toBe('trapez isoscel');
  });

  it('cu ambele diagonale desenate, pătratul rămâne pătrat (nu ciclul „fundă”)', () => {
    let dr: Drawing = emptyDrawing();
    const ids: string[] = [];
    for (const p of [cm(1, 5), cm(4, 5), cm(4, 2), cm(1, 2)]) {
      const r = addPoint(dr, { type: 'free', x: p.x, y: p.y });
      dr = r.dr;
      ids.push(r.id);
    }
    for (const [i, j] of [[0, 2], [1, 3], [0, 1], [1, 2], [2, 3], [3, 0]]) dr = addSegment(dr, ids[i], ids[j]);
    const q = findQuads(dr, resolve(dr));
    expect(q.length).toBe(1);
    expect(q[0].kind).toBe('pătrat');
  });
});
