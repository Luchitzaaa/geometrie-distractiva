// Desenul prin tragere: prinderea capetelor, pragul de atingere întâmplătoare și un singur pas la Anulează.
import { describe, it, expect } from 'vitest';
import { pt, dot, add, isParallel } from '../core/geometry';
import { emptyDrawing, addPoint, addSegment, addLine, resolve, History, type Drawing } from './model';
import { spotAt, placeSpot, tooClose, lineDirection, snapRadius, isExisting, MIN_DRAG_PX, SNAP_PX } from './gesture';

const SQ = 20;

/** Un segment AB tras de la (40, 200) la (240, 200), cum l-ar desena gestul. */
function drawn(): { dr: Drawing; a: string; b: string; seg: string } {
  const A = spotAt(emptyDrawing(), resolve(emptyDrawing()), pt(41, 199), 12, SQ);
  const first = placeSpot(emptyDrawing(), A);
  const B = spotAt(first.dr, resolve(first.dr), pt(239, 201), 12, SQ);
  const second = placeSpot(first.dr, B);
  const dr = addSegment(second.dr, first.id, second.id);
  return { dr, a: first.id, b: second.id, seg: dr.objs[dr.objs.length - 1].id };
}

describe('unde cade un capăt', () => {
  it('pe foaia goală se prinde de pătrățele, dacă e cerut', () => {
    const s = spotAt(emptyDrawing(), resolve(emptyDrawing()), pt(47, 33), 12, SQ);
    expect(isExisting(s)).toBe(false);
    expect(s.pos).toEqual(pt(40, 40));
    const free = spotAt(emptyDrawing(), resolve(emptyDrawing()), pt(47, 33), 12, null);
    expect(free.pos).toEqual(pt(47, 33));
  });

  it('se prinde de un punct existent din raza lui, nu de unul mai depărtat', () => {
    const { dr, a, b } = drawn();
    const r = resolve(dr);
    expect(spotAt(dr, r, pt(50, 205), 12, SQ)).toMatchObject({ id: a });
    expect(spotAt(dr, r, pt(236, 190), 12, SQ)).toMatchObject({ id: b });
    // la 15 px de A: cu mouse-ul (12 px) nu se prinde, cu degetul (20 px) da
    expect(isExisting(spotAt(dr, r, pt(55, 200), SNAP_PX.mouse, SQ))).toBe(false);
    expect(isExisting(spotAt(dr, r, pt(55, 200), SNAP_PX.touch, SQ))).toBe(true);
  });

  it('degetul are o rază mai mare decât mouse-ul', () => {
    expect(snapRadius('mouse')).toBe(12);
    expect(snapRadius('touch')).toBeGreaterThan(snapRadius('mouse'));
    expect(snapRadius('pen')).toBe(snapRadius('touch'));
  });

  it('lângă o dreaptă construită, punctul se lipește de ea', () => {
    const { dr, seg } = drawn();
    const through = addPoint(dr, { type: 'free', x: 100, y: 100 });
    const withLine = addLine(through.dr, 'parallel', seg, through.id);
    const r = resolve(withLine);
    const s = spotAt(withLine, r, pt(200, 104), 12, SQ);
    expect(isExisting(s)).toBe(false);
    expect('def' in s && s.def.type).toBe('on');
    expect(Math.abs(s.pos.y - 100)).toBeLessThan(1e-9);
  });
});

describe('ce se întâmplă când ridici degetul', () => {
  it('două puncte și segmentul sunt un singur pas în istoric', () => {
    const hist = new History(emptyDrawing());
    const dr0 = hist.current;
    const a = spotAt(dr0, resolve(dr0), pt(40, 200), 12, SQ);
    const b = spotAt(dr0, resolve(dr0), pt(240, 200), 12, SQ);
    const first = placeSpot(dr0, a);
    const second = placeSpot(first.dr, b);
    hist.push(addSegment(second.dr, first.id, second.id));
    expect(hist.current.objs.map((o) => o.kind)).toEqual(['point', 'point', 'segment']);
    expect(hist.undo()).toBe(true);
    expect(hist.current.objs).toHaveLength(0);
    expect(hist.undo()).toBe(false);
    expect(hist.redo()).toBe(true);
    expect(hist.current.objs).toHaveLength(3);
  });

  it('un capăt prins de un punct existent nu creează unul nou', () => {
    const { dr, b } = drawn();
    const r = resolve(dr);
    const start = spotAt(dr, r, pt(238, 203), 12, SQ);
    const end = spotAt(dr, r, pt(240, 400), 12, SQ);
    const first = placeSpot(dr, start);
    const second = placeSpot(first.dr, end);
    const next = addSegment(second.dr, first.id, second.id);
    expect(first.id).toBe(b);
    expect(next.objs.filter((o) => o.kind === 'point')).toHaveLength(3);
    expect(next.objs.filter((o) => o.kind === 'segment')).toHaveLength(2);
  });

  it('capetele la același loc nu fac un segment', () => {
    const { dr, a } = drawn();
    const r = resolve(dr);
    const here = spotAt(dr, r, pt(40, 200), 12, SQ);
    const near = spotAt(dr, r, pt(45, 205), 12, SQ);
    expect(isExisting(here) && here.id).toBe(a);
    expect(tooClose(here, near, MIN_DRAG_PX)).toBe(true);
    const away = spotAt(dr, r, pt(140, 100), 12, SQ);
    expect(tooClose(here, away, MIN_DRAG_PX)).toBe(false);
    // două locuri libere la 4 px unul de altul
    const empty = emptyDrawing();
    const p = spotAt(empty, resolve(empty), pt(100, 100), 12, null);
    const q = spotAt(empty, resolve(empty), pt(103, 104), 12, null);
    expect(tooClose(p, q, MIN_DRAG_PX)).toBe(true);
  });
});

describe('Paralelă și Perpendiculară prin tragere', () => {
  it('direcția vine din segmentul de pe care începe gestul', () => {
    const { dr, seg } = drawn();
    const r = resolve(dr);
    const par = lineDirection(dr, r, seg, 'parallel')!;
    const perp = lineDirection(dr, r, seg, 'perp')!;
    expect(par.x).toBeCloseTo(1);
    expect(par.y).toBeCloseTo(0);
    expect(dot(par, perp)).toBeCloseTo(0);
    expect(lineDirection(dr, r, 'nu-exista', 'parallel')).toBeNull();
  });

  it('dreapta construită prin punctul unde ridici degetul e paralelă cu segmentul', () => {
    const { dr, seg } = drawn();
    const end = spotAt(dr, resolve(dr), pt(120, 62), 12, SQ);
    const placed = placeSpot(dr, end);
    const withLine = addLine(placed.dr, 'parallel', seg, placed.id);
    const r = resolve(withLine);
    const l = [...r.lines.values()][0];
    const a = r.points.get(dr.objs[0].id)!;
    const b = r.points.get(dr.objs[1].id)!;
    expect(isParallel(l.p, add(l.p, l.d), a, b)).toBe(true);
    expect(r.points.get(placed.id)).toEqual(end.pos);
  });
});
