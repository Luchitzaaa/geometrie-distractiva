// Piese comune lecțiilor despre dreptunghi și pătrat.
import { pt, type Pt } from '../../core/geometry';
import { BOUNDS, freePt, type Points } from '../../core/dragfig';

/** Dreptunghi cu A fix (stânga-jos) și C tras liber: B și D se așază singure. */
export const RECT_A = pt(60, 230);
export function dragRect(_p: Points, _name: string, to: Pt): Points {
  const c = freePt(to);
  const C = pt(Math.max(RECT_A.x + 80, c.x), Math.min(RECT_A.y - 60, c.y));
  return { A: RECT_A, B: pt(C.x, RECT_A.y), C, D: pt(RECT_A.x, C.y) };
}
export const RECT_START = { A: RECT_A, B: pt(300, 230), C: pt(300, 90), D: pt(60, 90) };

/** Pătrat cu A fix: tragi de B pe orizontală, restul se așază. */
export const SQ_A = pt(100, 230);
export function squareFrom(side: number): Points {
  const s = Math.max(60, Math.min(side, SQ_A.y - BOUNDS.minY));
  return { A: SQ_A, B: pt(SQ_A.x + s, SQ_A.y), C: pt(SQ_A.x + s, SQ_A.y - s), D: pt(SQ_A.x, SQ_A.y - s) };
}

/** Dreptunghiuri pentru demonstrații: lățime, înălțime (în unități de desen), centrate. */
export const RECTS: [number, number][] = [
  [260, 150],
  [300, 120],
  [200, 170],
  [280, 180],
];
export function rectPoints(variant: number): { A: Pt; B: Pt; C: Pt; D: Pt } {
  const [w, h] = RECTS[variant % RECTS.length];
  const x0 = 200 - w / 2;
  const y0 = 245;
  return { A: pt(x0, y0), B: pt(x0 + w, y0), C: pt(x0 + w, y0 - h), D: pt(x0, y0 - h) };
}
