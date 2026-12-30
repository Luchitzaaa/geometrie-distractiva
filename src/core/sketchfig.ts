// Schița statică dintr-o problemă, pentru orice figură: punctele se dau în cm (cu y în sus, ca la matematică),
// iar desenul se scalează la fel pe ambele axe, ca unghiurile desenate să fie cele reale.
import { board } from './board';
import { s, line, polygon, text, labelOutside, labelBeside, rightAnglePath, arcPath, bisectorPoint, ticksPath } from './svg';
import { whenVisible } from './motion';
import { introFigure, registerReplay, prepareIntro, type Playback } from './choreo';
import { pt, lerp, type Pt } from './geometry';
import { shapeKey, tagShape, hitCompanion } from './shapes';

export interface SideLabel {
  a: string;
  b: string;
  t: string;
  /** Necunoscuta: scrisă cu roșu. */
  em?: boolean;
  /** Distanța de la segment, în unități de desen. */
  d?: number;
  /** Unde pe segment (0 = la a, 1 = la b). */
  at?: number;
  /** Partea cealaltă a segmentului. */
  flip?: boolean;
}

export interface SketchSpec {
  pts: Record<string, Pt>;
  shape?: string[];
  /** Cerc: centrul și raza în cm. */
  circle?: { c: string; r: number };
  /** Arc de pe cerc colorat, de la un unghi la altul (în grade, în sens trigonometric). */
  hlArc?: { from: number; to: number };
  segs?: { a: string; b: string; cls?: string }[];
  /** Poligoane umplute ușor (de exemplu triunghiul cerut în enunț), date prin numele vârfurilor. */
  fills?: string[][];
  sides?: SideLabel[];
  angles?: { v: string; a: string; b: string; t?: string; em?: boolean; count?: number }[];
  rights?: [string, string, string][];
  ticks?: [string, string, number][];
  /** Puncte desenate ca buline (de exemplu mijloace). */
  dots?: string[];
  /** Puncte fără etichetă. */
  hide?: string[];
  /** Note scrise oriunde, în cm. */
  notes?: { at: Pt; t: string; cls?: string }[];
  w?: number;
  h?: number;
  label?: string;
}

