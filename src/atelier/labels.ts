// Așezarea etichetelor: fiecare ia primul loc liber dintre cele propuse, ca să nu se calce între ele.
// Fără DOM: mărimea scrisului se estimează din numărul de litere.
import { type Pt, pt } from '../core/geometry';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const boxFor = (p: Pt, text: string, size: number): Box => {
  const w = text.length * size * 0.62 + 4;
  const h = size * 1.15;
  return { x: p.x - w / 2, y: p.y - h / 2, w, h };
};

export const overlap = (a: Box, b: Box): number =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

export class Placer {
  private taken: Box[] = [];
  /** `view`: partea de foaie care se vede. O etichetă nu are ce căuta în afara ei. */
  constructor(private view: Box | null = null) {}
  /** Ocupă un loc fără etichetă (de exemplu bulina unui punct). */
  block(p: Pt, r: number): void {
    this.taken.push({ x: p.x - r, y: p.y - r, w: 2 * r, h: 2 * r });
  }
  /** O linie desenată: etichetele o ocolesc. */
  blockLine(a: Pt, b: Pt, u: number): void {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (4 * u));
    for (let i = 0; i <= steps; i++) this.block(pt(a.x + ((b.x - a.x) * i) / (steps || 1), a.y + ((b.y - a.y) * i) / (steps || 1)), 1.5 * u);
  }
  /** Conturul unui cerc: la fel, de ocolit. */
  blockCircle(c: Pt, r: number, u: number): void {
    const steps = Math.ceil((2 * Math.PI * r) / (4 * u));
    for (let i = 0; i < steps; i++) this.block(pt(c.x + r * Math.cos((2 * Math.PI * i) / steps), c.y + r * Math.sin((2 * Math.PI * i) / steps)), 1.5 * u);
  }
  /** Primul candidat liber; dacă niciunul nu e, cel care calcă cel mai puțin. */
  place(candidates: Pt[], text: string, size: number): Pt {
    let best = candidates[0];
    let cost = Infinity;
    for (const c of candidates) {
      const box = boxFor(c, text, size);
      // ce iese din ecran costă cât o suprapunere
      const outside = this.view ? box.w * box.h - overlap(box, this.view) : 0;
      const n = this.taken.reduce((sum, t) => sum + overlap(box, t), outside);
      if (n < cost) {
        best = c;
        cost = n;
      }
      if (!n) break;
    }
    this.taken.push(boxFor(best, text, size));
    return best;
  }
}

/** Locurile posibile pentru numele unui punct: întâi în direcția preferată, apoi tot mai departe de ea. */
export function around(p: Pt, prefer: number, r: number): Pt[] {
  const out: Pt[] = [];
  for (const k of [1, 1.5])
    for (const turn of [0, 45, -45, 90, -90, 135, -135, 180]) {
      const a = prefer + (turn * Math.PI) / 180;
      out.push(pt(p.x + Math.cos(a) * r * k, p.y + Math.sin(a) * r * k));
    }
  return out;
}

/** Locurile posibile pentru lungimea unui segment: deasupra la mijloc, apoi dedesubt, apoi spre capete. */
/** `middle`: doar la mijloc, când pe segment mai e un punct și altfel lungimea ar părea a unei bucăți. */
export function beside(a: Pt, b: Pt, text: string, size: number, gap: number, middle = false): Pt[] {
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  let n = pt(-(b.y - a.y) / len, (b.x - a.x) / len);
  if (n.y > 0.05 || (Math.abs(n.y) <= 0.05 && n.x < 0)) n = pt(-n.x, -n.y);
  const d = text.length * size * 0.31 * Math.abs(n.x) + size * 0.58 * Math.abs(n.y) + gap;
  const out: Pt[] = [];
  for (const k of middle ? [1, 1.7, 2.4, 3.1] : [1, 1.7])
    for (const t of middle ? [0.5] : [0.5, 0.32, 0.68])
      for (const side of [1, -1]) out.push(pt(a.x + (b.x - a.x) * t + n.x * d * k * side, a.y + (b.y - a.y) * t + n.y * d * k * side));
  return out;
}
