// Desenul prin tragere: prinderea capetelor, pragul de atingere întâmplătoare și un singur pas la Anulează.
import { describe, it, expect } from 'vitest';
import { pt } from '../core/geometry';
import { emptyDrawing, addSegment, resolve, History, type Drawing } from './model';
import { spotAt, placeSpot, tooClose, snapRadius, hitRadius, angleHitRadius, isExisting, clampToSheet, MIN_DRAG_PX, SNAP_PX, HIT_PX, ANGLE_HIT_PX } from './gesture';

const SQ = 20;

/** Un segment AB tras de la (40, 200) la (240, 200), cum l-ar desena gestul. */
function drawn(): { dr: Drawing; a: string; b: string } {
  const A = spotAt(emptyDrawing(), resolve(emptyDrawing()), pt(41, 199), 14, SQ);
  const first = placeSpot(emptyDrawing(), A);
  const B = spotAt(first.dr, resolve(first.dr), pt(239, 201), 14, SQ);
  const second = placeSpot(first.dr, B);
  return { dr: addSegment(second.dr, first.id, second.id), a: first.id, b: second.id };
}

describe('unde cade un capăt', () => {
  it('pe foaia goală se prinde de pătrățele, dacă e cerut', () => {
    const s = spotAt(emptyDrawing(), resolve(emptyDrawing()), pt(47, 33), 14, SQ);
    expect(isExisting(s)).toBe(false);
    expect(s.pos).toEqual(pt(40, 40));
    const free = spotAt(emptyDrawing(), resolve(emptyDrawing()), pt(47, 33), 14, null);
    expect(free.pos).toEqual(pt(47, 33));
  });

  it('se prinde de un punct existent din raza lui, nu de unul mai depărtat', () => {
    const { dr, a, b } = drawn();
    const r = resolve(dr);
    expect(spotAt(dr, r, pt(50, 205), 14, SQ)).toMatchObject({ id: a });
    expect(spotAt(dr, r, pt(236, 190), 14, SQ)).toMatchObject({ id: b });
    // la 18 px de A: cu mouse-ul (14 px) nu se prinde, cu degetul (22 px) da
    expect(isExisting(spotAt(dr, r, pt(58, 200), SNAP_PX.mouse, SQ))).toBe(false);
    expect(isExisting(spotAt(dr, r, pt(58, 200), SNAP_PX.touch, SQ))).toBe(true);
  });

  it('degetul are raze mai mari decât mouse-ul, iar ținta de selectare are 48 px pe deget', () => {
    expect(snapRadius('mouse')).toBe(14);
    expect(snapRadius('touch')).toBeGreaterThan(snapRadius('mouse'));
    expect(snapRadius('pen')).toBe(snapRadius('touch'));
    expect(hitRadius('touch') * 2).toBeGreaterThanOrEqual(44);
    expect(HIT_PX.touch).toBeGreaterThan(HIT_PX.mouse);
  });

  it('la Unghi ținta e mult mai mare, mai ales pe deget', () => {
    expect(angleHitRadius('touch')).toBe(ANGLE_HIT_PX.touch);
    expect(angleHitRadius('touch')).toBeGreaterThan(hitRadius('touch'));
    expect(angleHitRadius('mouse')).toBeGreaterThan(hitRadius('mouse'));
    expect(angleHitRadius('touch') * 2).toBeGreaterThanOrEqual(80);
  });

  it('punctul rămâne în foaie, chiar dacă degetul iese pe lângă margine', () => {
    expect(clampToSheet(pt(-30, 900), 300, 400, 8)).toEqual(pt(8, 392));
    expect(clampToSheet(pt(120, 150), 300, 400, 8)).toEqual(pt(120, 150));
  });
});

describe('ce se întâmplă când ridici degetul', () => {
  it('două puncte și segmentul sunt un singur pas în istoric', () => {
    const hist = new History(emptyDrawing());
    const dr0 = hist.current;
    const a = spotAt(dr0, resolve(dr0), pt(40, 200), 14, SQ);
    const b = spotAt(dr0, resolve(dr0), pt(240, 200), 14, SQ);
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
    const start = spotAt(dr, r, pt(238, 203), 14, SQ);
    const end = spotAt(dr, r, pt(240, 400), 14, SQ);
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
    const here = spotAt(dr, r, pt(40, 200), 14, SQ);
    const near = spotAt(dr, r, pt(45, 205), 14, SQ);
    expect(isExisting(here) && here.id).toBe(a);
    expect(tooClose(here, near, MIN_DRAG_PX)).toBe(true);
    const away = spotAt(dr, r, pt(140, 100), 14, SQ);
    expect(tooClose(here, away, MIN_DRAG_PX)).toBe(false);
    // două locuri libere la 4 px unul de altul
    const empty = emptyDrawing();
    const p = spotAt(empty, resolve(empty), pt(100, 100), 14, null);
    const q = spotAt(empty, resolve(empty), pt(103, 104), 14, null);
    expect(tooClose(p, q, MIN_DRAG_PX)).toBe(true);
  });
});
