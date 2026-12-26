// Desenul static dintr-o problemă: trapezul la scară, cu datele scrise pe el. Se trasează singur când apare.
import { board } from '../../core/board';
import { s, line, polygon, text, labelOutside, labelBeside, rightAnglePath, arcPath, bisectorPoint, ticksPath } from '../../core/svg';
import { whenVisible } from '../../core/motion';
import { introFigure, registerReplay, prepareIntro, type Playback } from '../../core/choreo';
import { mid, pt, lerp, type Pt } from '../../core/geometry';
import { type Kind, fromMeasures } from './model';

export type SideKey = 'AB' | 'CD' | 'AD' | 'BC' | 'h' | 'Lm' | 'AC' | 'BD' | 'proj' | 'Ls';

export interface SketchOpts {
  kind: Kind;
  B: number;
  b: number;
  h: number;
  offset?: number;
  labels?: Partial<Record<SideKey, string>>;
  height?: 'D' | 'C' | 'both' | 'none';
  midline?: boolean;
  diagonals?: boolean;
  Ls?: boolean;
  angles?: Partial<Record<'A' | 'B' | 'C' | 'D', string>>;
  equalLegs?: boolean;
  w?: number;
  hgt?: number;
  /** Ce trebuie aflat: scris cu roșu și cu semnul întrebării. */
  unknown?: SideKey;
}

