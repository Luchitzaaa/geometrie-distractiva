// Geometrie plană de bază. Fără dependențe de DOM, ca să poată fi testată direct.

export interface Pt {
  x: number;
  y: number;
}

export const pt = (x: number, y: number): Pt => ({ x, y });
export const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
export const dot = (a: Pt, b: Pt): number => a.x * b.x + a.y * b.y;
export const cross = (a: Pt, b: Pt): number => a.x * b.y - a.y * b.x;
export const len = (a: Pt): number => Math.hypot(a.x, a.y);
export const dist = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);
export const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
export const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

export function unit(a: Pt): Pt {
  const l = len(a);
  return l === 0 ? { x: 0, y: 0 } : { x: a.x / l, y: a.y / l };
}

/** Vector perpendicular (rotit cu 90°). */
export const perp = (a: Pt): Pt => ({ x: -a.y, y: a.x });

/** Unghiul ∢AVB, în grade, între 0 și 180. */
export function angleDeg(a: Pt, v: Pt, b: Pt): number {
  const u = sub(a, v);
  const w = sub(b, v);
  const lu = len(u);
  const lw = len(w);
  if (lu === 0 || lw === 0) return 0;
  const c = Math.min(1, Math.max(-1, dot(u, w) / (lu * lw)));
  return (Math.acos(c) * 180) / Math.PI;
}

/** Direcția unui vector, în grade (sistem SVG: y în jos). */
export const heading = (a: Pt): number => (Math.atan2(a.y, a.x) * 180) / Math.PI;

/** Piciorul perpendicularei din P pe dreapta AB. */
export function projectOnLine(p: Pt, a: Pt, b: Pt): Pt {
  const d = sub(b, a);
  const l2 = dot(d, d);
  if (l2 === 0) return { ...a };
  const t = dot(sub(p, a), d) / l2;
  return add(a, scale(d, t));
}

/** Parametrul t al proiecției lui P pe AB (0 = A, 1 = B). */
export function paramOnLine(p: Pt, a: Pt, b: Pt): number {
  const d = sub(b, a);
  const l2 = dot(d, d);
  return l2 === 0 ? 0 : dot(sub(p, a), d) / l2;
}

export function distToLine(p: Pt, a: Pt, b: Pt): number {
  return dist(p, projectOnLine(p, a, b));
}

export function distToSegment(p: Pt, a: Pt, b: Pt): number {
  const t = Math.min(1, Math.max(0, paramOnLine(p, a, b)));
  return dist(p, lerp(a, b, t));
}

/** Intersecția dreptelor (P1P2) și (P3P4); null dacă sunt paralele. */
export function lineIntersection(p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt | null {
  const d1 = sub(p2, p1);
  const d2 = sub(p4, p3);
  const den = cross(d1, d2);
  if (Math.abs(den) < 1e-12) return null;
  const t = cross(sub(p3, p1), d2) / den;
  return add(p1, scale(d1, t));
}

/** Rotește P în jurul lui C cu `deg` grade. */
export function rotate(p: Pt, c: Pt, deg: number): Pt {
  const r = (deg * Math.PI) / 180;
  const cs = Math.cos(r);
  const sn = Math.sin(r);
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return { x: c.x + dx * cs - dy * sn, y: c.y + dx * sn + dy * cs };
}

/** Aria unui poligon (formula lui Gauss / shoelace), mereu pozitivă. */
export function polygonArea(pts: Pt[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
}

export function perimeter(pts: Pt[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) s += dist(pts[i], pts[(i + 1) % pts.length]);
  return s;
}

export function isParallel(a: Pt, b: Pt, c: Pt, d: Pt, eps = 1e-9): boolean {
  const u = unit(sub(b, a));
  const w = unit(sub(d, c));
  return Math.abs(cross(u, w)) < eps;
}

export const approx = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;

/** Rotunjire la cel mai apropiat multiplu de `step`. */
export const snap = (v: number, step: number): number => Math.round(v / step) * step;

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
