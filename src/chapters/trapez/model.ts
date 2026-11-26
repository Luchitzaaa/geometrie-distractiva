// Trapezul ABCD cu AB ∥ CD, AB = baza mare (jos), CD = baza mică (sus).
// A stânga-jos, B dreapta-jos, C dreapta-sus, D stânga-sus. Coordonate SVG (y în jos).
import { type Pt, pt, dist, mid, angleDeg, polygonArea, snap, clamp } from '../../core/geometry';
import { UNIT_PER_CM, SQUARE } from '../../core/format';

export type Kind = 'oarecare' | 'isoscel' | 'dreptunghic';
export type V = 'A' | 'B' | 'C' | 'D';

export interface TrapState {
  kind: Kind;
  yBot: number;
  yTop: number;
  ax: number;
  bx: number;
  cx: number;
  dx: number;
}

export interface Verts {
  A: Pt;
  B: Pt;
  C: Pt;
  D: Pt;
}

export const verts = (s: TrapState): Verts => ({
  A: pt(s.ax, s.yBot),
  B: pt(s.bx, s.yBot),
  C: pt(s.cx, s.yTop),
  D: pt(s.dx, s.yTop),
});

/** Toate mărimile, în cm și grade. */
export interface Measures {
  B: number;
  b: number;
  h: number;
  Lm: number;
  Ls: number;
  area: number;
  perim: number;
  AD: number;
  BC: number;
  AC: number;
  BD: number;
  angA: number;
  angB: number;
  angC: number;
  angD: number;
  /** Proiecțiile laturilor neparalele pe baza mare (cu semn: negativ = cade în afara bazei mari). */
  projA: number;
  projB: number;
  v: Verts;
  /** Mijloacele laturilor neparalele (M pe AD, N pe BC). */
  M: Pt;
  N: Pt;
  /** Mijloacele diagonalelor (P pe BD, Q pe AC). */
  P: Pt;
  Q: Pt;
}

export function measure(s: TrapState): Measures {
  const v = verts(s);
  const k = 1 / UNIT_PER_CM;
  const B = dist(v.A, v.B) * k;
  const b = dist(v.D, v.C) * k;
  const h = (s.yBot - s.yTop) * k;
  return {
    B,
    b,
    h,
    Lm: dist(mid(v.A, v.D), mid(v.B, v.C)) * k,
    Ls: dist(mid(v.B, v.D), mid(v.A, v.C)) * k,
    area: polygonArea([v.A, v.B, v.C, v.D]) * k * k,
    perim: (dist(v.A, v.B) + dist(v.B, v.C) + dist(v.C, v.D) + dist(v.D, v.A)) * k,
    AD: dist(v.A, v.D) * k,
    BC: dist(v.B, v.C) * k,
    AC: dist(v.A, v.C) * k,
    BD: dist(v.B, v.D) * k,
    angA: angleDeg(v.D, v.A, v.B),
    angB: angleDeg(v.A, v.B, v.C),
    angC: angleDeg(v.B, v.C, v.D),
    angD: angleDeg(v.C, v.D, v.A),
    projA: (s.dx - s.ax) * k,
    projB: (s.bx - s.cx) * k,
    v,
    M: mid(v.A, v.D),
    N: mid(v.B, v.C),
    P: mid(v.B, v.D),
    Q: mid(v.A, v.C),
  };
}

export interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

const MIN_H = 2 * SQUARE; // înălțimea minimă: 1 cm
const MIN_b = SQUARE; // baza mică: cel puțin 0,5 cm
const MIN_GAP = SQUARE; // B − b: cel puțin 0,5 cm (altfel ar fi paralelogram)

/**
 * Mută un vârf respectând tipul trapezului. Punctele se prind de pătrățele (0,5 cm),
 * așa că lungimile bazelor și înălțimea ies mereu „curate” și se pot verifica de mână.
 */
