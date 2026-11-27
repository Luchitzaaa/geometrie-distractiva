// Piese comune lecțiilor despre cerc: centrul O fix, punctele se mișcă pe cerc din 10 în 10 grade,
// ca unghiurile și arcele să iasă numere întregi.
import { pt, dist, type Pt } from '../../core/geometry';
import type { Points } from '../../core/dragfig';
import { onCircle, snapOnCircle, angleOf } from '../common';

export const CO = pt(200, 140);
export const CR = 100;

/** Mută punctul pe cerc; refuză dacă ar cădea peste alt punct de pe cerc. */
export function dragOnCircle(p: Points, name: string, to: Pt): Points {
  const q = snapOnCircle(p.O, CR, to, 10);
  for (const [n, v] of Object.entries(p)) if (n !== name && n !== 'O' && dist(v, q) < 1) return p;
  return { ...p, [name]: q };
}

export const at = (deg: number, o: Pt = CO, r = CR): Pt => onCircle(o, r, deg);

/** Unghiul unui punct de pe cerc, rotunjit (punctele stau din 10 în 10 grade). */
export const degOf = (o: Pt, p: Pt): number => Math.round(angleOf(o, p)) % 360;
