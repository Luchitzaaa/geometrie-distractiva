// Piese comune lecțiilor despre triunghi.
import { type Pt, pt, angleDeg } from '../../core/geometry';
import { arcPath, bisectorPoint } from '../../core/svg';
import { pathOv, textOv, type Ov, type Points } from '../../core/dragfig';
import { roundKeepSum } from '../common';

/** Triunghiuri pentru demonstrații (coordonate SVG): A stânga-jos, B dreapta-jos, C sus. */
export const TRI: [Pt, Pt, Pt][] = [
  [pt(50, 235), pt(350, 235), pt(230, 75)],
  [pt(40, 235), pt(330, 235), pt(130, 65)],
  [pt(70, 235), pt(360, 235), pt(300, 85)],
  [pt(60, 235), pt(340, 235), pt(190, 55)],
];

/** Triunghiul cu baza AB = `base` cm și unghiurile ∢A, ∢B date (în grade), în cm cu y în sus. */
export function triFromAngles(a: number, b: number, base = 8): { A: Pt; B: Pt; C: Pt } {
  const ra = (a * Math.PI) / 180;
  const rb = (b * Math.PI) / 180;
  // C = A + t(cos a, sin a) = B + s(−cos b, sin b)
  const t = (base * Math.sin(rb)) / Math.sin(ra + rb);
  return { A: pt(0, 0), B: pt(base, 0), C: pt(t * Math.cos(ra), t * Math.sin(ra)) };
}

/** Unghiurile triunghiului ABC, rotunjite la grad cu suma exact 180°. */
export function triAngles(p: Points): [number, number, number] {
  const r = roundKeepSum([angleDeg(p.B, p.A, p.C), angleDeg(p.A, p.B, p.C), angleDeg(p.A, p.C, p.B)], 180);
  return [r[0], r[1], r[2]];
}

/** Arcele și valorile celor trei unghiuri, cu rotunjirea care păstrează suma. */
export function triAngleOvs(cls: [string, string, string] = ['arc em', 'arc', 'arc'], counts: [number, number, number] = [1, 2, 3]): Ov[] {
  const spec: [string, string, string][] = [
    ['A', 'B', 'C'],
    ['B', 'A', 'C'],
    ['C', 'A', 'B'],
  ];
  return spec.flatMap(([v, a, b], i) => [
    pathOv((p) => {
      let d = '';
      for (let k = 0; k < counts[i]; k++) d += arcPath(p[v], p[a], p[b], 18 + k * 4) + ' ';
      return d.trim();
    }, cls[i]),
    textOv((p) => ({ at: bisectorPoint(p[v], p[a], p[b], 40), t: `${triAngles(p)[i]}°` }), `lbl val small${cls[i].includes('em') ? ' em' : ''}`),
  ]);
}
