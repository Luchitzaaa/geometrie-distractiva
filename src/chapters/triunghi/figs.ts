// Schițele de sub enunțurile din Triunghi. Arată doar ce spune enunțul (date și necunoscuta cu „?”), nu răspunsul.
// Desenul nu e la scară pentru valorile din text: lungimile scrise sunt cele din enunț, forma e doar orientativă.
import { sketchFig } from '../../core/sketchfig';
import { pt, type Pt } from '../../core/geometry';
import { triFromAngles } from './kit';

type Pts = Record<string, Pt>;
const rad = (d: number) => (d * Math.PI) / 180;
const ABC = ['A', 'B', 'C'];
const cm = (v: number | string) => `${v} cm`;

/** Isoscel cu vârful A și unghiul din vârf `apex`; baza BC e orizontală. */
export const isoApex = (apex: number, base = 4): Pts => ({
  B: pt(0, 0),
  C: pt(base, 0),
  A: pt(base / 2, base / 2 / Math.tan(rad(apex / 2))),
});

/** Isoscel cu baza și laturile egale date în cm. */
export const isoSides = (base: number, leg: number): Pts => ({
  B: pt(0, 0),
  C: pt(base, 0),
  A: pt(base / 2, Math.sqrt(Math.max(leg * leg - (base * base) / 4, 0.01))),
});

/** Prelungirea lui BC dincolo de C, pentru unghiul exterior (D nu are nume în enunț). */
const withExt = (p: Pts): Pts => ({ ...p, D: pt(p.C.x + (p.C.x - p.B.x) * 0.45, p.C.y + (p.C.y - p.B.y) * 0.45) });

const ticksIso: [string, string, number][] = [
  ['A', 'B', 1],
  ['A', 'C', 1],
];

/** Dreptunghic în A: AB = c1 pe orizontală, AC = c2 pe verticală. Etichetele laturilor sunt cele din enunț. */
export const rightFig = (c1: number, c2: number, labels: { AB?: string; AC?: string; BC?: string; em?: 'AB' | 'AC' | 'BC' }) =>
  sketchFig({
    pts: { A: pt(0, 0), B: pt(c1, 0), C: pt(0, c2) },
    shape: ABC,
    rights: [['A', 'B', 'C']],
    sides: (['AB', 'AC', 'BC'] as const).filter((k) => labels[k]).map((k) => ({ a: k[0], b: k[1], t: labels[k]!, em: labels.em === k })),
  });

/** Dreptunghic în A cu ∢B = x°: catetele alese ca desenul să nu iasă prea subțire. */
export const rightAngleShape = (x: number): Pts => {
  const t = Math.tan(rad(x));
  return t <= 1 ? { A: pt(0, 0), B: pt(4, 0), C: pt(0, 4 * t) } : { A: pt(0, 0), B: pt(4 / t, 0), C: pt(0, 4) };
};

// ——— intro ———
export const figPerimetruIso = (base: number, leg: number) =>
  sketchFig({
    pts: isoSides(base, leg),
    shape: ABC,
    ticks: ticksIso,
    sides: [
      { a: 'B', b: 'C', t: cm(base), d: 22 },
      { a: 'A', b: 'B', t: cm(leg) },
      { a: 'A', b: 'C', t: cm(leg), flip: true },
    ],
  });

export const figEchilateral = (P: number) => {
  const h = (Math.sqrt(3) / 2) * 4;
  return sketchFig({
    pts: { B: pt(0, 0), C: pt(4, 0), A: pt(2, h) },
    shape: ABC,
    ticks: [
      ['A', 'B', 1],
      ['B', 'C', 1],
      ['A', 'C', 1],
    ],
    sides: [{ a: 'B', b: 'C', t: '?', em: true, d: 22 }],
    notes: [{ at: pt(2, h * 0.33), t: `P = ${P} cm` }],
  });
};

