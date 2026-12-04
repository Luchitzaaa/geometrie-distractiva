// Piese comune capitolului Asemănare: calcule, punct pe latură, desene.
import { type Pt, pt, lerp, dist, clamp } from '../../core/geometry';
import { num } from '../../core/format';
import { sketchFig, type SideLabel } from '../../core/sketchfig';
import { dragTriangle, calc } from '../common';
import type { Points } from '../../core/dragfig';
import type { Exercise, NumericQuestion, ChoiceQuestion, Mistake, LessonLink, HelpLayers } from '../../core/types';
import { reasons } from '../common';

export { calc };

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Raportul simplificat, ca „2/3”. */
export const ratioText = (a: number, b: number): string => {
  const d = gcd(a, b) || 1;
  return b / d === 1 ? `${a / d}` : `${a / d}/${b / d}`;
};

/** Parametrul punctului M pe segmentul AB, rotunjit din `step` în `step` și ținut departe de capete. */
export function paramOn(a: Pt, b: Pt, to: Pt, step = 0.1, lo = 0.2, hi = 0.8): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = ((to.x - a.x) * dx + (to.y - a.y) * dy) / (dx * dx + dy * dy || 1);
  return clamp(Math.round(t / step) * step, lo, hi);
}
export const paramOf = (a: Pt, b: Pt, m: Pt): number => (dist(a, b) ? dist(a, m) / dist(a, b) : 0);

/**
 * Triunghiul ABC cu M pe AB și N pe AC. La mutarea unui vârf, M și N își păstrează raportul.
 * `linked`: N urmează M (MN ∥ BC); altfel fiecare se trage separat.
 */
export function dragCut(linked: boolean) {
  return (p: Points, name: string, to: Pt): Points => {
    const t = paramOf(p.A, p.B, p.M);
    const u = paramOf(p.A, p.C, p.N);
    if (name === 'M') {
      const k = paramOn(p.A, p.B, to);
      return { ...p, M: lerp(p.A, p.B, k), N: linked ? lerp(p.A, p.C, k) : p.N };
    }
    if (name === 'N') return { ...p, N: lerp(p.A, p.C, paramOn(p.A, p.C, to)) };
    const q = dragTriangle(p, name, to);
    return { ...q, M: lerp(q.A, q.B, t), N: lerp(q.A, q.C, u) };
  };
}

export const cutStart = (t = 0.4, u = t): Points => {
  const A = pt(170, 40);
  const B = pt(50, 235);
  const C = pt(350, 235);
  return { A, B, C, M: lerp(A, B, t), N: lerp(A, C, u) };
};

/** Schița unui triunghi cu paralela MN, cu etichete pe segmente. */
export function cutSketch(sides: SideLabel[], t = 0.45, parallel = true): SVGSVGElement {
  const A = pt(3.6, 6.4);
  const B = pt(0, 0);
  const C = pt(10, 0);
  return sketchFig({
    pts: { A, B, C, M: lerp(A, B, t), N: lerp(A, C, parallel ? t : t + 0.12) },
    shape: ['A', 'B', 'C'],
    segs: [{ a: 'M', b: 'N', cls: 'em-line' }],
    dots: ['M', 'N'],
    sides,
  });
}

export const side = (a: string, b: string, t: string | number, em = false): SideLabel => ({ a, b, t: typeof t === 'number' ? num(t) : t, em, flip: a === 'M' && b === 'N' });

export const numQ = (prompt: string, answer: number, explain: string, mistakes: [number, string][], unit = 'cm', figure?: () => SVGSVGElement): NumericQuestion => ({
  type: 'numeric',
  prompt,
  figure,
  answer,
  unit,
  mistakes: mistakes.filter(([v]) => Math.abs(v - answer) > 0.01).map(([value, msg]): Mistake => ({ value, msg })),
  explain,
});
// ultimul argument poate fi „Tot nu înțeleg” (cuvinte, din viață, pași)
export const ex = (q: NumericQuestion, ...rest: (string | HelpLayers)[]): Exercise => {
  const last = rest[rest.length - 1];
  const help = typeof last === 'object' ? last : undefined;
  const hints = rest.filter((x): x is string => typeof x === 'string');
  return help ? { ...q, hints, help } : { ...q, hints };
};
export const choiceQ = (prompt: string, good: string, bad: [string, string][], explain: string): ChoiceQuestion => ({ type: 'choice', prompt, options: reasons(good, ...bad), explain });

export const link = (lesson: string, why: string, chapter = 'asemanare'): LessonLink => ({ chapter, lesson, why });
