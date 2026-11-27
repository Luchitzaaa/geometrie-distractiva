// Piese comune lecțiilor despre romb: rombul e desenat cu diagonalele pe orizontală și pe verticală.
import { pt, snap, clamp, type Pt } from '../../core/geometry';
import { SQUARE } from '../../core/format';
import type { Points } from '../../core/dragfig';

export const RO = pt(200, 140);

/** Rombul cu semidiagonalele p (orizontal) și q (vertical): A stânga, B jos, C dreapta, D sus. */
export function rhomb(p: number, q: number, o: Pt = RO): { A: Pt; B: Pt; C: Pt; D: Pt; O: Pt } {
  return { A: pt(o.x - p, o.y), B: pt(o.x, o.y + q), C: pt(o.x + p, o.y), D: pt(o.x, o.y - q), O: o };
}

/** Tragi de A (stânga-dreapta) sau de D (sus-jos); figura rămâne romb. */
export function dragRhomb(p: Points, name: string, to: Pt): Points {
  let hp = p.O.x - p.A.x;
  let hq = p.O.y - p.D.y;
  if (name === 'A') hp = clamp(RO.x - snap(to.x, SQUARE), 40, 180);
  else hq = clamp(RO.y - snap(to.y, SQUARE), 40, 110);
  return rhomb(hp, hq);
}

export const RHOMB_START = rhomb(140, 80);

/** Romburi pentru demonstrații: semidiagonalele. */
export const RHOMBS: [number, number][] = [
  [140, 85],
  [110, 100],
  [160, 70],
  [120, 110],
];