export const figATreia = (a: number, b: number) =>
  sketchFig({
    pts: { A: pt(0, 0), B: pt(a, 0), C: pt(b * Math.cos(rad(70)), b * Math.sin(rad(70))) },
    // a treia latură (necunoscută) e punctată
    segs: [
      { a: 'A', b: 'B' },
      { a: 'A', b: 'C' },
      { a: 'B', b: 'C', cls: 'aux dashed' },
    ],
    sides: [
      { a: 'A', b: 'B', t: cm(a), d: 22 },
      { a: 'A', b: 'C', t: cm(b), d: 19 },
      { a: 'B', b: 'C', t: '?', em: true },
    ],
  });

export const figMediana = () =>
  sketchFig({
    pts: { B: pt(0, 0), C: pt(5, 0), A: pt(1.6, 3.2), M: pt(2.5, 0) },
    shape: ABC,
    segs: [{ a: 'A', b: 'M', cls: 'aux dashed' }],
    dots: ['M'],
  });

// ——— suma unghiurilor ———
export const figAlTreilea = (a: number, b: number) =>
  sketchFig({
    pts: triFromAngles(a, b),
    shape: ABC,
    angles: [
      { v: 'A', a: 'B', b: 'C', t: `${a}°` },
      { v: 'B', a: 'C', b: 'A', t: `${b}°`, count: 2 },
      { v: 'C', a: 'A', b: 'B', t: '?', em: true },
    ],
  });

export const figExterior = (a: number, b: number) =>
  sketchFig({
    pts: withExt(triFromAngles(a, b)),
    shape: ABC,
    hide: ['D'],
    segs: [{ a: 'C', b: 'D', cls: 'aux' }],
    angles: [
      { v: 'A', a: 'B', b: 'C', t: `${a}°` },
      { v: 'B', a: 'C', b: 'A', t: `${b}°`, count: 2 },
      { v: 'C', a: 'D', b: 'A', t: '?', em: true, count: 3 },
    ],
  });

export const figExteriorC = (c: number) => {
  const r = (180 - c) * 0.45;
  return sketchFig({
    pts: withExt(triFromAngles(r, 180 - c - r)),
    shape: ABC,
    hide: ['D'],
    segs: [{ a: 'C', b: 'D', cls: 'aux' }],
    angles: [
      { v: 'C', a: 'A', b: 'B', t: `${c}°` },
      { v: 'C', a: 'D', b: 'A', t: '?', em: true, count: 2 },
    ],
  });
};

export const figEchiUnghi = (a: number) =>
  sketchFig({
    pts: isoApex(a),
    shape: ABC,
    angles: [
      { v: 'A', a: 'B', b: 'C', t: `${a}°` },
      { v: 'B', a: 'C', b: 'A', t: '?', em: true, count: 2 },
      { v: 'C', a: 'A', b: 'B', t: '?', em: true, count: 2 },
    ],
  });

// ——— isoscel ———
export const figIsoBaza = (v: number) =>
  sketchFig({
    pts: isoApex(v),
    shape: ABC,
    ticks: ticksIso,
    angles: [
      { v: 'A', a: 'B', b: 'C', t: `${v}°` },
      { v: 'B', a: 'C', b: 'A', t: '?', em: true, count: 2 },
    ],
  });

export const figIsoVarf = (b: number) =>
  sketchFig({
    pts: isoApex(180 - 2 * b),
    shape: ABC,
    ticks: ticksIso,
    angles: [
      { v: 'A', a: 'B', b: 'C', t: '?', em: true },
      { v: 'B', a: 'C', b: 'A', t: `${b}°`, count: 2 },
      { v: 'C', a: 'A', b: 'B', t: `${b}°`, count: 2 },
    ],
  });

export const figIsoLatura = (P: number, b: number) =>
  sketchFig({
    pts: isoSides(4, 3.2),
    shape: ABC,
    ticks: ticksIso,
    sides: [
      { a: 'B', b: 'C', t: cm(b), d: 22 },
      { a: 'A', b: 'B', t: '?', em: true },
    ],
    notes: [{ at: pt(2, 0.9), t: `P = ${P} cm` }],
  });

