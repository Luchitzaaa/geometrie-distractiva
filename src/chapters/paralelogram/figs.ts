// Schițele de sub enunțurile din Paralelogram. Arată doar ce spune enunțul (date și necunoscuta cu „?”), nu răspunsul.
// Desenul nu e la scară pentru valorile din text: lungimile scrise sunt cele din enunț, forma e doar orientativă.
import { sketchFig, type SideLabel } from '../../core/sketchfig';
import { pt, lerp, type Pt } from '../../core/geometry';
import { parFromAngle } from './kit';

const ABCD = ['A', 'B', 'C', 'D'];
const cm = (v: number | string) => `${v} cm`;
const mid = (a: Pt, b: Pt) => lerp(a, b, 0.5);
const centroid = (a: Pt, b: Pt, c: Pt) => pt((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3);

/** Punct ascuns sub figură, ca nota („P = ?”) să aibă loc în desen. */
const below = (pts: Pt[], gap = 1.7): { pts: Record<string, Pt>; hide: string[]; at: Pt } => {
  const at = pt((Math.min(...pts.map((p) => p.x)) + Math.max(...pts.map((p) => p.x))) / 2, Math.min(...pts.map((p) => p.y)) - gap);
  return { pts: { _n: at }, hide: ['_n'], at };
};

/** Paralelogram oarecare (AB = 8, înălțime 4), pentru desenele fără unghi dat. */
const basePar = () => ({ A: pt(0, 0), B: pt(8, 0), D: pt(2.5, 4), C: pt(10.5, 4) });

// ——— ce este paralelogramul ———
/** Enunțul spune AD ∥ BC: trapez cu AD și BC paralele (semnul scris sub figură), ∢A dat și ∢B cu „?”. */
export const figPatrulaterAB = (a: number) => {
  const r = (a * Math.PI) / 180;
  const A = pt(0, 0);
  const B = pt(8, 0);
  const D = pt(4 * Math.cos(r), 4 * Math.sin(r));
  const C = pt(B.x + 3 * Math.cos(r), 3 * Math.sin(r));
  const n = below([A, B, C, D]);
  return sketchFig({
    pts: { A, B, C, D, ...n.pts },
    shape: ABCD,
    hide: n.hide,
    notes: [{ at: n.at, t: 'AD ∥ BC' }],
    angles: [
      { v: 'A', a: 'B', b: 'D', t: `${a}°` },
      { v: 'B', a: 'C', b: 'A', t: '?', em: true },
    ],
  });
};

/** Enunțul spune „patrulater”: desenat oarecare (nu paralelogram), cu ∢A, ∢B, ∢C date și ∢D cu „?”. */
export const figPatrulater3 = (a: number, b: number) => {
  return sketchFig({
    pts: { A: pt(0, 0), B: pt(8, 0), C: pt(9.4, 3.3), D: pt(2.1, 4.2) },
    shape: ABCD,
    angles: [
      { v: 'A', a: 'B', b: 'D', t: `${a}°` },
      { v: 'B', a: 'C', b: 'A', t: `${b}°` },
      { v: 'C', a: 'D', b: 'B', t: `${a}°` },
      { v: 'D', a: 'A', b: 'C', t: '?', em: true },
    ],
  });
};

/** Dreptunghi cu AB și BC cotate și distanța dintre AB și CD cu „?”. */
export const figDreptunghiDistanta = (ab: number, bc: number) =>
  sketchFig({
    pts: { A: pt(0, 0), B: pt(8, 0), C: pt(8, 4), D: pt(0, 4), E: pt(4, 0), F: pt(4, 4) },
    shape: ABCD,
    segs: [{ a: 'E', b: 'F', cls: 'aux dashed' }],
    hide: ['E', 'F'],
    rights: [['A', 'B', 'D']],
    sides: [
      { a: 'A', b: 'B', t: cm(ab), d: 22 },
      { a: 'B', b: 'C', t: cm(bc), flip: true },
      { a: 'E', b: 'F', t: '?', em: true, at: 0.35 },
    ],
  });

// ——— laturi și unghiuri ———
/** Paralelogram cu ∢A dat și unghiul cerut (B sau C) cu „?”. */
export const figParUnghi = (a: number, ask: 'B' | 'C') => {
  const p = parFromAngle(7, 4, a);
  return sketchFig({
    pts: p,
    shape: ABCD,
    angles: [
      { v: 'A', a: 'B', b: 'D', t: `${a}°` },
      ask === 'B' ? { v: 'B', a: 'C', b: 'A', t: '?', em: true } : { v: 'C', a: 'D', b: 'B', t: '?', em: true },
    ],
  });
};

/** Paralelogram cu laturile alăturate cotate; perimetrul cu „?” sub figură. */
export const figParPerimetru = (a: number | string, b: number | string, opts: { bEm?: boolean; note?: string } = {}) => {
  const p = basePar();
  const n = below([p.A, p.B, p.C, p.D]);
  return sketchFig({
    pts: { ...p, ...n.pts },
    shape: ABCD,
    hide: n.hide,
    sides: [
      { a: 'A', b: 'B', t: typeof a === 'number' ? cm(a) : a, d: 14 },
      { a: 'B', b: 'C', t: typeof b === 'number' ? cm(b) : b, em: opts.bEm, flip: true },
    ],
    notes: [{ at: n.at, t: opts.note ?? 'P = ?' }],
  });
};

// ——— diagonale ———
const parDiag = () => {
  const p = basePar();
  return { ...p, O: mid(p.A, p.C) };
};

/** Paralelogram cu diagonalele și O; laturile cotate după enunț. */
export const figParDiag = (sides: SideLabel[], opts: { aob?: boolean; note?: string } = {}) => {
  const p = parDiag();
  const n = opts.note ? below([p.A, p.B, p.C, p.D]) : null;
  return sketchFig({
    pts: { ...p, ...(n?.pts ?? {}) },
    shape: ABCD,
    segs: [
      { a: 'A', b: 'C', cls: 'aux' },
      { a: 'B', b: 'D', cls: 'aux' },
    ],
    fills: opts.aob ? [['A', 'O', 'B']] : undefined,
    dots: ['O'],
    hide: n?.hide,
    sides: sides.map((l) => ({ d: 10, ...l })),
    notes: n && opts.note ? [{ at: n.at, t: opts.note }] : undefined,
  });
};

// ——— linia mijlocie în triunghi ———
/** Triunghi ABC cu M mijlocul lui AB, N mijlocul lui AC și MN trasat. */
export const figLiniaMijlocie = (labels: SideLabel[]) => {
  const A = pt(3, 5);
  const B = pt(0, 0);
  const C = pt(9, 0);
  return sketchFig({
    pts: { A, B, C, M: mid(A, B), N: mid(A, C) },
    shape: ['A', 'B', 'C'],
    segs: [{ a: 'M', b: 'N', cls: 'em-line' }],
    dots: ['M', 'N'],
    ticks: [
      ['A', 'M', 1],
      ['M', 'B', 1],
      ['A', 'N', 2],
      ['N', 'C', 2],
    ],
    sides: labels,
  });
};

/** Triunghi cu laturile cotate și triunghiul mijloacelor punctat; perimetrul cu „?”. */
export const figTriunghiMijloace = (a: number, b: number, c: number) => {
  const A = pt(3, 5);
  const B = pt(0, 0);
  const C = pt(9, 0);
  const M = mid(A, B);
  const N = mid(A, C);
  const Q = mid(B, C);
  const n = below([A, B, C], 1.6);
  return sketchFig({
    pts: { A, B, C, M, N, Q, ...n.pts },
    shape: ['A', 'B', 'C'],
    segs: [
      { a: 'M', b: 'N', cls: 'aux dashed' },
      { a: 'N', b: 'Q', cls: 'aux dashed' },
      { a: 'Q', b: 'M', cls: 'aux dashed' },
    ],
    hide: ['M', 'N', 'Q', ...n.hide],
    sides: [
      { a: 'A', b: 'B', t: cm(c), d: 19 },
      { a: 'A', b: 'C', t: cm(b), d: 19 },
      { a: 'B', b: 'C', t: cm(a), d: 16 },
    ],
    notes: [{ at: n.at, t: 'P = ?' }],
  });
};

/** Triunghi ABC cu M mijlocul lui AB, N mijlocul lui BC și MN trasat. */
export const figMNparalel = () => {
  const A = pt(3, 5);
  const B = pt(0, 0);
  const C = pt(9, 0);
  return sketchFig({
    pts: { A, B, C, M: mid(A, B), N: mid(B, C) },
    shape: ['A', 'B', 'C'],
    segs: [{ a: 'M', b: 'N', cls: 'em-line' }],
    dots: ['M', 'N'],
    ticks: [
      ['A', 'M', 1],
      ['M', 'B', 1],
      ['B', 'N', 2],
      ['N', 'C', 2],
    ],
  });
};

// ——— centrul de greutate ———
/** Triunghi cu mediana AD și G la două treimi de A. Valorile date sau cerute se scriu pe AD, AG, GD. */
export const figMediana = (labels: SideLabel[]) => {
  const A = pt(4, 6);
  const B = pt(0, 0);
  const C = pt(9, 0);
  const D = mid(B, C);
  return sketchFig({
    pts: { A, B, C, D, G: centroid(A, B, C) },
    shape: ['A', 'B', 'C'],
    segs: [{ a: 'A', b: 'D', cls: 'em-line' }],
    dots: ['D', 'G'],
    ticks: [
      ['B', 'D', 1],
      ['D', 'C', 1],
    ],
    sides: labels.map((l) => ({ d: 26, ...l })),
  });
};

// ——— aria ———
/** Paralelogram cu baza AB, înălțimea DH (pătrățel) și, la cerere, latura oblică. */
export const figParAria = (opts: { b?: string; h: string; hEm?: boolean; l?: string; note: string }) => {
  const dx = 2.2;
  const p = { A: pt(0, 0), B: pt(9, 0), D: pt(dx, 4), C: pt(9 + dx, 4), H: pt(dx, 0) };
  const n = below([p.A, p.B, p.C, p.D]);
  const sides: SideLabel[] = [];
  if (opts.b) sides.push({ a: 'A', b: 'B', t: opts.b, at: 0.8 });
  sides.push({ a: 'D', b: 'H', t: opts.h, em: opts.hEm, flip: true, d: 20 });
  if (opts.l) sides.push({ a: 'A', b: 'D', t: opts.l });
  return sketchFig({
    pts: { ...p, ...n.pts },
    shape: ABCD,
    segs: [{ a: 'D', b: 'H', cls: 'aux dashed' }],
    rights: [['H', 'D', 'B']],
    hide: n.hide,
    sides,
    notes: [{ at: n.at, t: opts.note }],
  });
};

/** Paralelogram cu două înălțimi: DH pe AB și BE pe AD. */
export const figParDouaInaltimi = (ab: number, ad: number, h1: number) => {
  const D = pt(2, 4);
  const B = pt(9, 0);
  const t = (B.x * D.x + B.y * D.y) / (D.x * D.x + D.y * D.y);
  const E = pt(D.x * t, D.y * t);
  return sketchFig({
    pts: { A: pt(0, 0), B, C: pt(11, 4), D, H: pt(D.x, 0), E },
    shape: ABCD,
    hide: ['E'],
    segs: [
      { a: 'D', b: 'H', cls: 'aux dashed' },
      { a: 'B', b: 'E', cls: 'aux dashed' },
    ],
    rights: [
      ['H', 'D', 'B'],
      ['E', 'B', 'A'],
    ],
    sides: [
      { a: 'A', b: 'B', t: cm(ab), at: 0.7, d: 16 },
      { a: 'A', b: 'D', t: cm(ad), at: 0.35 },
      { a: 'D', b: 'H', t: cm(h1), flip: true, d: 20 },
      { a: 'B', b: 'E', t: '?', em: true, flip: true },
    ],
  });
};

/** Paralelogram cu diagonala BD; S(ABCD) dat și S(ABD) cu „?”. */
export const figParJumatate = (S: number) => {
  const p = basePar();
  const n = below([p.A, p.B, p.C, p.D], 2.4);
  const at2 = pt(n.at.x, n.at.y + 1.1);
  return sketchFig({
    pts: { ...p, ...n.pts },
    shape: ABCD,
    segs: [{ a: 'B', b: 'D', cls: 'em-line' }],
    fills: [['A', 'B', 'D']],
    hide: n.hide,
    notes: [
      { at: at2, t: `S(ABCD) = ${S} cm²` },
      { at: n.at, t: 'S(ABD) = ?' },
    ],
  });
};

/** Paralelogram cu AB, AD și ∢A date, fără înălțime trasată. */
export const figParFormula = (ab: number, ad: number, a: number) =>
  sketchFig({
    pts: parFromAngle(ab, ad, a),
    shape: ABCD,
    angles: [{ v: 'A', a: 'B', b: 'D', t: `${a}°` }],
    sides: [
      { a: 'A', b: 'B', t: cm(ab), d: 14 },
      { a: 'A', b: 'D', t: cm(ad) },
    ],
  });
