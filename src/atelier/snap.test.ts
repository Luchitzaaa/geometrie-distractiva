import { describe, it, expect } from 'vitest';
import { pt, dist } from '../core/geometry';
import { emptyDrawing, addPoint, addSegment, addAngle, addCircle, erase, eraseSet, resolve, History, type Drawing } from './model';
import { catchSpot, polar, crossings, pickAngle, eraserHits, radiusFor, HALF_CM } from './snap';

const free = (dr: Drawing, x: number, y: number) => addPoint(dr, { type: 'free', x, y });

/** Triunghiul ABC: A(100,300), B(300,300), C(200,100). */
function triangle() {
  let dr = emptyDrawing();
  const ids: string[] = [];
  for (const [x, y] of [[100, 300], [300, 300], [200, 100]]) {
    const next = free(dr, x, y);
    dr = next.dr;
    ids.push(next.id);
  }
  const [a, b, c] = ids;
  dr = addSegment(addSegment(addSegment(dr, a, b), b, c), c, a);
  return { dr, a, b, c };
}
const count = (dr: Drawing, kind: string) => dr.objs.filter((o) => o.kind === kind).length;
const seg = (dr: Drawing, a: string, b: string) => dr.objs.find((o) => o.kind === 'segment' && [o.a, o.b].sort().join() === [a, b].sort().join())!.id;

describe('radiera', () => {
  it('ștergerea unei laturi ia și unghiurile de la capetele ei, dar nu punctele care mai au laturi', () => {
    const t = triangle();
    const dr = addAngle(addAngle(t.dr, t.b, t.a, t.c), t.a, t.c, t.b);
    const out = erase(dr, [seg(dr, t.a, t.b)]);
    expect(count(out, 'segment')).toBe(2);
    expect(count(out, 'point')).toBe(3);
    expect(count(out, 'angle'), 'rămâne doar unghiul din C').toBe(1);
  });
  it('punctele rămase singure se șterg', () => {
    const t = triangle();
    const out = erase(t.dr, [seg(t.dr, t.a, t.b), seg(t.dr, t.a, t.c)]);
    expect(count(out, 'point')).toBe(2);
    expect(count(out, 'segment')).toBe(1);
  });
  it('un punct pus singur rămâne, iar un gest întreg e un singur Anulează', () => {
    const t = triangle();
    const alone = free(t.dr, 20, 20).dr;
    const hist = new History(alone);
    const all = alone.objs.filter((o) => o.kind === 'segment').map((o) => o.id);
    expect(count(erase(alone, [all[0]]), 'point')).toBe(4);
    hist.push(erase(alone, all));
    expect(count(hist.current, 'point')).toBe(1);
    hist.undo();
    expect(hist.current).toBe(alone);
  });
  it('centrul unui cerc pleacă odată cu cercul', () => {
    const o = free(emptyDrawing(), 100, 100);
    const dr = addCircle(o.dr, o.id, 60);
    const circle = dr.objs.find((x) => x.kind === 'circle')!;
    expect(erase(dr, [circle.id]).objs).toHaveLength(0);
  });
  it('lângă o latură ia latura; punctul doar dacă îl atingi chiar pe el', () => {
    const t = triangle();
    const r = resolve(t.dr);
    expect(eraserHits(t.dr, r, pt(115, 300), 14, 20)).toEqual([seg(t.dr, t.a, t.b)]);
    expect(eraserHits(t.dr, r, pt(103, 297), 14, 20)).toEqual([t.a]);
    expect(eraseSet(t.dr, [t.a]).size, 'punctul și cele două laturi ale lui').toBe(3);
  });
});

describe('prinderea', () => {
  const rad = { point: 22, cross: 18, node: 8 };
  it('întâi punct, apoi intersecție, apoi pătrățel', () => {
    let dr = emptyDrawing();
    for (const [x1, y1, x2, y2] of [[0, 0, 200, 200], [0, 200, 200, 0]]) {
      const a = free(dr, x1, y1);
      const b = free(a.dr, x2, y2);
      dr = addSegment(b.dr, a.id, b.id);
    }
    const r = resolve(dr);
    expect(crossings(dr, r).some((p) => dist(p, pt(100, 100)) < 1e-6)).toBe(true);
    expect(catchSpot(dr, r, pt(8, 6), rad, true).caught).toBe('point');
    const x = catchSpot(dr, r, pt(108, 95), rad, true);
    expect([x.caught, x.pos.x, x.pos.y]).toEqual(['cross', 100, 100]);
    const g = catchSpot(dr, r, pt(57, 143), { ...rad, cross: 0 }, true);
    expect(g.pos).toEqual({ x: 60, y: 140 });
  });
  it('sub 4 grade linia e dreaptă, iar lungimea merge din 0,5 în 0,5 cm', () => {
    const from = pt(100, 100);
    expect(polar(from, pt(297, 108))).toEqual({ x: 300, y: 100 });
    expect(polar(from, pt(95, 241))).toEqual({ x: 100, y: 240 });
    const slant = polar(from, pt(230, 190));
    expect(dist(from, slant) / HALF_CM).toBeCloseTo(Math.round(dist(from, slant) / HALF_CM), 3);
    expect(slant.y).not.toBe(100);
  });
  it('pe o linie lungă, 3 grade se îndreaptă chiar dacă un colț de pătrățel e mai aproape', () => {
    const r = resolve(emptyDrawing());
    const from = pt(20, 100);
    expect(catchSpot(emptyDrawing(), r, pt(300, 116), rad, true, from).pos).toEqual({ x: 300, y: 100 });
    expect(catchSpot(emptyDrawing(), r, pt(300, 140), rad, true, from).pos).toEqual({ x: 300, y: 140 });
  });
  it('raza cercului merge din 0,5 cm sau trece prin punctul prins', () => {
    const p = free(emptyDrawing(), 130, 140);
    const r = resolve(p.dr);
    expect(radiusFor(p.dr, r, pt(100, 100), pt(100, 167), 22, true)).toBe(60);
    expect(radiusFor(p.dr, r, pt(100, 100), pt(128, 138), 22, true)).toBe(50);
  });
});

describe('unghiul dintr-o atingere', () => {
  it('piciorul înălțimii: unghi drept chiar dacă baza nu e tăiată în două', () => {
    const t = triangle();
    const d = free(t.dr, 200, 300);
    const dr = addSegment(d.dr, t.c, d.id);
    const r = resolve(dr);
    const pick = pickAngle(dr, r, pt(215, 285), 18, 90)!;
    expect(pick.v).toBe(d.id);
    expect([pick.a, pick.b].sort()).toEqual([t.b, t.c].sort());
    const marked = addAngle(dr, pick.a, pick.v, pick.b);
    expect(count(erase(marked, [seg(marked, t.a, t.b)]), 'angle'), 'fără bază nu mai e unghi').toBe(0);
    expect(count(erase(marked, [seg(marked, t.a, t.c)]), 'angle')).toBe(1);
  });
  it('între două laturi sau pe vârf', () => {
    const t = triangle();
    const r = resolve(t.dr);
    expect(pickAngle(t.dr, r, pt(140, 280), 18, 90)?.v).toBe(t.a);
    expect(pickAngle(t.dr, r, pt(202, 103), 18, 90)?.v).toBe(t.c);
    expect(pickAngle(t.dr, r, pt(500, 500), 18, 90)).toBeNull();
    expect(pickAngle(t.dr, r, pt(60, 340), 18, 90), 'în afara unghiului').toBeNull();
  });
});
