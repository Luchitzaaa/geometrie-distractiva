// Modelul atelierului: obiectele desenului și cum se calculează pozițiile lor.
// Fără DOM, ca să poată fi testat. Obiectele care depind de altele se recalculează singure.
import { type Pt, pt, add, sub, scale, unit, perp, mid, dot, distToSegment, distToLine, angleDeg, dist } from '../core/geometry';

export type Id = string;

export type PointDef =
  | { type: 'free'; x: number; y: number }
  | { type: 'mid'; a: Id; b: Id }
  /** Punct lipit de o dreaptă: poziția = punctul de trecere + t · direcția. */
  | { type: 'on'; line: Id; t: number };

export interface PointObj {
  id: Id;
  kind: 'point';
  name: string;
  def: PointDef;
}
export interface SegmentObj {
  id: Id;
  kind: 'segment';
  a: Id;
  b: Id;
}
export interface LineObj {
  id: Id;
  kind: 'line';
  mode: 'parallel' | 'perp';
  ref: Id;
  through: Id;
}
export interface AngleObj {
  id: Id;
  kind: 'angle';
  a: Id;
  v: Id;
  b: Id;
}
export interface CircleObj {
  id: Id;
  kind: 'circle';
  /** Centrul. */
  c: Id;
  /** Raza, în unități de desen. */
  r: number;
}
export type Obj = PointObj | SegmentObj | LineObj | AngleObj | CircleObj;

export interface Drawing {
  objs: Obj[];
  seq: number;
}

export const emptyDrawing = (): Drawing => ({ objs: [], seq: 0 });

export interface Resolved {
  points: Map<Id, Pt>;
  lines: Map<Id, { p: Pt; d: Pt }>;
}

/** Calculează pozițiile. Obiectele sunt mereu create după cele de care depind, deci ajunge o trecere. */
export function resolve(dr: Drawing): Resolved {
  const points = new Map<Id, Pt>();
  const lines = new Map<Id, { p: Pt; d: Pt }>();
  const segs = new Map<Id, SegmentObj>();
  for (const o of dr.objs) {
    if (o.kind === 'point') {
      const d = o.def;
      if (d.type === 'free') points.set(o.id, pt(d.x, d.y));
      else if (d.type === 'mid') {
        const a = points.get(d.a);
        const b = points.get(d.b);
        if (a && b) points.set(o.id, mid(a, b));
      } else {
        const l = lines.get(d.line);
        if (l) points.set(o.id, add(l.p, scale(l.d, d.t)));
      }
    } else if (o.kind === 'segment') {
      segs.set(o.id, o);
    } else if (o.kind === 'line') {
      const s = segs.get(o.ref);
      const p = points.get(o.through);
      if (!s || !p) continue;
      const a = points.get(s.a);
      const b = points.get(s.b);
      if (!a || !b) continue;
      const u = unit(sub(b, a));
      lines.set(o.id, { p, d: o.mode === 'parallel' ? u : perp(u) });
    }
  }
  return { points, lines };
}

const NAMES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function nextName(dr: Drawing): string {
  const used = new Set(dr.objs.filter((o): o is PointObj => o.kind === 'point').map((o) => o.name));
  for (let round = 0; ; round++) {
    for (const ch of NAMES) {
      const name = round === 0 ? ch : `${ch}${round}`;
      if (!used.has(name)) return name;
    }
  }
}

function newId(dr: Drawing, prefix: string): Id {
  dr.seq += 1;
  return `${prefix}${dr.seq}`;
}

// Toate operațiile întorc un desen nou (cel vechi rămâne neatins, pentru istoric).
const clone = (dr: Drawing): Drawing => ({ seq: dr.seq, objs: dr.objs.map((o) => structuredCloneObj(o)) });
function structuredCloneObj(o: Obj): Obj {
  if (o.kind === 'point') return { ...o, def: { ...o.def } } as PointObj;
  return { ...o };
}

export function addPoint(dr0: Drawing, def: PointDef): { dr: Drawing; id: Id } {
  const dr = clone(dr0);
  const id = newId(dr, 'p');
  dr.objs.push({ id, kind: 'point', name: nextName(dr), def });
  return { dr, id };
}

export function addSegment(dr0: Drawing, a: Id, b: Id): Drawing {
  if (a === b) return dr0;
  const exists = dr0.objs.some((o) => o.kind === 'segment' && ((o.a === a && o.b === b) || (o.a === b && o.b === a)));
  if (exists) return dr0;
  const dr = clone(dr0);
  dr.objs.push({ id: newId(dr, 's'), kind: 'segment', a, b });
  return dr;
}

