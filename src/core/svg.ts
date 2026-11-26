// Construcție SVG și tragere de puncte cu Pointer Events (mouse, deget, creion).
import type { Pt } from './geometry';

export const SVGNS = 'http://www.w3.org/2000/svg';

type SAttrs = Record<string, string | number | undefined | null>;

export function s<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: SAttrs = {},
  ...children: (SVGElement | string | null | undefined | false)[]
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVGNS, tag);
  setS(el, attrs);
  for (const c of children) {
    if (!c) continue;
    el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return el;
}

export function setS(el: Element, attrs: SAttrs): void {
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) el.removeAttribute(k);
    else el.setAttribute(k, typeof v === 'number' ? String(r2(v)) : v);
  }
}

const r2 = (v: number) => Math.round(v * 100) / 100;

export const ptsAttr = (list: Pt[]): string => list.map((p) => `${r2(p.x)},${r2(p.y)}`).join(' ');

export function line(a: Pt, b: Pt, cls = '', extra: SAttrs = {}): SVGLineElement {
  return s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: cls, ...extra });
}

export function setLine(el: SVGLineElement, a: Pt, b: Pt): void {
  setS(el, { x1: a.x, y1: a.y, x2: b.x, y2: b.y });
}

export function polygon(list: Pt[], cls = ''): SVGPolygonElement {
  return s('polygon', { points: ptsAttr(list), class: cls });
}

export function text(p: Pt, content: string, cls = 'lbl'): SVGTextElement {
  return s('text', { x: p.x, y: p.y, class: cls }, content);
}

export function moveText(el: SVGTextElement, p: Pt, content?: string): void {
  setS(el, { x: p.x, y: p.y });
  if (content !== undefined && el.textContent !== content) el.textContent = content;
}

/** Coordonatele pointerului în sistemul SVG-ului. */
export function toSvgPoint(svg: SVGSVGElement, clientX: number, clientY: number): Pt {
  const m = svg.getScreenCTM();
  if (!m) return { x: clientX, y: clientY };
  const inv = m.inverse();
  return { x: inv.a * clientX + inv.c * clientY + inv.e, y: inv.b * clientX + inv.d * clientY + inv.f };
}

/** Câte unități SVG înseamnă un pixel de ecran (pentru ținte tactile de minim 44px). */
export function unitsPerPx(svg: SVGSVGElement): number {
  const m = svg.getScreenCTM();
  return m && m.a ? 1 / m.a : 1;
}

export interface DragOpts {
  onStart?: (p: Pt) => void;
  onMove: (p: Pt) => void;
  onEnd?: (p: Pt) => void;
}

/**
 * Face un element tragabil. setPointerCapture ține degetul „lipit” de punct, iar derularea
 * paginii e blocată doar cât timp tragi de punct, nu pe toată figura.
 */
export function draggable(svg: SVGSVGElement, handle: Element, opts: DragOpts): () => void {
  let active: number | null = null;
  let last: Pt = { x: 0, y: 0 };
  let raf = 0;
  let pending: Pt | null = null;

  const flush = () => {
    raf = 0;
    if (pending) {
      const p = pending;
      pending = null;
      opts.onMove(p);
    }
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    active = e.pointerId;
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {
      /* unele browsere vechi */
    }
    last = toSvgPoint(svg, e.clientX, e.clientY);
    handle.classList.add('is-dragging');
    svg.classList.add('has-drag');
    opts.onStart?.(last);
    e.preventDefault();
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== active) return;
    last = toSvgPoint(svg, e.clientX, e.clientY);
    pending = last;
    // O singură actualizare pe cadru: rămâne fluid și pe telefoane vechi.
    if (!raf) raf = requestAnimationFrame(flush);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== active) return;
    active = null;
    if (raf) {
      cancelAnimationFrame(raf);
      flush();
    }
    handle.classList.remove('is-dragging');
    svg.classList.remove('has-drag');
    opts.onEnd?.(last);
  };
  const noScroll = (e: Event) => e.preventDefault();

  handle.addEventListener('pointerdown', down as EventListener);
  handle.addEventListener('pointermove', move as EventListener);
  handle.addEventListener('pointerup', up as EventListener);
  handle.addEventListener('pointercancel', up as EventListener);
  handle.addEventListener('touchstart', noScroll, { passive: false });
  return () => {
    handle.removeEventListener('pointerdown', down as EventListener);
    handle.removeEventListener('pointermove', move as EventListener);
    handle.removeEventListener('pointerup', up as EventListener);
    handle.removeEventListener('pointercancel', up as EventListener);
    handle.removeEventListener('touchstart', noScroll);
  };
}