export const figIsoExterior = (v: number) =>
  sketchFig({
    pts: withExt(isoApex(v)),
    shape: ABC,
    hide: ['D'],
    ticks: ticksIso,
    segs: [{ a: 'C', b: 'D', cls: 'aux' }],
    angles: [
      { v: 'A', a: 'B', b: 'C', t: `${v}°` },
      { v: 'C', a: 'D', b: 'A', t: '?', em: true, count: 2 },
    ],
  });

export const figIsoBisectoare = (v: number) => {
  const p = isoApex(v);
  return sketchFig({
    pts: { ...p, M: pt(2, 0) },
    shape: ABC,
    ticks: [
      ['A', 'B', 1],
      ['A', 'C', 1],
      ['B', 'M', 2],
      ['M', 'C', 2],
    ],
    segs: [{ a: 'A', b: 'M', cls: 'aux dashed' }],
    dots: ['M'],
    angles: [{ v: 'A', a: 'B', b: 'M', t: '?', em: true }],
    notes: [{ at: pt(3.35, p.A.y * 0.9), t: `∢BAC = ${v}°` }],
  });
};

export const figIsoSimplu = () => sketchFig({ pts: isoApex(50), shape: ABC, ticks: ticksIso });

// ——— dreptunghic ———
export const figDrAscutit = (x: number) =>
  sketchFig({
    pts: rightAngleShape(x),
    shape: ABC,
    rights: [['A', 'B', 'C']],
    angles: [
      { v: 'B', a: 'C', b: 'A', t: `${x}°` },
      { v: 'C', a: 'A', b: 'B', t: '?', em: true, count: 2 },
    ],
  });

const medianaPts = (): Pts => ({ A: pt(0, 0), B: pt(4, 0), C: pt(0, 3), M: pt(2, 1.5) });
export const figDrMediana = (bc: string, am: string, amEm: boolean) =>
  sketchFig({
    pts: medianaPts(),
    shape: ABC,
    rights: [['A', 'B', 'C']],
    segs: [{ a: 'A', b: 'M', cls: 'aux dashed' }],
    dots: ['M'],
    ticks: [
      ['B', 'M', 2],
      ['M', 'C', 2],
    ],
    sides: [
      { a: 'B', b: 'C', t: bc, em: !amEm, at: 0.22, d: 22 },
      { a: 'A', b: 'M', t: am, em: amEm },
    ],
  });

export const figDrMedianaIsoscel = (x: number) => {
  const p = rightAngleShape(x);
  return sketchFig({
    pts: { ...p, M: pt(p.B.x / 2, p.C.y / 2) },
    shape: ABC,
    rights: [['A', 'B', 'C']],
    segs: [{ a: 'A', b: 'M', cls: 'aux dashed' }],
    dots: ['M'],
    ticks: [
      ['B', 'M', 2],
      ['M', 'C', 2],
    ],
    angles: [
      { v: 'B', a: 'C', b: 'A', t: `${x}°` },
      { v: 'A', a: 'M', b: 'B', t: '?', em: true, count: 2 },
    ],
  });
};

/** ∢B = 60° în dreptunghic cu A drept; se dă ori ipotenuza, ori cateta AB. */
export const figDr30 = (ab: string, bc: string, ask: 'AB' | 'BC') =>
  sketchFig({
    pts: { A: pt(0, 0), B: pt(2, 0), C: pt(0, 2 * Math.sqrt(3)) },
    shape: ABC,
    rights: [['A', 'B', 'C']],
    angles: [{ v: 'B', a: 'C', b: 'A', t: '60°' }],
    sides: [
      { a: 'A', b: 'B', t: ab, em: ask === 'AB', d: 22 },
      { a: 'B', b: 'C', t: bc, em: ask === 'BC' },
    ],
  });

