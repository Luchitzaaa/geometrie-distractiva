// Piese comune lecțiilor despre paralelogram.
import { type Pt, pt, angleDeg } from '../../core/geometry';
import { arcPath, bisectorPoint } from '../../core/svg';
import { pathOv, textOv, ticksOv, type Ov, type Points } from '../../core/dragfig';

/** Paralelograme pentru demonstrații (coordonate SVG): A, B jos, D sus; C = B + D − A. */
export const PAR: [Pt, Pt, Pt][] = [
  [pt(50, 235), pt(260, 235), pt(130, 75)],
  [pt(40, 230), pt(250, 230), pt(150, 90)],
  [pt(70, 235), pt(280, 235), pt(110, 65)],
  [pt(50, 225), pt(250, 225), pt(170, 95)],
];

export function parPoints(variant: number): { A: Pt; B: Pt; C: Pt; D: Pt } {
  const [A, B, D] = PAR[variant % PAR.length];
  return { A, B, D, C: pt(B.x + D.x - A.x, B.y + D.y - A.y) };
}

/** Paralelogramul cu AB = a, AD = d și ∢A = unghi, în cm cu y în sus. */
export function parFromAngle(a: number, d: number, deg: number): { A: Pt; B: Pt; C: Pt; D: Pt } {
  const r = (deg * Math.PI) / 180;
  const D = pt(d * Math.cos(r), d * Math.sin(r));
  return { A: pt(0, 0), B: pt(a, 0), D, C: pt(a + D.x, D.y) };
}

/** ∢A rotunjit; ∢B și ∢D se scriu ca 180° − ∢A, ca suma scrisă să iasă exact. */
export const parAngleA = (p: Points): number => Math.round(angleDeg(p.B, p.A, p.D));

/** Arcele celor patru unghiuri: A și C roșii (egale), B și D duble. */
export function parAngleOvs(): Ov[] {
  const spec: [string, string, string, string, number, (a: number) => number][] = [
    ['A', 'B', 'D', 'arc em', 1, (a) => a],
    ['C', 'D', 'B', 'arc em', 1, (a) => a],
    ['B', 'C', 'A', 'arc', 2, (a) => 180 - a],
    ['D', 'A', 'C', 'arc', 2, (a) => 180 - a],
  ];
  return spec.flatMap(([v, a, b, cls, count, val]) => [
    pathOv((p) => {
      let d = '';
      for (let k = 0; k < count; k++) d += arcPath(p[v], p[a], p[b], 18 + k * 4) + ' ';
      return d.trim();
    }, cls),
    textOv((p) => ({ at: bisectorPoint(p[v], p[a], p[b], 40), t: `${val(parAngleA(p))}°` }), `lbl val small${cls.includes('em') ? ' em' : ''}`),
  ]);
}

export const parTicks = (): Ov[] => [ticksOv('A', 'B', 1), ticksOv('D', 'C', 1), ticksOv('A', 'D', 2), ticksOv('B', 'C', 2)];

export const PAR_START = { A: pt(60, 230), B: pt(280, 230), D: pt(140, 80), C: pt(360, 80) };
