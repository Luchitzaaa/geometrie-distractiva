import { describe, it, expect } from 'vitest';
import { pt, angleDeg, isParallel, dot, sub } from '../core/geometry';
import {
  emptyDrawing, addPoint, addSegment, addLine, addMidpoint, addAngle, remove, movePoint, resolve,
  History, angleValue, type Drawing, type AngleObj,
} from './model';

/** Construiește un trapez în atelier, exact cum ar face elevul. */
function buildTrapez() {
  let dr: Drawing = emptyDrawing();
  let r = addPoint(dr, { type: 'free', x: 40, y: 200 });
  dr = r.dr;
  const A = r.id;
  r = addPoint(dr, { type: 'free', x: 300, y: 200 });
  dr = r.dr;
  const B = r.id;
  dr = addSegment(dr, A, B);
  const AB = dr.objs[dr.objs.length - 1].id;
  r = addPoint(dr, { type: 'free', x: 100, y: 80 });
  dr = r.dr;
  const D = r.id;
  dr = addLine(dr, 'parallel', AB, D);
  const par = dr.objs[dr.objs.length - 1].id;
  r = addPoint(dr, { type: 'on', line: par, t: 120 });
  dr = r.dr;
  const C = r.id;
  dr = addSegment(dr, B, C);
  dr = addSegment(dr, C, D);
  dr = addSegment(dr, D, A);
  return { dr, A, B, C, D, AB, par };
}

describe('atelierul de desen', () => {
  it('numește punctele în ordine A, B, C...', () => {
    const { dr } = buildTrapez();
    const names = dr.objs.filter((o) => o.kind === 'point').map((o) => (o as { name: string }).name);
    // numele vin în ordinea în care elevul pune punctele
    expect(names).toEqual(['A', 'B', 'C', 'D']);
    // după ștergere, litera liberă se refolosește
    const fewer = remove(dr, dr.objs.find((o) => o.kind === 'point' && o.name === 'B')!.id);
    const again = addPoint(fewer, { type: 'free', x: 0, y: 0 }).dr;
    expect(again.objs.filter((o) => o.kind === 'point').map((o) => (o as { name: string }).name)).toContain('B');
  });

  it('paralela rămâne paralelă când muți capetele segmentului', () => {
    let { dr, A, B, C, D } = buildTrapez();
    dr = movePoint(dr, A, pt(10, 230));
    dr = movePoint(dr, B, pt(320, 170));
    const r = resolve(dr);
    expect(isParallel(r.points.get(A)!, r.points.get(B)!, r.points.get(D)!, r.points.get(C)!, 1e-9)).toBe(true);
  });

  it('punctul lipit de dreaptă alunecă doar pe ea', () => {
    let { dr, C, par } = buildTrapez();
    dr = movePoint(dr, C, pt(250, 10));
    const r = resolve(dr);
    const l = r.lines.get(par)!;
    const c = r.points.get(C)!;
    const off = sub(c, l.p);
    // componenta perpendiculară pe dreaptă e zero
    expect(Math.abs(off.x * l.d.y - off.y * l.d.x)).toBeLessThan(1e-9);
    expect(dot(off, l.d)).toBeGreaterThan(0);
  });

  it('suma unghiurilor de pe o latură neparalelă e 180° și în desenul elevului', () => {
    let { dr, A, B, C, D } = buildTrapez();
    dr = addAngle(dr, D, A, B);
    dr = addAngle(dr, C, D, A);
    const r = resolve(dr);
    const [a1, a2] = dr.objs.filter((o): o is AngleObj => o.kind === 'angle').map((o) => angleValue(r, o)!);
    expect(a1 + a2).toBeCloseTo(180, 9);
    expect(a1).toBeCloseTo(angleDeg(r.points.get(D)!, r.points.get(A)!, r.points.get(B)!), 9);
  });

  it('mijlocul unui segment urmează capetele', () => {
    let { dr, A, B, AB } = buildTrapez();
    dr = addMidpoint(dr, AB);
    dr = addMidpoint(dr, AB); // a doua oară nu mai adaugă
    const mids = dr.objs.filter((o) => o.kind === 'point' && o.def.type === 'mid');
    expect(mids.length).toBe(1);
    dr = movePoint(dr, B, pt(400, 200));
    const r = resolve(dr);
    const m = r.points.get(mids[0].id)!;
    expect(m.x).toBeCloseTo((r.points.get(A)!.x + 400) / 2);
  });

  it('ștergerea ia cu ea tot ce depindea de obiect', () => {
    const t = buildTrapez();
    const dr = remove(t.dr, t.AB);
    // dispar: segmentul AB, paralela prin D, punctul C de pe paralelă și segmentele BC, CD
    const ids = new Set(dr.objs.map((o) => o.id));
    expect(ids.has(t.AB)).toBe(false);
    expect(ids.has(t.par)).toBe(false);
    expect(ids.has(t.C)).toBe(false);
    expect(ids.has(t.A) && ids.has(t.B) && ids.has(t.D)).toBe(true);
    expect(dr.objs.filter((o) => o.kind === 'segment').length).toBe(1); // rămâne DA
  });

  it('anulează și refă', () => {
    const h = new History(emptyDrawing());
    const r1 = addPoint(h.current, { type: 'free', x: 1, y: 1 });
    h.push(r1.dr);
    const r2 = addPoint(h.current, { type: 'free', x: 2, y: 2 });
    h.push(r2.dr);
    expect(h.current.objs.length).toBe(2);
    expect(h.undo()).toBe(true);
    expect(h.current.objs.length).toBe(1);
    expect(h.redo()).toBe(true);
    expect(h.current.objs.length).toBe(2);
    h.undo();
    h.push(addPoint(h.current, { type: 'free', x: 3, y: 3 }).dr);
    expect(h.canRedo).toBe(false);
  });

  it('o tragere întreagă e un singur pas în istoric', () => {
    const { dr, A } = buildTrapez();
    const h = new History(dr);
    const before = h.current;
    for (let i = 0; i < 10; i++) h.replace(movePoint(h.current, A, pt(40 + i, 200)));
    h.commitFrom(before);
    h.undo();
    expect(resolve(h.current).points.get(A)!.x).toBe(40);
  });

  it('nu face segmente dintr-un punct cu el însuși și nu le dublează', () => {
    const { dr, A, B } = buildTrapez();
    expect(addSegment(dr, A, A)).toBe(dr);
    expect(addSegment(dr, B, A)).toBe(dr);
  });
});
