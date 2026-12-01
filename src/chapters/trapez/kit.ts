// Piese comune pentru lecțiile despre trapez: scene de demonstrație și numere „curate” pentru probleme.
import { Scene } from '../../core/scene';
import { s, line, polygon, text, labelOutside, labelBeside, arcPath, rightAnglePath, ticksPath, bisectorPoint } from '../../core/svg';
import { mid, pt, type Pt } from '../../core/geometry';
import { num } from '../../core/format';
import type { Rng } from '../../core/rng';
import type { Verts, Kind } from './model';

export const SCENE_W = 400;
export const SCENE_H = 280;

/** Formă de trapez pentru demonstrații: [ax, bx, dx, cx, yTop], cu yBot = 230. */
type Shape = [number, number, number, number, number];

const SHAPES: Record<Kind, Shape[]> = {
  oarecare: [
    [40, 260, 100, 200, 90],
    [30, 250, 130, 210, 110],
    [60, 280, 40, 140, 80],
    [40, 240, 70, 200, 70],
    [50, 270, 170, 240, 100],
  ],
  isoscel: [
    [50, 330, 120, 260, 90],
    [70, 310, 150, 230, 70],
    [40, 340, 90, 290, 110],
    [90, 290, 140, 240, 60],
  ],
  dreptunghic: [
    [80, 320, 80, 200, 90],
    [70, 330, 70, 260, 110],
    [100, 300, 100, 160, 70],
  ],
};

export function shapeVerts(kind: Kind, variant: number, yBot = 230, dx = 0): Verts {
  const list = SHAPES[kind];
  const [ax, bx, ddx, cx, yTop] = list[variant % list.length];
  return { A: pt(ax + dx, yBot), B: pt(bx + dx, yBot), C: pt(cx + dx, yTop), D: pt(ddx + dx, yTop) };
}

/** O scenă cu trapezul deja desenat și ajutoare pentru piesele care apar pe rând. */
export class TrapScene {
  readonly sc: Scene;
  readonly v: Verts;
  readonly center: Pt;

  constructor(v: Verts, label = 'demonstrație', showTrap = true) {
    this.sc = new Scene(SCENE_W, SCENE_H, label);
    this.v = v;
    this.center = mid(mid(v.A, v.C), mid(v.B, v.D));
    this.sc.add('trap', polygon([v.A, v.B, v.C, v.D], 'trap'), 'main', showTrap);
    for (const n of ['A', 'B', 'C', 'D'] as const) {
      this.sc.add(`L${n}`, text(labelOutside(v[n], this.center, 16), n, 'lbl vlbl'), 'labels', showTrap);
    }
  }

  seg(id: string, a: Pt, b: Pt, cls = 'ink-line', layer: 'aux' | 'main' = 'main'): this {
    this.sc.add(id, line(a, b, cls), layer);
    return this;
  }

  point(id: string, p: Pt, name: string, away?: Pt, d = 14): this {
    this.sc.add(`${id}-dot`, s('circle', { cx: p.x, cy: p.y, r: 3.5, class: 'pt' }), 'marks');
    const lp = away ? labelOutside(p, away, d) : pt(p.x, p.y - d);
    this.sc.add(`${id}-lbl`, text(lp, name, 'lbl small'), 'labels');
    return this;
  }

  label(id: string, p: Pt, t: string, cls = 'lbl val'): this {
    this.sc.add(id, text(p, t, cls), 'labels');
    return this;
  }

  sideLabel(id: string, a: Pt, b: Pt, t: string, cls = 'lbl val', d = 14): this {
    return this.label(id, labelBeside(a, b, this.center, d), t, cls);
  }

  fill(id: string, list: Pt[], cls = 'fill-piece'): this {
    this.sc.add(id, polygon(list, cls), 'fill');
    return this;
  }

  arc(id: string, v: Pt, a: Pt, b: Pt, r = 18, cls = 'arc', count = 1): this {
    let d = '';
    for (let i = 0; i < count; i++) d += arcPath(v, a, b, r + i * 4) + ' ';
    this.sc.add(id, s('path', { d: d.trim(), class: cls }), 'marks');
    return this;
  }

  angleText(id: string, v: Pt, a: Pt, b: Pt, t: string, r = 32, cls = 'lbl val small'): this {
    return this.label(id, bisectorPoint(v, a, b, r), t, cls);
  }

  right(id: string, v: Pt, a: Pt, b: Pt, size = 9): this {
    this.sc.add(id, s('path', { d: rightAnglePath(v, a, b, size), class: 'mark' }), 'marks');
    return this;
  }

  ticks(id: string, a: Pt, b: Pt, count = 1, cls = 'mark'): this {
    this.sc.add(id, s('path', { d: ticksPath(a, b, count), class: cls }), 'marks');
    return this;
  }
}

