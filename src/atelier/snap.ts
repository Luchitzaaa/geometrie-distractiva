// Unde cade degetul și ce atinge. Fără DOM, ca să poată fi testat.
// Razele primite sunt în unități de desen (pixeli de ecran împărțiți la zoom).
import { type Pt, pt, dist, snap, distToSegment, distToLine, add, sub, scale, cross, angleDeg } from '../core/geometry';
import { type Drawing, type Id, type Resolved, nearestPoint, type SegmentObj, isOnSegment } from './model';
import { type Spot } from './gesture';

export const HALF_CM = 20;
/** Sub câte grade o linie devine orizontală sau verticală. */
export const STRAIGHT_DEG = 4;

export interface SnapRadii {
  point: number;
  cross: number;
  /** Cât de aproape de un colț de pătrățel ca să se prindă de el, când linia are deja un capăt. */
  node: number;
}

export type Caught = Spot & { caught: 'point' | 'cross' | 'grid' | 'none' };

interface Path {
  kind: 'seg' | 'line' | 'circle';
  a: Pt;
  b: Pt;
  r: number;
}

function paths(dr: Drawing, r: Resolved): Path[] {
  const out: Path[] = [];
  for (const o of dr.objs) {
    if (o.kind === 'segment') {
      const a = r.points.get(o.a);
      const b = r.points.get(o.b);
      if (a && b) out.push({ kind: 'seg', a, b, r: 0 });
    } else if (o.kind === 'line') {
      const l = r.lines.get(o.id);
      if (l) out.push({ kind: 'line', a: l.p, b: add(l.p, l.d), r: 0 });
    } else if (o.kind === 'circle') {
      const c = r.points.get(o.c);
      if (c) out.push({ kind: 'circle', a: c, b: c, r: o.r });
    }
  }
  return out;
}

const within = (t: number, p: Path) => p.kind === 'line' || (t >= -1e-6 && t <= 1 + 1e-6);

function meet(p: Path, q: Path): Pt[] {
  if (p.kind === 'circle' && q.kind === 'circle') {
    const d = dist(p.a, q.a);
    if (d < 1e-6 || d > p.r + q.r + 1e-6 || d < Math.abs(p.r - q.r) - 1e-6) return [];
    const x = (p.r * p.r - q.r * q.r + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, p.r * p.r - x * x));
    const u = scale(sub(q.a, p.a), 1 / d);
    const m = add(p.a, scale(u, x));
    return [pt(m.x - u.y * h, m.y + u.x * h), pt(m.x + u.y * h, m.y - u.x * h)];
  }
  if (p.kind === 'circle') return meet(q, p);
  const u = sub(p.b, p.a);
  if (q.kind === 'circle') {
    const w = sub(p.a, q.a);
    const A = u.x * u.x + u.y * u.y;
    const B = 2 * (u.x * w.x + u.y * w.y);
    const D = B * B - 4 * A * (w.x * w.x + w.y * w.y - q.r * q.r);
    if (A < 1e-9 || D < 0) return [];
    return [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)].filter((t) => within(t, p)).map((t) => add(p.a, scale(u, t)));
  }
  const v = sub(q.b, q.a);
  const den = cross(u, v);
  if (Math.abs(den) < 1e-6) return [];
  const t = cross(sub(q.a, p.a), v) / den;
  const s = cross(sub(q.a, p.a), u) / den;
  return within(t, p) && within(s, q) ? [add(p.a, scale(u, t))] : [];
}

/** Toate locurile în care se taie două linii sau cercuri din desen. */
export function crossings(dr: Drawing, r: Resolved): Pt[] {
  const all = paths(dr, r);
  const out: Pt[] = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) out.push(...meet(all[i], all[j]));
  return out;
}

const nearStraight = (from: Pt, to: Pt): boolean => {
  const a = Math.atan2(to.y - from.y, to.x - from.x);
  const off = Math.abs(a - Math.round(a / (Math.PI / 2)) * (Math.PI / 2));
  return dist(from, to) >= HALF_CM && off < (STRAIGHT_DEG * Math.PI) / 180;
};

