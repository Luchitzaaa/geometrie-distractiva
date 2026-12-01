// Desenul prin tragere: unde cade un capăt de segment și ce linie se vede în timpul gestului.
// Fără DOM, ca să poată fi testat.
import { type Pt, pt, add, sub, scale, dot, dist, snap, unit, perp } from '../core/geometry';
import { type Drawing, type Id, type Resolved, type PointDef, addPoint, nearestPoint, nearestLine } from './model';

/** Un loc al foii: un punct care există sau unul care urmează să fie creat. */
export type Spot = { id: Id; pos: Pt } | { def: PointDef; pos: Pt };

/** Cât trebuie să tragi (în pixeli) ca gestul să fie un segment, nu o atingere întâmplătoare. */
export const MIN_DRAG_PX = 10;
/** Raza în care un capăt se prinde de un punct existent: mai mare cu degetul decât cu mouse-ul. */
export const SNAP_PX = { mouse: 12, touch: 20 } as const;

export const snapRadius = (pointerType: string): number => (pointerType === 'mouse' ? SNAP_PX.mouse : SNAP_PX.touch);

/**
 * Unde ajunge un capăt pus în `p`. Întâi un punct existent aflat în raza `tol`; apoi o dreaptă construită
 * (punctul se lipește de ea); altfel un punct liber, prins de pătrățele dacă `grid` e dat (mărimea unui pătrățel).
 */
export function spotAt(dr: Drawing, r: Resolved, p: Pt, tol: number, grid: number | null): Spot {
  const near = nearestPoint(dr, r, p, tol);
  if (near) return { id: near.id, pos: r.points.get(near.id)! };
  const ln = nearestLine(dr, r, p, tol * 0.7);
  if (ln) {
    const l = r.lines.get(ln.id)!;
    const t = dot(sub(p, l.p), l.d);
    const at = grid ? snap(t, grid / 2) : t;
    return { def: { type: 'on', line: ln.id, t: at }, pos: add(l.p, scale(l.d, at)) };
  }
  const q = grid ? pt(snap(p.x, grid), snap(p.y, grid)) : p;
  return { def: { type: 'free', x: q.x, y: q.y }, pos: q };
}

export const isExisting = (s: Spot): s is { id: Id; pos: Pt } => 'id' in s;

/** Pune locul în desen: punctul existent rămâne, cel nou se adaugă. */
export function placeSpot(dr: Drawing, s: Spot): { dr: Drawing; id: Id } {
  return isExisting(s) ? { dr, id: s.id } : addPoint(dr, s.def);
}

/** Capetele sunt același loc: același punct, sau prea aproape ca să iasă un segment. */
export function tooClose(a: Spot, b: Spot, minUnits: number): boolean {
  if (isExisting(a) && isExisting(b) && a.id === b.id) return true;
  return dist(a.pos, b.pos) < minUnits;
}

/** Direcția dreptei paralele sau perpendiculare pe un segment, sau nimic dacă segmentul nu există. */
export function lineDirection(dr: Drawing, r: Resolved, seg: Id, mode: 'parallel' | 'perp'): Pt | null {
  const s = dr.objs.find((o) => o.id === seg && o.kind === 'segment');
  if (!s || s.kind !== 'segment') return null;
  const a = r.points.get(s.a);
  const b = r.points.get(s.b);
  if (!a || !b) return null;
  const u = unit(sub(b, a));
  return mode === 'parallel' ? u : perp(u);
}