/** Pregătește o piesă pentru rotire/simetrie în jurul punctului O (coordonate SVG). */
export function pivot(el: SVGElement, o: Pt): void {
  el.style.transformBox = 'view-box';
  el.style.transformOrigin = `${o.x}px ${o.y}px`;
}

// ——— Numere pentru probleme ———

/** Baze întregi, cu B > b, potrivite pentru clasa a VII-a. */
export function bases(rng: Rng, opts: { minB?: number; maxB?: number; even?: boolean } = {}): { B: number; b: number } {
  const minB = opts.minB ?? 7;
  const maxB = opts.maxB ?? 20;
  for (;;) {
    const B = rng.int(minB, maxB);
    const b = rng.int(2, B - 2);
    if (opts.even && (B + b) % 2 !== 0) continue;
    return { B, b };
  }
}

/** Triplete pitagoreice mici (catetă, catetă, ipotenuză). */
export const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
  [12, 16, 20],
  [4, 3, 5],
  [8, 6, 10],
  [12, 5, 13],
  [12, 9, 15],
];

/** Trapez isoscel cu toate lungimile întregi: proiecția p, înălțimea h, latura l (triplet), b ales. */
export function isoWithLeg(rng: Rng): { B: number; b: number; h: number; l: number; p: number } {
  const [p, h, l] = rng.pick(TRIPLES);
  const b = rng.int(2, 12);
  return { B: b + 2 * p, b, h, l, p };
}

/** Trapez dreptunghic cu latura oblică întreagă: B − b și h formează un triplet. */
export function rightWithSlant(rng: Rng): { B: number; b: number; h: number; c: number } {
  const [d, h, c] = rng.pick(TRIPLES);
  const b = rng.int(2, 14);
  return { B: b + d, b, h, c };
}

/**
 * Trapeze isoscele cu baze, înălțime, latură și diagonală toate întregi.
 * Diagonala: d² = ((B + b) / 2)² + h²; latura: l² = ((B − b) / 2)² + h². Căutate o singură dată.
 */
export const ISO_FULL: { B: number; b: number; h: number; l: number; d: number }[] = (() => {
  const out: { B: number; b: number; h: number; l: number; d: number }[] = [];
  const sq = (x: number) => Number.isInteger(Math.sqrt(x));
  for (let h = 1; h <= 24; h++)
    for (let m = 2; m <= 30; m++)
      for (let p = 1; p < m; p++) {
        if (!sq(m * m + h * h) || !sq(p * p + h * h)) continue;
        out.push({ B: m + p, b: m - p, h, l: Math.sqrt(p * p + h * h), d: Math.sqrt(m * m + h * h) });
      }
  return out.filter((t) => t.B <= 40 && t.b >= 2);
})();

/**
 * Trapez oarecare cu laturile oblice întregi și înălțimea întreagă, care chiar există:
 * fiecare latură oblică e ipotenuza unui triunghi dreptunghic cu cateta h și o proiecție p pe baza mare.
 * Proiecțiile cad în interiorul bazei mari, deci B − b = p1 + p2.
 */
export const LEGS_H: { h: number; p1: number; l1: number; p2: number; l2: number }[] = (() => {
  const out: { h: number; p1: number; l1: number; p2: number; l2: number }[] = [];
  for (let h = 2; h <= 12; h++) {
    const ps: [number, number][] = [[0, h]];
    for (let p = 1; p <= 16; p++) {
      const l = Math.sqrt(p * p + h * h);
      if (Number.isInteger(l)) ps.push([p, l]);
    }
    for (const [p1, l1] of ps) for (const [p2, l2] of ps) if (p1 + p2 > 0 && p1 + p2 <= 20) out.push({ h, p1, l1, p2, l2 });
  }
  return out;
})();

export function trapWithLegs(rng: Rng): { B: number; b: number; h: number; l1: number; l2: number } {
  const t = rng.pick(LEGS_H);
  const b = rng.int(2, 10);
  return { B: b + t.p1 + t.p2, b, h: t.h, l1: t.l1, l2: t.l2 };
}

/**
 * Forma unui trapez desenat cu unghiurile ∢A și ∢B reale (în grade), baza mare B și înălțimea h.
 * Întoarce baza mică și deplasarea lui D, pentru `sketch`.
 */
export function shapeFromAngles(angA: number, angB: number, B = 12, h = 4): { b: number; offset: number } {
  const cot = (deg: number) => 1 / Math.tan((deg * Math.PI) / 180);
  const offset = h * cot(angA);
  const cx = B - h * cot(angB);
  return { b: Math.max(1, cx - offset), offset };
}

/** Scrie un număr așa cum îl scriem în text. */
export const n = (v: number): string => num(v);

/** Formula pusă ca fracție (pentru texte). */
export const frac = (top: string, bottom: string): string =>
  `<span class="frac"><span>${top}</span><span>${bottom}</span></span>`;

export const calc = (html: string): string => ` <span class="calc">${html}</span> `;
