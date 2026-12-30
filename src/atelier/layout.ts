// Ce se scrie pe desen și unde: folosit de foaie și de imaginea salvată. Fără DOM.
import { type Pt, pt, dist, distToSegment } from '../core/geometry';
import { bisectorPoint } from '../core/svg';
import { num, UNIT_PER_CM } from '../core/format';
import { type Drawing, type Id, type Resolved, angleValue } from './model';
import { type Box, Placer, around, beside } from './labels';

export interface Label {
  p: Pt;
  text: string;
  cls: 'at-name' | 'at-len' | 'at-ang';
  size: number;
  /** Obiectul despre care e. */
  of: Id;
}

/** Pătrățelul de unghi drept apare doar unde și numărul ar fi exact 90°. */
export const isRightAngle = (deg: number): boolean => Math.abs(deg - 90) <= DEG_EXACT;
// coordonatele au trei zecimale: abaterile mai mici de atât vin din socoteli, nu din desen
const CM_EXACT = 0.00005;
const DEG_EXACT = 0.01;
/** Scrie valoarea cu `decimals` zecimale; dacă prin asta s-a rotunjit, pune ≈ în față. */
export function approx(v: number, decimals: number, exact: number): string {
  const f = 10 ** decimals;
  return `${Math.abs(v - Math.round(v * f) / f) > exact ? '≈ ' : ''}${num(v, decimals)}`;
}
export const cmText = (units: number): string => `${approx(units / UNIT_PER_CM, 2, CM_EXACT)} cm`;
export const radiusText = (units: number): string => `r ${cmText(units).startsWith('≈') ? '' : '= '}${cmText(units)}`;
export const degText = (deg: number): string => `${approx(deg, 1, DEG_EXACT)}°`;

/** `u` = câte unități de desen are un pixel de ecran. */
export function labelLayout(dr: Drawing, r: Resolved, u: number, view: Box | null = null): Label[] {
  const placer = new Placer(view);
  const out: Label[] = [];
  const put = (of: Id, cls: Label['cls'], text: string, size: number, candidates: Pt[]) => {
    out.push({ of, cls, text, size: size * u, p: placer.place(candidates, text, size * u) });
  };
  for (const o of dr.objs) {
    if (o.kind !== 'point') continue;
    const p = r.points.get(o.id);
    if (p) placer.block(p, 6 * u);
  }
  for (const o of dr.objs) {
    if (o.kind !== 'segment') continue;
    const a = r.points.get(o.a);
    const b = r.points.get(o.b);
    if (a && b) placer.blockLine(a, b, u);
  }
  for (const o of dr.objs) {
    if (o.kind !== 'circle') continue;
    const c = r.points.get(o.c);
    if (c) placer.blockCircle(c, o.r, u);
  }
  // numele punctelor primele: ele trebuie să stea lângă punctul lor
  for (const o of dr.objs) {
    if (o.kind !== 'point') continue;
    const p = r.points.get(o.id);
    if (!p) continue;
    let sx = 0;
    let sy = 0;
    for (const s of dr.objs) {
      if (s.kind !== 'segment' || (s.a !== o.id && s.b !== o.id)) continue;
      const q = r.points.get(s.a === o.id ? s.b : s.a);
      if (!q) continue;
      const l = dist(p, q) || 1;
      sx += (q.x - p.x) / l;
      sy += (q.y - p.y) / l;
    }
    const away = Math.hypot(sx, sy) < 0.25 ? -Math.PI / 4 : Math.atan2(-sy, -sx);
    put(o.id, 'at-name', o.name, 17, around(p, away, 17 * u));
  }
  for (const o of dr.objs) {
    if (o.kind !== 'angle') continue;
    const a = r.points.get(o.a);
    const v = r.points.get(o.v);
    const b = r.points.get(o.b);
    const val = angleValue(r, o);
    // unghiul drept are pătrățelul lui: nu mai scriem 90°
    if (!a || !v || !b || val === null) continue;
    if (isRightAngle(val)) continue;
    put(o.id, 'at-ang', degText(val), 14, [46, 58, 70, 34, 84].map((d) => bisectorPoint(v, a, b, d * u)));
  }
  for (const o of dr.objs) {
    if (o.kind === 'segment') {
      const a = r.points.get(o.a);
      const b = r.points.get(o.b);
      if (!a || !b) continue;
      const t = cmText(dist(a, b));
      const split = dr.objs.some((p) => {
        const q = p.kind === 'point' && p.id !== o.a && p.id !== o.b ? r.points.get(p.id) : null;
        return !!q && distToSegment(q, a, b) < 0.05;
      });
      put(o.id, 'at-len', t, 14, beside(a, b, t, 14 * u, 5 * u, split));
    } else if (o.kind === 'circle') {
      const c = r.points.get(o.c);
      if (!c) continue;
      const t = radiusText(o.r);
      // în afara cercului, depărtat cu jumătate din cât ocupă scrisul în direcția aceea
      const around = [-45, -135, 45, 135, -90, 90, 0, 180].map((d) => {
        const [x, y] = [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)];
        const out = o.r + (6 + t.length * 14 * 0.31 * Math.abs(x) + 8 * Math.abs(y)) * u;
        return pt(c.x + out * x, c.y + out * y);
      });
      put(o.id, 'at-len', t, 14, around);
    }
  }
  return out;
}
