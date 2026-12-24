// Reperul cartezian: transformarea coordonate ↔ desen, axele, schița statică și piesele pentru desenul interactiv.
import { board, type Board } from '../../core/board';
import { s, line, text } from '../../core/svg';
import { pt, clamp, type Pt } from '../../core/geometry';
import type { Ov, Layers } from '../../core/dragfig';
import { num } from '../../core/format';

export const W = 400;
export const H = 300;
export const U = 24; // o unitate = 24 de unități de desen
export const O = pt(200, 150);
export const XMAX = 7;
export const YMAX = 5;

/** Din coordonate (x; y) în poziția pe desen (y crește în sus). */
export const toSvg = (x: number, y: number): Pt => pt(O.x + x * U, O.y - y * U);
/** Din desen în coordonate întregi, ținute în reper. */
export const fromSvg = (p: Pt): { x: number; y: number } => ({
  x: clamp(Math.round((p.x - O.x) / U), -XMAX, XMAX) + 0,
  y: clamp(Math.round((O.y - p.y) / U), -YMAX, YMAX) + 0,
});

/** Distanța la pătrat: (x2 − x1)² + (y2 − y1)². */
export const dist2 = (a: { x: number; y: number }, b: { x: number; y: number }): number => (b.x - a.x) ** 2 + (b.y - a.y) ** 2;

/** Scrie o pereche: „(2; −3)”. */
export const pair = (x: number, y: number): string => `(${num(x)}; ${num(y)})`.replace(/-/g, '−');

function axisParts(): { lines: SVGElement[]; labels: SVGElement[] } {
  const lines: SVGElement[] = [line(pt(14, O.y), pt(386, O.y), 'ink-line'), line(pt(O.x, 288), pt(O.x, 12), 'ink-line')];
  lines.push(s('path', { d: `M 378 ${O.y - 5} L 387 ${O.y} L 378 ${O.y + 5}`, class: 'mark' }), s('path', { d: `M ${O.x - 5} 20 L ${O.x} 11 L ${O.x + 5} 20`, class: 'mark' }));
  // toate gradațiile într-un singur traseu, ca animația de intrare să fie scurtă
  let ticks = '';
  const labels: SVGElement[] = [text(pt(390, O.y - 10), 'x', 'lbl small'), text(pt(O.x + 14, 18), 'y', 'lbl small'), text(pt(O.x + 10, O.y + 16), 'O', 'lbl small')];
  for (let x = -XMAX; x <= XMAX; x++) {
    if (!x) continue;
    ticks += `M ${toSvg(x, 0).x} ${O.y - 3.5} v 7 `;
    labels.push(text(pt(toSvg(x, 0).x, O.y + 16), num(x), 'lbl val small'));
  }
  for (let y = -YMAX; y <= YMAX; y++) {
    if (!y) continue;
    ticks += `M ${O.x - 3.5} ${toSvg(0, y).y} h 7 `;
    labels.push(text(pt(O.x - 12, toSvg(0, y).y + 4), num(y), 'lbl val small'));
  }
  lines.push(s('path', { d: ticks, class: 'ink-line' }));
  return { lines, labels };
}

/** Grila (o unitate = un pătrat) și axele. */
export function drawAxes(layers: Pick<Layers, 'aux' | 'labels'>): void {
  const a = axisParts();
  for (let x = -XMAX; x <= XMAX; x++) layers.aux.appendChild(line(toSvg(x, -YMAX), toSvg(x, YMAX), 'plane-grid'));
  for (let y = -YMAX; y <= YMAX; y++) layers.aux.appendChild(line(toSvg(-XMAX, y), toSvg(XMAX, y), 'plane-grid'));
  layers.aux.append(...a.lines);
  layers.labels.append(...a.labels);
}

/** Axele, ca piesă pentru desenul interactiv (nu se schimbă la tragere). */
export const axesOv: Ov = { create: (L) => drawAxes(L), update: () => undefined };

export interface PlanePoint {
  x: number;
  y: number;
  name: string;
  em?: boolean;
}

export function planeBoard(label = 'reper cartezian'): Board {
  return board(W, H, { label, cls: 'trap-fig', grid: false });
}

export function drawPoint(bd: Board, p: PlanePoint): void {
  const q = toSvg(p.x, p.y);
  bd.layer('marks').appendChild(s('circle', { cx: q.x, cy: q.y, r: 4.5, class: 'pt' }));
  bd.layer('labels').appendChild(text(pt(q.x + 10, q.y - 8), p.name, p.em ? 'lbl val em' : 'lbl val'));
}

/** Schița unei probleme: puncte într-un reper, cu segmente opționale. */
export function planeSketch(points: PlanePoint[], segs: [number, number][] = []): SVGSVGElement {
  const bd = planeBoard('puncte în reperul cartezian');
  drawAxes({ aux: bd.layer('aux'), labels: bd.layer('labels') });
  for (const [i, j] of segs) bd.layer('main').appendChild(line(toSvg(points[i].x, points[i].y), toSvg(points[j].x, points[j].y), 'em-line'));
  points.forEach((p) => drawPoint(bd, p));
  bd.svg.classList.add('sketch');
  return bd.svg;
}