export const figDrQ30 = () =>
  sketchFig({
    pts: { A: pt(0, 0), B: pt(2 * Math.sqrt(3), 0), C: pt(0, 2) },
    shape: ABC,
    rights: [['A', 'B', 'C']],
    angles: [{ v: 'B', a: 'C', b: 'A', t: '30°' }],
  });

// ——— Pitagora ———
export const figPitIso = (l: number, p: number) => {
  const h = Math.sqrt(l * l - p * p);
  return sketchFig({
    pts: { B: pt(-p, 0), C: pt(p, 0), A: pt(0, h), D: pt(0, 0) },
    shape: ABC,
    hide: ['D'],
    ticks: ticksIso,
    segs: [{ a: 'A', b: 'D', cls: 'aux dashed' }],
    rights: [['D', 'A', 'C']],
    sides: [
      { a: 'B', b: 'C', t: cm(2 * p), d: 22 },
      { a: 'A', b: 'B', t: cm(l), at: 0.6, d: 20 },
      { a: 'A', b: 'D', t: '?', em: true, at: 0.75 },
    ],
  });
};

export const figPitRelatie = () =>
  sketchFig({
    pts: { B: pt(0, 0), A: pt(0, 3), C: pt(4, 0) },
    shape: ABC,
    rights: [['B', 'A', 'C']],
  });

// ——— aria ———
export const figBazaInaltime = (b: number, h: number, note?: string, hq = false) =>
  sketchFig({
    pts: { B: pt(0, 0), C: pt(b, 0), A: pt(b * 0.35, h), D: pt(b * 0.35, 0) },
    shape: ABC,
    hide: ['D'],
    segs: [{ a: 'A', b: 'D', cls: 'aux dashed' }],
    rights: [['D', 'A', 'C']],
    sides: [
      { a: 'B', b: 'C', t: cm(b), d: 26 },
      { a: 'A', b: 'D', t: hq ? '?' : cm(h), em: hq },
    ],
    notes: note ? [{ at: pt(b * 0.7, h * 0.4), t: note }] : [],
  });

export const figInaltimeBC = (bcLabel: string, note: string) =>
  sketchFig({
    pts: { B: pt(0, 0), C: pt(5, 0), A: pt(1.7, 3), D: pt(1.7, 0) },
    shape: ABC,
    hide: ['D'],
    segs: [{ a: 'A', b: 'D', cls: 'aux dashed' }],
    rights: [['D', 'A', 'C']],
    sides: [
      { a: 'B', b: 'C', t: bcLabel, d: 26 },
      { a: 'A', b: 'D', t: '?', em: true },
    ],
    notes: [{ at: pt(3.7, 1.2), t: note }],
  });

/** Triunghi ABC cu trei segmente din A pe BC; niciunul nu e marcat. */
export const figSegmenteDinA = () =>
  sketchFig({
    // picioarele au nume (D, E, F), dar niciun segment nu e marcat și nu are pătrățel de unghi drept
    pts: { B: pt(0, 0), C: pt(6, 0), A: pt(1.5, 3.4), D: pt(1.5, 0), E: pt(3, 0), F: pt(4.3, 0) },
    shape: ABC,
    segs: [
      { a: 'A', b: 'D', cls: 'aux dashed' },
      { a: 'A', b: 'E', cls: 'aux dashed' },
      { a: 'A', b: 'F', cls: 'aux dashed' },
    ],
  });

export const figParalela = (S: number) =>
  sketchFig({
    pts: { B: pt(0, 0), C: pt(5, 0), A: pt(1.4, 3), D: pt(4.2, 3) },
    shape: ABC,
    segs: [
      { a: 'D', b: 'B' },
      { a: 'D', b: 'C' },
      { a: 'A', b: 'D', cls: 'aux dashed' },
    ],
    notes: [
      { at: pt(1.5, 1), t: `${S} cm²` },
      { at: pt(3.9, 1.1), t: '?' },
    ],
  });