export function dragVertex(s0: TrapState, which: V, p: Pt, bounds: Bounds): TrapState {
  const s = { ...s0 };
  // Marginile foii se rotunjesc spre interior, pe pătrățele: altfel un punct lipit de margine ar da lungimi ca 0,25 cm.
  const bd: Bounds = {
    minX: Math.ceil(bounds.minX / SQUARE) * SQUARE,
    maxX: Math.floor(bounds.maxX / SQUARE) * SQUARE,
    minY: Math.ceil(bounds.minY / SQUARE) * SQUARE,
    maxY: Math.floor(bounds.maxY / SQUARE) * SQUARE,
  };
  const half = SQUARE / 2;
  const x = clamp(p.x, bd.minX, bd.maxX);
  const y = clamp(p.y, bd.minY, bd.maxY);

  if (which === 'A' || which === 'B') s.yBot = clamp(snap(y, SQUARE), s.yTop + MIN_H, bd.maxY);
  else s.yTop = clamp(snap(y, SQUARE), bd.minY, s.yBot - MIN_H);

  if (s.kind === 'isoscel') {
    const c = (s.ax + s.bx) / 2;
    const hw = Math.abs(snap(x - c, half));
    if (which === 'A' || which === 'B') {
      const topHalf = (s.cx - s.dx) / 2;
      const nh = clamp(hw, topHalf + MIN_GAP / 2, Math.min(c - bd.minX, bd.maxX - c));
      s.ax = c - nh;
      s.bx = c + nh;
    } else {
      const botHalf = (s.bx - s.ax) / 2;
      const nh = clamp(hw, MIN_b / 2, botHalf - MIN_GAP / 2);
      s.dx = c - nh;
      s.cx = c + nh;
    }
    return s;
  }

  const sx = snap(x, SQUARE);
  if (s.kind === 'dreptunghic') {
    if (which === 'A' || which === 'D') {
      // Latura AD rămâne perpendiculară pe baze: mutăm ambele capete deodată.
      // B − b = bx − cx nu se schimbă, deci trebuie doar ca baza mică să rămână pozitivă.
      s.ax = s.dx = clamp(sx, bd.minX, s.cx - MIN_b);
    } else if (which === 'B') {
      s.bx = clamp(sx, s.cx + MIN_GAP, bd.maxX);
    } else {
      s.cx = clamp(sx, s.dx + MIN_b, s.bx - MIN_GAP);
    }
    return s;
  }

  // oarecare
  const Bnow = s.bx - s.ax;
  const bnow = s.cx - s.dx;
  if (which === 'A') s.ax = clamp(sx, bd.minX, s.bx - bnow - MIN_GAP);
  else if (which === 'B') s.bx = clamp(sx, s.ax + bnow + MIN_GAP, bd.maxX);
  else if (which === 'D') s.dx = clamp(sx, Math.max(bd.minX, s.cx - (Bnow - MIN_GAP)), s.cx - MIN_b);
  else s.cx = clamp(sx, s.dx + MIN_b, Math.min(bd.maxX, s.dx + Bnow - MIN_GAP));
  return s;
}

/** Trapezul „de manual” din care pornesc desenele, potrivit pentru o foaie de 400 × 280. */
export function defaultState(kind: Kind): TrapState {
  switch (kind) {
    case 'isoscel':
      return { kind, yBot: 220, yTop: 80, ax: 60, bx: 340, dx: 130, cx: 270 };
    case 'dreptunghic':
      return { kind, yBot: 220, yTop: 80, ax: 80, bx: 340, dx: 80, cx: 220 };
    default:
      return { kind, yBot: 220, yTop: 80, ax: 60, bx: 340, dx: 120, cx: 260 };
  }
}

/** Trapez construit din mărimi (în cm), centrat pe o foaie de lățime w. Folosit la figurile din probleme. */
export function fromMeasures(kind: Kind, B: number, b: number, h: number, offset?: number): Verts {
  const left = kind === 'dreptunghic' ? 0 : kind === 'isoscel' ? (B - b) / 2 : (offset ?? (B - b) / 3);
  return {
    A: pt(0, h),
    B: pt(B, h),
    C: pt(left + b, 0),
    D: pt(left, 0),
  };
}