export function addLine(dr0: Drawing, mode: 'parallel' | 'perp', ref: Id, through: Id): Drawing {
  const dr = clone(dr0);
  dr.objs.push({ id: newId(dr, 'l'), kind: 'line', mode, ref, through });
  return dr;
}

export function addMidpoint(dr0: Drawing, seg: Id): Drawing {
  const s = dr0.objs.find((o): o is SegmentObj => o.id === seg && o.kind === 'segment');
  if (!s) return dr0;
  if (dr0.objs.some((o) => o.kind === 'point' && o.def.type === 'mid' && ((o.def.a === s.a && o.def.b === s.b) || (o.def.a === s.b && o.def.b === s.a)))) return dr0;
  return addPoint(dr0, { type: 'mid', a: s.a, b: s.b }).dr;
}

export function addAngle(dr0: Drawing, a: Id, v: Id, b: Id): Drawing {
  if (a === v || b === v || a === b) return dr0;
  const dr = clone(dr0);
  dr.objs.push({ id: newId(dr, 'u'), kind: 'angle', a, v, b });
  return dr;
}

/** Ce obiecte depind direct de `id`. */
function directDeps(o: Obj, id: Id): boolean {
  switch (o.kind) {
    case 'point':
      return (o.def.type === 'mid' && (o.def.a === id || o.def.b === id)) || (o.def.type === 'on' && o.def.line === id);
    case 'segment':
      return o.a === id || o.b === id;
    case 'line':
      return o.ref === id || o.through === id;
    case 'angle':
      return o.a === id || o.v === id || o.b === id;
    case 'circle':
      return o.c === id;
  }
}

export function addCircle(dr0: Drawing, c: Id, r: number): Drawing {
  if (!(r > 0) || dr0.objs.some((o) => o.kind === 'circle' && o.c === c && Math.abs(o.r - r) < 0.5)) return dr0;
  const dr = clone(dr0);
  dr.objs.push({ id: newId(dr, 'c'), kind: 'circle', c, r });
  return dr;
}

/** Tot ce dispare odată cu obiectele date: ele și ce depinde de ele. */
function cascade(dr0: Drawing, ids: Iterable<Id>): Set<Id> {
  const gone = new Set<Id>(ids);
  let changed = true;
  while (changed) {
    changed = false;
    for (const o of dr0.objs) {
      if (gone.has(o.id)) continue;
      for (const g of gone) {
        if (directDeps(o, g)) {
          gone.add(o.id);
          changed = true;
          break;
        }
      }
    }
  }
  // unghiul ține de cele două laturi ale lui: dacă dispare una, dispare și el
  const segs = dr0.objs.filter((o): o is SegmentObj => o.kind === 'segment');
  const r = segs.some((s) => gone.has(s.id)) ? resolve(dr0) : null;
  if (!r) return gone;
  // latura unui unghi poate fi și o bucată de segment (piciorul unei înălțimi stă pe bază)
  const covers = (s: SegmentObj, v: Id, end: Id) => isOnSegment(r, s, v) && isOnSegment(r, s, end);
  for (const o of dr0.objs) {
    if (o.kind !== 'angle') continue;
    const lost = [o.a, o.b].some((end) => segs.some((s) => gone.has(s.id) && covers(s, o.v, end)) && !segs.some((s) => !gone.has(s.id) && covers(s, o.v, end)));
    if (lost) gone.add(o.id);
  }
  return gone;
}

const without = (dr0: Drawing, gone: Set<Id>): Drawing => {
  const dr = clone(dr0);
  dr.objs = dr.objs.filter((o) => !gone.has(o.id));
  return dr;
};

/** Șterge un obiect și tot ce depinde de el. */
export function remove(dr0: Drawing, id: Id): Drawing {
  return without(dr0, cascade(dr0, [id]));
}

/**
 * Ce ia Radiera când atinge obiectele date: ele, ce depinde de ele și punctele care rămân singure.
 * Un punct pus singur dinainte rămâne, dacă nu e atins.
 */
/** Punctul e pe segment (la un capăt sau între ele). */
export function isOnSegment(r: Resolved, s: SegmentObj, id: Id): boolean {
  if (s.a === id || s.b === id) return true;
  const p = r.points.get(id);
  const a = r.points.get(s.a);
  const b = r.points.get(s.b);
  return !!p && !!a && !!b && distToSegment(p, a, b) < 0.05;
}

export function eraseSet(dr: Drawing, ids: Iterable<Id>): Set<Id> {
  const gone = cascade(dr, ids);
  for (;;) {
    const before = gone.size;
    for (const p of dr.objs) {
      if (p.kind !== 'point' || gone.has(p.id)) continue;
      const users = dr.objs.filter((o) => directDeps(o, p.id));
      // unghiul nu ține un punct în viață: fără laturi, n-are ce să măsoare
      if (users.length && users.every((o) => gone.has(o.id))) gone.add(p.id);
    }
    for (const id of cascade(dr, gone)) gone.add(id);
    if (gone.size === before) return gone;
  }
}