export function sketch(o: SketchOpts): SVGSVGElement {
  const W = o.w ?? 340;
  const H = o.hgt ?? 200;
  const bd = board(W, H, { label: 'desenul problemei', cls: 'sketch' });
  const raw = fromMeasures(o.kind, o.B, o.b, o.h, o.offset);
  const minX = Math.min(raw.A.x, raw.D.x);
  const maxX = Math.max(raw.B.x, raw.C.x);
  const padX = 34;
  // cu înălțimea desenată, sub bază e nevoie de loc pentru E/F și pentru lungimea bazei
  const withFeet = !!o.height && o.height !== 'none';
  const padY = withFeet ? 44 : 34;
  // Aceeași scară pe orizontală și pe verticală: unghiurile desenate sunt cele reale.
  const k = Math.min((W - 2 * padX) / (maxX - minX), (H - 2 * padY) / o.h);
  const hDraw = o.h * k;
  const ox = (W - (maxX - minX) * k) / 2 - minX * k;
  const oy = (H - hDraw) / 2 - (withFeet ? 8 : 0);
  const P = (p: Pt): Pt => pt(ox + p.x * k, oy + (p.y / o.h) * hDraw);
  const v = { A: P(raw.A), B: P(raw.B), C: P(raw.C), D: P(raw.D) };
  const center = mid(mid(v.A, v.C), mid(v.B, v.D));
  const L = (layer: Parameters<typeof bd.layer>[0]) => bd.layer(layer);

  const shape = polygon([v.A, v.B, v.C, v.D], 'trap');
  L('main').appendChild(shape);

  // la o bază mică scurtă, C și D se scriu în lateral, ca deasupra să încapă lungimea ei
  const shortTop = Math.hypot(v.C.x - v.D.x, v.C.y - v.D.y) < 80;
  for (const n of ['A', 'B', 'C', 'D'] as const) {
    const p =
      shortTop && n === 'D' ? pt(v.D.x - 14, v.D.y - 2) : shortTop && n === 'C' ? pt(v.C.x + 14, v.C.y - 2) : labelOutside(v[n], center, 15);
    L('labels').appendChild(text(p, n, 'lbl vlbl'));
  }

  const lab = (key: SideKey, a: Pt, b: Pt, d = 13) => {
    const t = o.labels?.[key];
    if (!t) return;
    const isUnknown = o.unknown === key;
    L('labels').appendChild(text(labelBeside(a, b, center, d), t, isUnknown ? 'lbl val em' : 'lbl val'));
  };
  // dacă e desenată înălțimea, sub bază stau literele E/F; lungimea bazei coboară sub ele
  lab('AB', v.A, v.B, withFeet ? 32 : 13);
  lab('CD', v.D, v.C, shortTop ? 15 : 13);
  // pe partea de jos a laturii, ca să nu se suprapună cu mijlocul M / N
  lab('AD', v.A, lerp(v.A, v.D, 0.5), 15);
  lab('BC', v.B, lerp(v.B, v.C, 0.5), 15);

  const feet: Pt[] = [];
  const hMode = o.height ?? 'none';
  if (hMode === 'D' || hMode === 'both') feet.push(pt(v.D.x, v.A.y));
  if (hMode === 'C' || hMode === 'both') feet.push(pt(v.C.x, v.A.y));
  const tops = hMode === 'C' ? [v.C] : hMode === 'D' ? [v.D] : [v.D, v.C];
  feet.forEach((f, i) => {
    const top = tops[i];
    const hl = line(top, f, 'aux dashed');
    L('aux').appendChild(hl);
    L('marks').appendChild(s('path', { d: rightAnglePath(f, top, v.B.x > f.x ? v.B : v.A, 8), class: 'mark' }));
    if (i === 0 && o.labels?.h) {
      // eticheta înălțimii stă în partea de jos, ca să nu cadă pe linia mijlocie
      L('labels').appendChild(text(pt(f.x + 6, top.y + (f.y - top.y) * 0.74), o.labels.h, `lbl val start ${o.unknown === 'h' ? 'em' : ''}`));
    }
    if (i === 0) L('labels').appendChild(text(pt(f.x, f.y + 16), hMode === 'C' ? 'F' : 'E', 'lbl small'));
    if (i === 1) L('labels').appendChild(text(pt(f.x, f.y + 16), 'F', 'lbl small'));
  });
  if (o.labels?.proj && feet[0]) {
    L('labels').appendChild(text(pt((v.A.x + feet[0].x) / 2, v.A.y + 16), o.labels.proj, `lbl val ${o.unknown === 'proj' ? 'em' : ''}`));
  }

  if (o.kind === 'dreptunghic') {
    L('marks').appendChild(s('path', { d: rightAnglePath(v.A, v.B, v.D, 9), class: 'mark' }));
    L('marks').appendChild(s('path', { d: rightAnglePath(v.D, v.C, v.A, 9), class: 'mark' }));
  }
  if (o.equalLegs) {
    L('marks').appendChild(s('path', { d: ticksPath(v.A, v.D, 1), class: 'mark' }));
    L('marks').appendChild(s('path', { d: ticksPath(v.B, v.C, 1), class: 'mark' }));
  }

  const M = mid(v.A, v.D);
  const N = mid(v.B, v.C);
  if (o.midline) {
    const ml = line(M, N, o.unknown === 'Lm' ? 'em-line' : 'ink-line');
    L('main').appendChild(ml);
    L('labels').appendChild(text(labelOutside(M, center, 14), 'M', 'lbl small'));
    L('labels').appendChild(text(labelOutside(N, center, 14), 'N', 'lbl small'));
    if (o.labels?.Lm) L('labels').appendChild(text(pt((M.x + N.x) / 2, M.y - 13), o.labels.Lm, `lbl val ${o.unknown === 'Lm' ? 'em' : ''}`));
  }
  if (o.diagonals || o.Ls) {
    for (const [a, b, key] of [[v.A, v.C, 'AC'], [v.B, v.D, 'BD']] as const) {
      const dl = line(a, b, 'aux');
      L('aux').appendChild(dl);
      const t = o.labels?.[key];
      if (t) {
        const pos = mid(a, mid(a, b));
        L('labels').appendChild(text(pt(pos.x, pos.y - 6), t, 'lbl val'));
      }
    }
  }
  if (o.Ls) {
    const Pp = mid(v.B, v.D);
    const Q = mid(v.A, v.C);
    const ls = line(Q, Pp, o.unknown === 'Ls' ? 'em-line' : 'ink-line');
    L('main').appendChild(ls);
    L('marks').appendChild(s('circle', { cx: Pp.x, cy: Pp.y, r: 3, class: 'pt' }));
    L('marks').appendChild(s('circle', { cx: Q.x, cy: Q.y, r: 3, class: 'pt' }));
    L('labels').appendChild(text(pt(Pp.x + 8, Pp.y + 14), 'P', 'lbl small'));
    L('labels').appendChild(text(pt(Q.x - 8, Q.y - 8), 'Q', 'lbl small'));
    if (o.labels?.Ls) L('labels').appendChild(text(pt((Pp.x + Q.x) / 2, Pp.y + 16), o.labels.Ls, `lbl val ${o.unknown === 'Ls' ? 'em' : ''}`));
  }
  for (const [n, a, b] of [
    ['A', v.D, v.B],
    ['B', v.A, v.C],
    ['C', v.B, v.D],
    ['D', v.C, v.A],
  ] as const) {
    const t = o.angles?.[n];
    if (!t) continue;
    const vx = v[n];
    L('marks').appendChild(s('path', { d: arcPath(vx, a, b, 16), class: 'arc' }));
    L('labels').appendChild(text(bisectorPoint(vx, a, b, 30), t, 'lbl val small'));
  }

  // Se desenează singur când apare; butonul „reia” îl redesenează.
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
