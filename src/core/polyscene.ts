// Scena de demonstrație pentru orice figură cu puncte cu nume (triunghi, paralelogram, cerc...).
// Aceleași piese ca la trapez (chapters/trapez/kit.ts), dar fără să știe ce figură e.
import { Scene } from './scene';
import { s, line, polygon, text, labelOutside, labelBeside, arcPath, rightAnglePath, ticksPath, bisectorPoint } from './svg';
import { pt, type Pt } from './geometry';

export const PS_W = 400;
export const PS_H = 280;

export class PolyScene {
  readonly sc: Scene;
  readonly p: Record<string, Pt>;
  readonly center: Pt;

  /**
   * `shape`: conturul desenat de la început (nume de puncte). `circle`: centru și rază, desenat de la început.
   * Toate punctele din `shape` primesc etichete.
   */
  constructor(p: Record<string, Pt>, opts: { shape?: string[]; circle?: { c: string; r: number }; label?: string; center?: Pt } = {}) {
    this.sc = new Scene(PS_W, PS_H, opts.label ?? 'demonstrație');
    this.p = p;
    const names = opts.shape ?? [];
    this.center =
      opts.center ?? (opts.circle ? p[opts.circle.c] : names.length ? pt(names.reduce((a, n) => a + p[n].x, 0) / names.length, names.reduce((a, n) => a + p[n].y, 0) / names.length) : pt(PS_W / 2, PS_H / 2));
    if (opts.circle) this.sc.add('circle', s('circle', { cx: p[opts.circle.c].x, cy: p[opts.circle.c].y, r: opts.circle.r, class: 'trap' }), 'main', true);
    if (names.length) this.sc.add('shape', polygon(names.map((n) => p[n]), opts.circle ? 'ink-line no-fill' : 'trap'), 'main', true);
    for (const n of names) this.sc.add(`L${n}`, text(labelOutside(p[n], this.center, 16), n, 'lbl vlbl'), 'labels', true);
  }

  /** Leagă piesele de notațiile din text: `P.tag({ AB: 'seg:AB', f1: 'tri:AOB' })`. Segmentele și arcele primesc țintă mai groasă. */
  tag(map: Record<string, string>): this {
    for (const [id, key] of Object.entries(map)) this.sc.tag(id, key, true);
    return this;
  }

  seg(id: string, a: Pt, b: Pt, cls = 'ink-line', layer: 'aux' | 'main' = 'main'): this {
    this.sc.add(id, line(a, b, cls), layer);
    return this;
  }

  /** Segment între două puncte cu nume. */
  ab(id: string, a: string, b: string, cls = 'ink-line', layer: 'aux' | 'main' = 'main'): this {
    return this.seg(id, this.p[a], this.p[b], cls, layer);
  }

  /** Un punct nou, cu bulină și etichetă (ascunse până la pasul lor). */
  point(id: string, q: Pt, name: string, away?: Pt, d = 14): this {
    this.sc.add(`${id}-dot`, s('circle', { cx: q.x, cy: q.y, r: 3.5, class: 'pt' }), 'marks');
    const lp = away ? labelOutside(q, away, d) : pt(q.x, q.y - d);
    this.sc.add(`${id}-lbl`, text(lp, name, 'lbl small'), 'labels');
    return this;
  }

  label(id: string, q: Pt, t: string, cls = 'lbl val'): this {
    this.sc.add(id, text(q, t, cls), 'labels');
    return this;
  }

  sideLabel(id: string, a: Pt, b: Pt, t: string, cls = 'lbl val', d = 14): this {
    return this.label(id, labelBeside(a, b, this.center, d), t, cls);
  }

  fill(id: string, list: Pt[], cls = 'fill-piece'): this {
    this.sc.add(id, polygon(list, cls), 'fill');
    return this;
  }

  poly(id: string, list: Pt[], cls = 'ink-line no-fill'): this {
    this.sc.add(id, polygon(list, cls), 'main');
    return this;
  }

  circle(id: string, c: Pt, r: number, cls = 'ink-line no-fill', layer: 'aux' | 'main' = 'main'): this {
    this.sc.add(id, s('circle', { cx: c.x, cy: c.y, r, class: cls }), layer);
    return this;
  }

  path(id: string, d: string, cls = 'ink-line no-fill', layer: 'aux' | 'main' | 'marks' | 'fill' = 'main'): this {
    this.sc.add(id, s('path', { d, class: cls }), layer);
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
export function pivotAt(el: SVGElement, o: Pt): void {
  el.style.transformBox = 'view-box';
  el.style.transformOrigin = `${o.x}px ${o.y}px`;
}

/** Translație ca transformare CSS, pentru Scene.move. */
export const tr = (dx: number, dy: number): Keyframe[] => [{ transform: 'translate(0px, 0px)' }, { transform: `translate(${dx}px, ${dy}px)` }];
export const rot = (deg: number): Keyframe[] => [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }];