/** Capătul unei linii care pornește din `from`: orizontal sau vertical aproape drept, lungime din 0,5 în 0,5 cm. */
export function polar(from: Pt, to: Pt): Pt {
  const len = Math.max(HALF_CM, snap(dist(from, to), HALF_CM));
  let a = Math.atan2(to.y - from.y, to.x - from.x);
  const quarter = Math.round(a / (Math.PI / 2)) * (Math.PI / 2);
  if (Math.abs(a - quarter) < (STRAIGHT_DEG * Math.PI) / 180) a = quarter;
  const q = pt(from.x + len * Math.cos(a), from.y + len * Math.sin(a));
  return pt(Math.round(q.x * 1000) / 1000, Math.round(q.y * 1000) / 1000);
}

/**
 * Prinderea, în ordine: punct existent, intersecție, pătrățel.
 * `from` e celălalt capăt al liniei care se trage; `grid` fals oprește prinderea de pătrățele.
 */
export function catchSpot(dr: Drawing, r: Resolved, p: Pt, rad: SnapRadii, grid: boolean, from: Pt | null = null, skip: Id | null = null): Caught {
  const near = nearestPoint(skip ? { ...dr, objs: dr.objs.filter((o) => o.id !== skip) } : dr, r, p, rad.point);
  if (near) return { id: near.id, pos: r.points.get(near.id)!, caught: 'point' };
  const free = (q: Pt, caught: Caught['caught']): Caught => ({ def: { type: 'free', x: q.x, y: q.y }, pos: q, caught });
  let best: Pt | null = null;
  // punctul mutat nu se prinde de intersecțiile liniilor care pleacă din el
  const others = skip ? { ...dr, objs: dr.objs.filter((o) => !(o.kind === 'segment' && (o.a === skip || o.b === skip)) && !(o.kind === 'circle' && o.c === skip)) } : dr;
  for (const q of crossings(others, r)) if (dist(p, q) <= rad.cross && (!best || dist(p, q) < dist(p, best))) best = q;
  if (best) return free(best, 'cross');
  if (!grid) return free(p, 'none');
  // aproape orizontal sau vertical: linia se îndreaptă, chiar dacă un colț de pătrățel e mai aproape
  if (from && nearStraight(from, p)) return free(polar(from, p), 'grid');
  const node = pt(snap(p.x, HALF_CM), snap(p.y, HALF_CM));
  if (!from || dist(p, node) <= rad.node) {
    // lângă un colț de pătrățel, dar aproape drept față de celălalt capăt: rămâne drept
    if (from) {
      if (Math.abs(node.y - from.y) < HALF_CM / 2) return free(pt(node.x, from.y), 'grid');
      if (Math.abs(node.x - from.x) < HALF_CM / 2) return free(pt(from.x, node.y), 'grid');
    }
    return free(node, 'grid');
  }
  return free(polar(from, p), 'grid');
}

/** Raza unui cerc tras din `c` spre `p`: trece prin punctul prins sau are un număr întreg de jumătăți de cm. */
export function radiusFor(dr: Drawing, r: Resolved, c: Pt, p: Pt, tol: number, grid: boolean): number {
  const near = nearestPoint(dr, r, p, tol);
  const q = near ? r.points.get(near.id)! : null;
  if (q && dist(c, q) > 1) return dist(c, q);
  return grid ? snap(dist(c, p), HALF_CM) : dist(c, p);
}