export function erase(dr: Drawing, ids: Iterable<Id>): Drawing {
  const gone = eraseSet(dr, ids);
  return gone.size ? without(dr, gone) : dr;
}

/** Mută un punct. Punctele libere merg oriunde, cele lipite de o dreaptă alunecă pe ea, mijloacele nu se mută. */
export function movePoint(dr0: Drawing, id: Id, to: Pt): Drawing {
  const o = dr0.objs.find((x): x is PointObj => x.id === id && x.kind === 'point');
  if (!o || o.def.type === 'mid') return dr0;
  const dr = clone(dr0);
  const p = dr.objs.find((x): x is PointObj => x.id === id)!;
  if (p.def.type === 'free') p.def = { type: 'free', x: to.x, y: to.y };
  else if (p.def.type === 'on') {
    const l = resolve(dr0).lines.get(p.def.line);
    if (l) p.def = { type: 'on', line: p.def.line, t: dot(sub(to, l.p), l.d) };
  }
  return dr;
}

export const isMovable = (o: Obj): boolean => o.kind === 'point' && o.def.type !== 'mid';

export function nearestPoint(dr: Drawing, r: Resolved, p: Pt, tol: number): PointObj | null {
  let best: PointObj | null = null;
  let bd = tol;
  for (const o of dr.objs) {
    if (o.kind !== 'point') continue;
    const q = r.points.get(o.id);
    if (!q) continue;
    const d = dist(p, q);
    if (d <= bd) {
      bd = d;
      best = o;
    }
  }
  return best;
}

export function nearestSegment(dr: Drawing, r: Resolved, p: Pt, tol: number): SegmentObj | null {
  let best: SegmentObj | null = null;
  let bd = tol;
  for (const o of dr.objs) {
    if (o.kind !== 'segment') continue;
    const a = r.points.get(o.a);
    const b = r.points.get(o.b);
    if (!a || !b) continue;
    const d = distToSegment(p, a, b);
    if (d <= bd) {
      bd = d;
      best = o;
    }
  }
  return best;
}

export function nearestLine(dr: Drawing, r: Resolved, p: Pt, tol: number): LineObj | null {
  let best: LineObj | null = null;
  let bd = tol;
  for (const o of dr.objs) {
    if (o.kind !== 'line') continue;
    const l = r.lines.get(o.id);
    if (!l) continue;
    const d = distToLine(p, l.p, add(l.p, l.d));
    if (d <= bd) {
      bd = d;
      best = o;
    }
  }
  return best;
}

export function nearestAngle(dr: Drawing, r: Resolved, p: Pt, tol: number): AngleObj | null {
  let best: AngleObj | null = null;
  let bd = tol;
  for (const o of dr.objs) {
    if (o.kind !== 'angle') continue;
    const v = r.points.get(o.v);
    if (!v) continue;
    const d = Math.abs(dist(p, v) - 26);
    if (d <= bd) {
      bd = d;
      best = o;
    }
  }
  return best;
}

export function angleValue(r: Resolved, o: AngleObj): number | null {
  const a = r.points.get(o.a);
  const v = r.points.get(o.v);
  const b = r.points.get(o.b);
  if (!a || !v || !b) return null;
  return angleDeg(a, v, b);
}

export class History {
  private past: Drawing[] = [];
  private future: Drawing[] = [];
  constructor(public current: Drawing) {}

  /** Salvează starea curentă în istoric și trece la una nouă. */
  push(next: Drawing): void {
    if (next === this.current) return;
    this.past.push(this.current);
    if (this.past.length > 200) this.past.shift();
    this.future = [];
    this.current = next;
  }
  /** Înlocuiește starea curentă fără intrare nouă în istoric (în timpul unei tragi). */
  replace(next: Drawing): void {
    this.current = next;
  }
  /** La finalul unei tragi: starea de dinainte intră în istoric ca un singur pas. */
  commitFrom(before: Drawing): void {
    if (before === this.current) return;
    this.past.push(before);
    if (this.past.length > 200) this.past.shift();
    this.future = [];
  }
  undo(): boolean {
    const prev = this.past.pop();
    if (!prev) return false;
    this.future.push(this.current);
    this.current = prev;
    return true;
  }
  redo(): boolean {
    const next = this.future.pop();
    if (!next) return false;
    this.past.push(this.current);
    this.current = next;
    return true;
  }
  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }
}
