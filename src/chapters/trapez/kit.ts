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

/** Scrie un număr așa cum îl scriem în text. */
export const n = (v: number): string => num(v);

/** Formula pusă ca fracție (pentru texte). */
export const frac = (top: string, bottom: string): string =>
  `<span class="frac"><span>${top}</span><span>${bottom}</span></span>`;

export const calc = (html: string): string => `<span class="calc">${html}</span>`;
