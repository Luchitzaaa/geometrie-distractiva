// Piese comune lecțiilor despre cerc: centrul O fix, punctele se mișcă pe cerc din 10 în 10 grade,
// ca unghiurile și arcele să iasă numere întregi.
import { pt, dist, type Pt } from '../../core/geometry';
import type { Points } from '../../core/dragfig';
import { sketchFig } from '../../core/sketchfig';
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

// ---- Schițe generale pentru problemele de antrenament: puncte pe cerc date prin grade ----
const polar = (deg: number, r: number): Pt => pt(r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180));

export interface CircSpec {
  /** Puncte de pe cerc, după unghiul lor în grade (0° = dreapta, în sens trigonometric). */
  on: Record<string, number>;
  /** Centrul O desenat (cu bulină și nume). */
  center?: boolean;
  /** Segmente între puncte (nume de puncte; „O” e centrul). */
  segs?: [string, string][];
  /** Segmente punctate. */
  dashed?: [string, string][];
  /** Etichete pe segmente (lungimea sau „?”). */
  sides?: { a: string; b: string; t: string; em?: boolean; at?: number; d?: number }[];
  /** Unghiuri: vârf, două puncte, text. */
  angles?: { v: string; a: string; b: string; t?: string; em?: boolean }[];
  /** Note pe arce: la mijlocul arcului dintre două unghiuri. */
  arcs?: { from: number; to: number; t: string; em?: boolean }[];
  /** Punctul exterior (pentru tangente), la distanța dată în raze. */
  extra?: Record<string, Pt>;
  rights?: [string, string, string][];
  w?: number;
}

export function circFig(o: CircSpec): SVGSVGElement {
  const r = 3;
  const pts: Record<string, Pt> = { O: pt(0, 0) };
  for (const [n, d] of Object.entries(o.on)) pts[n] = polar(d, r);
  for (const [n, p] of Object.entries(o.extra ?? {})) pts[n] = pt(p.x * r, p.y * r);
  return sketchFig({
    pts,
    circle: { c: 'O', r },
    segs: [...(o.segs ?? []).map(([a, b]) => ({ a, b, cls: 'ink-line' })), ...(o.dashed ?? []).map(([a, b]) => ({ a, b, cls: 'aux dashed' }))],
    sides: (o.sides ?? []).map((s) => ({ ...s, d: s.d ?? 11 })),
    angles: o.angles,
    rights: o.rights,
    notes: (o.arcs ?? []).map((a) => ({ at: polar((a.from + a.to) / 2, r + 0.7), t: a.t, cls: a.em ? 'lbl val small em' : 'lbl val small' })),
    dots: ['O', ...Object.keys(o.on), ...Object.keys(o.extra ?? {})],
    hide: o.center === false ? ['O'] : undefined,
    w: o.w ?? 260,
  });
}
