// Piese comune capitolelor noi: scrierea calculelor, triplete pitagoreice, puncte pe cerc, rotunjiri.
import { type Pt, pt, dist, cross, sub } from '../core/geometry';
import { SQUARE, num } from '../core/format';
import type { Rng } from '../core/rng';
import type { ChoiceOption, LessonDef } from '../core/types';
import { BOUNDS, freePt, type Points } from '../core/dragfig';
export { calc, frac, n, TRIPLES } from './trapez/kit';

/** Triplete pitagoreice „de bază” (catetele în ordine crescătoare). */
export const BASE_TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
  [12, 16, 20],
  [7, 24, 25],
  [15, 20, 25],
];

/**
 * Rotunjește unghiurile la grad păstrând suma (180° la triunghi): fiecare valoare scrisă
 * e la mai puțin de 1° de cea adevărată, dar suma scrisă iese exact.
 */
export function roundKeepSum(values: number[], total: number): number[] {
  const floors = values.map(Math.floor);
  let rest = total - floors.reduce((a, b) => a + b, 0);
  const order = values.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0]);
  const out = [...floors];
  for (const [, i] of order) {
    if (rest <= 0) break;
    out[i] += 1;
    rest -= 1;
  }
  return out;
}

/** Punctul de pe cerc la unghiul `deg` (în grade, sens trigonometric, cu y în jos ca în SVG). */
export const onCircle = (o: Pt, r: number, deg: number): Pt => pt(o.x + r * Math.cos((deg * Math.PI) / 180), o.y - r * Math.sin((deg * Math.PI) / 180));

/** Unghiul (0-360) la care se află punctul p față de centrul o. */
export const angleOf = (o: Pt, p: Pt): number => {
  const a = (Math.atan2(o.y - p.y, p.x - o.x) * 180) / Math.PI;
  return (a + 360) % 360;
};

/** Mută punctul pe cerc, prins din `step` în `step` grade, ca unghiurile să iasă întregi. */
export const snapOnCircle = (o: Pt, r: number, to: Pt, step = 10): Pt => onCircle(o, r, (Math.round(angleOf(o, to) / step) * step) % 360);

/** Arcul mic de la a la b, ca drum SVG. */
export function minorArcD(o: Pt, r: number, a: Pt, b: Pt): string {
  const toB = (angleOf(o, b) - angleOf(o, a) + 360) % 360;
  // pe ecran (y în jos), sensul trigonometric e sweep = 0
  return toB <= 180 ? `M ${a.x} ${a.y} A ${r} ${r} 0 0 0 ${b.x} ${b.y}` : `M ${a.x} ${a.y} A ${r} ${r} 0 0 1 ${b.x} ${b.y}`;
}

/** Măsura arcului mic dintre a și b (0-180). */
export const minorArc = (o: Pt, a: Pt, b: Pt): number => {
  const d = (angleOf(o, b) - angleOf(o, a) + 360) % 360;
  return Math.min(d, 360 - d);
};

/** Măsura arcului de la a la b care NU conține punctul p (în grade). */
export function arcWithout(o: Pt, a: Pt, b: Pt, p: Pt): number {
  const A = angleOf(o, a);
  const ccw = (x: number) => (x - A + 360) % 360;
  const toB = ccw(angleOf(o, b));
  const toP = ccw(angleOf(o, p));
  // arcul în sens trigonometric de la a la b conține p dacă p e înaintea lui b
  return toP < toB ? 360 - toB : toB;
}

/** Drumul SVG pentru arcul de la a la b care nu conține p. */
export function arcWithoutD(o: Pt, r: number, a: Pt, b: Pt, p: Pt): string {
  const A = angleOf(o, a);
  const ccw = (x: number) => (x - A + 360) % 360;
  const toB = ccw(angleOf(o, b));
  const toP = ccw(angleOf(o, p));
  const goCcw = !(toP < toB);
  const m = goCcw ? toB : 360 - toB;
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${m > 180 ? 1 : 0} ${goCcw ? 0 : 1} ${b.x} ${b.y}`;
}

/** Patrulaterul ABCD e convex și nu e turtit? (puncte în ordine) */
export function convexOk(list: Pt[], minArea = 600): boolean {
  let sign = 0;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    const b = list[(i + 1) % list.length];
    const c = list[(i + 2) % list.length];
    const z = cross(sub(b, a), sub(c, b));
    if (Math.abs(z) < 1e-9) return false;
    const sg = Math.sign(z);
    if (sign && sg !== sign) return false;
    sign = sg;
  }
  let area = 0;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    const b = list[(i + 1) % list.length];
    area += a.x * b.y - b.x * a.y;
  }
  return Math.abs(area) / 2 >= minArea;
}

const inBounds = (p: Pt) => p.x >= BOUNDS.minX && p.x <= BOUNDS.maxX && p.y >= BOUNDS.minY && p.y <= BOUNDS.maxY;

/** Triunghi cu vârfurile libere: mutarea se refuză dacă triunghiul s-ar turti. */
export function dragTriangle(p: Points, name: string, to: Pt): Points {
  const next = { ...p, [name]: freePt(to) };
  return convexOk([next.A, next.B, next.C], 900) ? next : p;
}

/** Paralelogram: se trag A, B și D; C = B + D − A. Mutarea se refuză dacă figura iese din foaie sau se turtește. */
export function dragParallelogram(p: Points, name: string, to: Pt): Points {
  const q = { ...p, [name]: freePt(to) };
  q.C = pt(q.B.x + q.D.x - q.A.x, q.B.y + q.D.y - q.A.y);
  return inBounds(q.C) && convexOk([q.A, q.B, q.C, q.D], 1600) ? q : p;
}

/** Lungime în cm, rotunjită pentru afișare. */
export const lenCm = (a: Pt, b: Pt): number => dist(a, b) / (2 * SQUARE);

/** „6 cm” sau „≈ 6,32 cm”. */
export const cmText = (v: number): string => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? `${num(v)} cm` : `≈ ${num(v)} cm`);

/** „= 5 cm” sau „≈ 6,32 cm”, ca să nu scriem „= ≈”. */
export const eqCm = (v: number): string => {
  const t = cmText(v);
  return t.startsWith('≈') ? t : `= ${t}`;
};

/** Problemele cu numere „curate”: alege un triplet și îl înmulțește cu k. */
export function scaledTriple(rng: Rng, maxSide = 30): [number, number, number] {
  const list: [number, number, number][] = [];
  for (const [a, b, c] of BASE_TRIPLES) for (let k = 1; c * k <= maxSide; k++) list.push([a * k, b * k, c * k]);
  return rng.pick(list);
}

/** Motivele pentru „găsește greșeala”: primul e cel bun, restul au explicația lor. */
export const reasons = (good: string, ...bad: [string, string][]): ChoiceOption[] => [{ text: good, correct: true }, ...bad.map(([text, why]) => ({ text, why }))];

/** Pune antrenamentul (și demonstrațiile de caiet, dacă sunt) la lecțiile cu id-urile din hartă. */
export function attachPractice(lessons: LessonDef[], map: Record<string, NonNullable<LessonDef['practice']>>): LessonDef[] {
  return lessons.map((l) => (map[l.id] ? { ...l, practice: { ...(l.practice ?? {}), ...map[l.id] } } : l));
}