function nrm(x: number, y: number): Pt {
  const l = Math.hypot(x, y) || 1;
  return { x: x / l, y: y / l };
}

/** Arc de unghi în vârful V, între direcțiile spre A și spre B (unghiul sub 180°). */
export function arcPath(v: Pt, a: Pt, b: Pt, r: number): string {
  let a1 = Math.atan2(a.y - v.y, a.x - v.x);
  const a2 = Math.atan2(b.y - v.y, b.x - v.x);
  let d = a2 - a1;
  while (d <= -Math.PI) d += 2 * Math.PI;
  while (d > Math.PI) d -= 2 * Math.PI;
  if (d < 0) {
    a1 = a2;
    d = -d;
  }
  const p1 = { x: v.x + r * Math.cos(a1), y: v.y + r * Math.sin(a1) };
  const p2 = { x: v.x + r * Math.cos(a1 + d), y: v.y + r * Math.sin(a1 + d) };
  return `M${r2(p1.x)},${r2(p1.y)} A${r},${r} 0 0 1 ${r2(p2.x)},${r2(p2.y)}`;
}

/** Semnul de unghi drept (colțul de pătrat) în V. */
export function rightAnglePath(v: Pt, a: Pt, b: Pt, size = 10): string {
  const ua = nrm(a.x - v.x, a.y - v.y);
  const ub = nrm(b.x - v.x, b.y - v.y);
  const p1 = { x: v.x + ua.x * size, y: v.y + ua.y * size };
  const p3 = { x: v.x + ub.x * size, y: v.y + ub.y * size };
  const p2 = { x: p1.x + ub.x * size, y: p1.y + ub.y * size };
  return `M${r2(p1.x)},${r2(p1.y)} L${r2(p2.x)},${r2(p2.y)} L${r2(p3.x)},${r2(p3.y)}`;
}

/** Punct pe bisectoarea unghiului ∢AVB, la distanța r de V (pentru eticheta unghiului). */
export function bisectorPoint(v: Pt, a: Pt, b: Pt, r: number): Pt {
  const ua = nrm(a.x - v.x, a.y - v.y);
  const ub = nrm(b.x - v.x, b.y - v.y);
  let bx = ua.x + ub.x;
  let by = ua.y + ub.y;
  const l = Math.hypot(bx, by);
  if (l < 1e-9) {
    bx = -ua.y;
    by = ua.x;
  } else {
    bx /= l;
    by /= l;
  }
  return { x: v.x + bx * r, y: v.y + by * r };
}

/** Liniuțe de congruență pe mijlocul unui segment. */
export function ticksPath(a: Pt, b: Pt, count = 1, size = 6, gap = 5): string {
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const u = nrm(b.x - a.x, b.y - a.y);
  const n = { x: -u.y, y: u.x };
  let d = '';
  for (let i = 0; i < count; i++) {
    const off = (i - (count - 1) / 2) * gap;
    const c = { x: m.x + u.x * off, y: m.y + u.y * off };
    d += `M${r2(c.x - n.x * size)},${r2(c.y - n.y * size)} L${r2(c.x + n.x * size)},${r2(c.y + n.y * size)} `;
  }
  return d.trim();
}

/** Poziția etichetei unui vârf, împinsă în afara figurii. */
export function labelOutside(p: Pt, center: Pt, d = 16): Pt {
  const u = nrm(p.x - center.x, p.y - center.y);
  return { x: p.x + u.x * d, y: p.y + u.y * d };
}

/** Poziția etichetei unui segment: la mijloc, deplasată perpendicular, spre exterior. */
export function labelBeside(a: Pt, b: Pt, center: Pt, d = 14): Pt {
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const u = nrm(b.x - a.x, b.y - a.y);
  let n = { x: -u.y, y: u.x };
  if ((m.x - center.x) * n.x + (m.y - center.y) * n.y < 0) n = { x: -n.x, y: -n.y };
  return { x: m.x + n.x * d, y: m.y + n.y * d };
}