/** Ce șterge Radiera într-un loc: un punct doar dacă îl atingi chiar pe el, altfel linia cea mai apropiată. */
export function eraserHits(dr: Drawing, r: Resolved, p: Pt, pointTol: number, lineTol: number): Id[] {
  const near = nearestPoint(dr, r, p, pointTol);
  if (near) return [near.id];
  let best: Id | null = null;
  let bd = lineTol;
  for (const o of dr.objs) {
    let d = Infinity;
    if (o.kind === 'segment') {
      const a = r.points.get(o.a);
      const b = r.points.get(o.b);
      if (a && b) d = distToSegment(p, a, b);
    } else if (o.kind === 'line') {
      const l = r.lines.get(o.id);
      if (l) d = distToLine(p, l.p, add(l.p, l.d));
    } else if (o.kind === 'circle') {
      const c = r.points.get(o.c);
      if (c) d = Math.abs(dist(p, c) - o.r);
    } else if (o.kind === 'angle') {
      const v = r.points.get(o.v);
      if (v) d = Math.abs(dist(p, v) - 26) + 2;
    }
    if (d <= bd) {
      bd = d;
      best = o.id;
    }
  }
  if (best) return [best];
  const wide = nearestPoint(dr, r, p, lineTol);
  return wide ? [wide.id] : [];
}

export interface AnglePick {
  a: Id;
  v: Id;
  b: Id;
}

const TAU = Math.PI * 2;
const norm = (a: number) => ((a % TAU) + TAU) % TAU;

/**
 * Unghiul cerut de o singură atingere: între două laturi vecine sau pe vârful lor.
 * `reach` e cât de departe de vârf poate fi atingerea, `onVertex` cât înseamnă „chiar pe vârf”.
 */
export function pickAngle(dr: Drawing, r: Resolved, p: Pt, onVertex: number, reach: number): AnglePick | null {
  const marked = (v: Id, a: Id, b: Id) => dr.objs.some((o) => o.kind === 'angle' && o.v === v && ((o.a === a && o.b === b) || (o.a === b && o.b === a)));
  let best: (AnglePick & { score: number }) | null = null;
  for (const o of dr.objs) {
    if (o.kind !== 'point') continue;
    const v = r.points.get(o.id);
    if (!v) continue;
    const d = dist(p, v);
    if (d > reach || (best && d >= best.score)) continue;
    const rays: { id: Id; dir: number }[] = [];
    let ends = 0;
    const segs = dr.objs.filter((s): s is SegmentObj => s.kind === 'segment' && isOnSegment(r, s, o.id));
    // întâi segmentele care se termină în vârf, apoi cele care doar trec prin el
    segs.sort((x, y) => Number(y.a === o.id || y.b === o.id) - Number(x.a === o.id || x.b === o.id));
    for (const s of segs) {
      const atEnd = s.a === o.id || s.b === o.id;
      if (atEnd) ends++;
      for (const id of [s.a, s.b]) {
        const q = r.points.get(id);
        if (id === o.id || !q || dist(v, q) <= 1) continue;
        const dir = norm(Math.atan2(q.y - v.y, q.x - v.x));
        if (!rays.some((x) => Math.abs(Math.atan2(Math.sin(x.dir - dir), Math.cos(x.dir - dir))) < 0.001)) rays.push({ id, dir });
      }
    }
    if (rays.length < 2) continue;
    rays.sort((x, y) => x.dir - y.dir);
    const sectors = rays.map((x, i) => {
      const y = rays[(i + 1) % rays.length];
      return { a: x.id, b: y.id, from: x.dir, size: norm(y.dir - x.dir) };
    });
    // unghiurile de măsurat sunt cele de cel mult 180°; pe cele alungite nu le alegem cât există altele
    const usable = sectors.filter((s) => s.size < Math.PI - 0.01);
    // un punct de la mijlocul unei laturi nu e vârf de unghi alungit
    if (!usable.length && !ends) continue;
    const list = usable.length ? usable : sectors;
    let pick: (typeof sectors)[number] | undefined;
    if (d > onVertex) {
      const dir = norm(Math.atan2(p.y - v.y, p.x - v.x));
      pick = list.find((s) => norm(dir - s.from) <= s.size);
    } else {
      const size = (s: (typeof sectors)[number]) => angleDeg(r.points.get(s.a)!, v, r.points.get(s.b)!);
      const open = list.filter((s) => !marked(o.id, s.a, s.b));
      pick = [...(open.length ? open : list)].sort((x, y) => size(x) - size(y))[0];
    }
    if (pick) best = { a: pick.a, v: o.id, b: pick.b, score: d };
  }
  return best ? { a: best.a, v: best.v, b: best.b } : null;
}
