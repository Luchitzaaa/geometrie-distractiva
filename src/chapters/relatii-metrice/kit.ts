// Triunghiul dreptunghic cu vârful drept în A și ipotenuza BC jos: desenul care se trage, schița și rotunjirile.
import { type Pt, pt, mid, dist, clamp } from '../../core/geometry';
import { sketchFig, type SideLabel } from '../../core/sketchfig';
import { dragFig, segOv, dotOv, rightOv, angleOv, type Row, type DragFig } from '../../core/dragfig';
import { splitSquare } from '../../math/exact';
import { num } from '../../core/format';
import type { LessonLink } from '../../core/types';

export const B0 = pt(60, 220);
export const C0 = pt(340, 220);
export const MID = mid(B0, C0);
export const R = 140;

/** Punctul A pe semicercul de diametru BC, deci unghiul din A e drept. `deg` = unghiul la centru, prins din 10 în 10. */
export function onArc(to: Pt, step = 10): Pt {
  const raw = (Math.atan2(MID.y - to.y, to.x - MID.x) * 180) / Math.PI;
  // sub diametru: alegem capătul de aceeași parte
  const safe = raw < -90 ? 180 : raw < 0 ? 0 : raw;
  const deg = clamp(Math.round(safe / step) * step, 30, 150);
  return arcPoint(deg);
}
export const arcPoint = (deg: number): Pt => pt(MID.x + R * Math.cos((deg * Math.PI) / 180), MID.y - R * Math.sin((deg * Math.PI) / 180));
export const foot = (a: Pt): Pt => pt(a.x, B0.y);
/** Lungime în cm: ipotenuza are 10 cm. */
export const cm = (a: Pt, b: Pt): number => (dist(a, b) / (2 * R)) * 10;

export function rightFig(opts: { readout: (a: Pt) => Row[]; check: (a: Pt) => string; angle?: boolean; height?: boolean }): DragFig {
  return dragFig({
    h: 260,
    start: { A: arcPoint(110), B: B0, C: C0 },
    movable: ['A'],
    drag: (p, _n, to) => ({ ...p, A: onArc(to) }),
    shape: ['A', 'B', 'C'],
    overlays: [
      rightOv('A', 'B', 'C'),
      ...(opts.height === false ? [] : [segOv((p) => [p.A, foot(p.A)], 'em-line'), dotOv((p) => foot(p.A), 'D', pt(0, 18))]),
      ...(opts.angle ? [angleOv('B', 'A', 'C', 'arc em')] : []),
    ],
    readout: (p) => opts.readout(p.A),
    check: (p) => opts.check(p.A),
  });
}

/** Schița unui triunghi dreptunghic cu catetele c (AB) și b (AC), în cm, cu înălțimea AD opțională. */
export function rtSketch(c: number, b: number, sides: SideLabel[] = [], withHeight = true): SVGSVGElement {
  const a = Math.hypot(b, c);
  const bd = (c * c) / a;
  const ad = (b * c) / a;
  // desenul nu se turtește: raportul catetelor se ține între limite
  const pts = { A: pt(bd, ad), B: pt(0, 0), C: pt(a, 0), D: pt(bd, 0) };
  return sketchFig({
    pts: withHeight ? pts : { A: pts.A, B: pts.B, C: pts.C },
    shape: ['A', 'B', 'C'],
    segs: withHeight ? [{ a: 'A', b: 'D', cls: 'em-line' }] : [],
    rights: withHeight ? [['A', 'B', 'C'], ['D', 'A', 'C']] : [['A', 'B', 'C']],
    sides,
  });
}

export const side = (a: string, b: string, t: string | number, em = false): SideLabel => ({ a, b, t: typeof t === 'number' ? num(t) : t, em });

/** k√r scris simplu: „2√3”, „5”. */
export const rootText = (n: number): string => {
  const { k, r } = splitSquare(n);
  return r === 1 ? `${k}` : `${k === 1 ? '' : k}√${r}`;
};

/** Scrie coef·√r / den în forma cea mai simplă. */
export function surd(coef: number, r: number, den = 1): string {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const g = gcd(coef, den);
  const c = coef / g;
  const d = den / g;
  const top = r === 1 ? `${c}` : `${c === 1 ? '' : c}√${r}`;
  return d === 1 ? top : `${top}/${d}`;
}

export const link = (lesson: string, why: string, chapter = 'relatii-metrice'): LessonLink => ({ chapter, lesson, why });