export function sketchFig(o: SketchSpec): SVGSVGElement {
  const W = o.w ?? 340;
  const H = o.h ?? 210;
  const bd = board(W, H, { label: o.label ?? 'desenul problemei', cls: 'sketch' });
  const raw = o.pts;
  const xs: number[] = [];
  const ys: number[] = [];
  for (const p of Object.values(raw)) (xs.push(p.x), ys.push(p.y));
  if (o.circle) {
    const c = raw[o.circle.c];
    xs.push(c.x - o.circle.r, c.x + o.circle.r);
    ys.push(c.y - o.circle.r, c.y + o.circle.r);
  }
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const pad = 34;
  const k = Math.min((W - 2 * pad) / Math.max(maxX - minX, 1e-6), (H - 2 * pad) / Math.max(maxY - minY, 1e-6));
  const ox = (W - (maxX - minX) * k) / 2;
  const oy = (H - (maxY - minY) * k) / 2;
  const P = (p: Pt): Pt => pt(ox + (p.x - minX) * k, oy + (maxY - p.y) * k);
  const v: Record<string, Pt> = {};
  for (const [n, p] of Object.entries(raw)) v[n] = P(p);
  const named = o.shape ?? Object.keys(v);
  const center = o.circle ? v[o.circle.c] : pt(named.reduce((a, n) => a + v[n].x, 0) / named.length, named.reduce((a, n) => a + v[n].y, 0) / named.length);
  const L = (layer: Parameters<typeof bd.layer>[0]) => bd.layer(layer);

  if (o.circle) {
    const ce = s('circle', { cx: v[o.circle.c].x, cy: v[o.circle.c].y, r: o.circle.r * k, class: 'trap' });
    tagShape(ce, shapeKey('circ', o.circle.c));
    L('main').appendChild(ce);
    if (o.hlArc) {
      const R = o.circle.r * k;
      const c = v[o.circle.c];
      const at = (deg: number) => `${(c.x + R * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(c.y - R * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`;
      const span = o.hlArc.to - o.hlArc.from;
      L('main').appendChild(s('path', { d: `M ${at(o.hlArc.from)} A ${R} ${R} 0 ${span > 180 ? 1 : 0} 0 ${at(o.hlArc.to)}`, class: 'arc-hl' }));
    }
  }
  if (o.shape) {
    const po = polygon(o.shape.map((n) => v[n]), o.circle ? 'ink-line no-fill' : 'trap');
    // cheile din text: triunghiul întreg și fiecare latură (laturile au țintă mai groasă mai jos)
    if (o.shape.length === 3) tagShape(po, shapeKey('tri', o.shape.join('')));
    L('main').appendChild(po);
  }
  for (const f of o.fills ?? []) L('main').appendChild(polygon(f.map((n) => v[n]), 'sk-fill'));
  for (const sg of o.segs ?? []) {
    const cls = sg.cls ?? 'ink-line';
    const le = line(v[sg.a], v[sg.b], cls);
    L(cls.includes('aux') ? 'aux' : 'main').appendChild(le);
    const key = shapeKey('seg', sg.a + sg.b);
    tagShape(le, key);
    hitCompanion(le, key);
  }
  for (const [a, b, n] of o.ticks ?? []) L('marks').appendChild(s('path', { d: ticksPath(v[a], v[b], n), class: 'mark' }));
  for (const [vx, a, b] of o.rights ?? []) L('marks').appendChild(s('path', { d: rightAnglePath(v[vx], v[a], v[b], 8), class: 'mark' }));
  const angleLabels: Pt[] = [];
  for (const an of o.angles ?? []) {
    let d = '';
    for (let i = 0; i < (an.count ?? 1); i++) d += arcPath(v[an.v], v[an.a], v[an.b], 15 + i * 4) + ' ';
    const ap = s('path', { d: d.trim(), class: an.em ? 'arc em' : 'arc' });
    tagShape(ap, shapeKey('ang', an.a + an.v + an.b));
    L('marks').appendChild(ap);
    if (an.t) {
      const p = bisectorPoint(v[an.v], v[an.a], v[an.b], 30);
      for (const q of angleLabels) {
        const gap = 28 - Math.abs(p.x - q.x);
        if (gap <= 0 || Math.abs(p.y - q.y) >= 13) continue;
        const dir = p.x < q.x ? -1 : 1;
        p.x += (dir * gap) / 2;
        q.x -= (dir * gap) / 2;
      }
      angleLabels.push(p);
    }
  }
  for (const [i, an] of (o.angles ?? []).filter((x) => x.t).entries()) {
    L('labels').appendChild(text(angleLabels[i], an.t!, `lbl val small${an.em ? ' em' : ''}`));
  }
  for (const n of o.dots ?? []) {
    const dc = s('circle', { cx: v[n].x, cy: v[n].y, r: 3, class: 'pt' });
    tagShape(dc, shapeKey('pt', n));
    L('marks').appendChild(dc);
  }
  for (const n of Object.keys(v)) {
    if (o.hide?.includes(n)) continue;
    // un punct chiar în centru (de exemplu centrul cercului) se scrie lângă el, nu „în afara” lui
    const p = Math.hypot(v[n].x - center.x, v[n].y - center.y) < 4 ? pt(v[n].x - 10, v[n].y + 16) : labelOutside(v[n], center, 15);
    const lt = text(p, n, 'lbl vlbl');
    tagShape(lt, shapeKey('pt', n));
    L('labels').appendChild(lt);
  }
  for (const sl of o.sides ?? []) {
    const a = v[sl.a];
    const b = v[sl.b];
    const t = sl.at ?? 0.5;
    // labelBeside pune textul de partea opusă centrului; pentru capete diferite îl mutăm de-a lungul segmentului
    const m = lerp(a, b, t);
    const base = labelBeside(lerp(m, a, 0.01), lerp(m, b, 0.01), sl.flip ? pt(2 * m.x - center.x, 2 * m.y - center.y) : center, sl.d ?? 13);
    L('labels').appendChild(text(base, sl.t, sl.em ? 'lbl val em' : 'lbl val'));
  }
  for (const nt of o.notes ?? []) L('labels').appendChild(text(P(nt.at), nt.t, nt.cls ?? 'lbl val small'));

  let run: Playback | null = null;
  const play = () => {
    run?.finish();
    run = introFigure(bd.svg);
  };
  prepareIntro(bd.svg);
  whenVisible(bd.svg, play);
  registerReplay(bd.svg, play);
  return bd.svg;
}
