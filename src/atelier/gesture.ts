// Cum se prinde un deget de foaie: unde cade un capăt de segment și cât de mari sunt ținutele.
// Fără DOM, ca să poată fi testat. Toate razele sunt în pixeli de ecran, nu în unități de desen.
import { type Pt, pt, dist, snap } from '../core/geometry';
import { type Drawing, type Id, type Resolved, type PointDef, addPoint, nearestPoint } from './model';

/** Un loc al foii: un punct care există sau unul care urmează să fie creat. */
export type Spot = { id: Id; pos: Pt } | { def: PointDef; pos: Pt };

/** Cât trebuie să tragi (în pixeli) ca gestul să fie un segment, nu o atingere întâmplătoare. */
export const MIN_DRAG_PX = 10;
/** Raza în care un capăt se prinde de un punct existent. Mai mare cu degetul, care acoperă ce atinge. */
export const SNAP_PX = { mouse: 14, touch: 22 } as const;
/** Raza de selectare a unui punct, segment sau unghi: pe deget înseamnă o țintă de 48 px. */
export const HIT_PX = { mouse: 16, touch: 24 } as const;

/** La Unghi alegi segmente subțiri, cu degetul care le acoperă: raza e mare, ținta are aproape 90 px. */
export const ANGLE_HIT_PX = { mouse: 28, touch: 44 } as const;

export const isTouch = (pointerType: string): boolean => pointerType !== 'mouse';
export const snapRadius = (pointerType: string): number => (isTouch(pointerType) ? SNAP_PX.touch : SNAP_PX.mouse);
export const hitRadius = (pointerType: string): number => (isTouch(pointerType) ? HIT_PX.touch : HIT_PX.mouse);
export const angleHitRadius = (pointerType: string): number => (isTouch(pointerType) ? ANGLE_HIT_PX.touch : ANGLE_HIT_PX.mouse);

/**
 * Unde ajunge un capăt pus în `p`. Întâi un punct existent aflat în raza `tol` (în unități de desen);
 * altfel un punct liber, prins de pătrățele dacă `grid` e dat (mărimea unui pătrățel).
 */
export function spotAt(dr: Drawing, r: Resolved, p: Pt, tol: number, grid: number | null): Spot {
  const near = nearestPoint(dr, r, p, tol);
  if (near) return { id: near.id, pos: r.points.get(near.id)! };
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

/** Ține un punct în interiorul foii, ca să nu-l mai poți pierde pe lângă margine. */
export function clampToSheet(p: Pt, w: number, h: number, margin: number): Pt {
  return pt(Math.min(Math.max(p.x, margin), w - margin), Math.min(Math.max(p.y, margin), h - margin));
}
