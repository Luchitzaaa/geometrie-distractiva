// Desenul interactiv generic: puncte cu nume, tragabile, cu constrângeri date de capitol.
// Capitolul Trapezul are varianta lui (chapters/trapez/figure.ts); capitolele noi folosesc asta.
import { board } from './board';
import { s, setS, line, setLine, polygon, ptsAttr, text, moveText, draggable, unitsPerPx, labelOutside, arcPath, bisectorPoint, rightAnglePath, ticksPath } from './svg';
import { h } from './dom';
import { whenVisible } from './motion';
import { introFigure, prepareIntro, replayButton, type Playback } from './choreo';
import { type Pt, pt, mid, snap, clamp, dist, angleDeg } from './geometry';
import { SQUARE, UNIT_PER_CM, num } from './format';
import { explainable } from './explain';
import { tagShape, hitCompanion, expandShapes } from './shapes';
import type { Explanation } from './glossary';

export type Points = Record<string, Pt>;

export interface Layers {
  fill: SVGGElement;
  aux: SVGGElement;
  main: SVGGElement;
  marks: SVGGElement;
  labels: SVGGElement;
}

/** Ceva desenat care se actualizează când se mută punctele. */
export interface Ov {
  create(L: Layers): void;
  update(p: Points): void;
}

export interface Row {
  label: string;
  value: string;
  em?: boolean;
}

export interface DragFigOpts {
  w?: number;
  h?: number;
  /** Punctele de pornire. */
  start: Points;
  /** Ce puncte se pot trage. */
  movable: string[];
  /** Mută punctul `name` spre `to`, respectând figura (isoscel, dreptunghi...). Întoarce toate punctele. */
  drag(p: Points, name: string, to: Pt): Points;
  /** Conturul principal (se trasează primul), ca listă de nume. */
  shape?: string[];
  /** Cerc principal: centrul și un punct de pe el. */
  circle?: [string, string];
  /** `false` când desenul își trasează singur grila (reperul cartezian). */
  grid?: boolean;
  overlays?: Ov[];
  readout?: (p: Points) => Row[];
  check?: (p: Points) => string;
  label?: string;
  /** Variante de pornire (ex.: „isoscel”, „echilateral”), ca butoane. */
  variants?: { label: string; start: Points }[];
  /** Punctele care nu primesc etichetă automată. */
  noLabel?: string[];
  afterIntro?: (f: DragFig) => Playback | void;
}

export interface DragFig {
  el: HTMLElement;
  svg: SVGSVGElement;
  get(): Points;
  set(p: Points): void;
  refresh(): void;
  layers: Layers;
}

let extraOvs: Ov[] = [];
/** Piese în plus (de exemplu ținte apăsabile) pentru desenele construite până la următorul apel. */
export function setDragExtras(list: Ov[]): void {
  extraOvs = list;
}

/** O linie groasă și invizibilă peste un segment: ținta pe care o apeși ca să afli ce e. */
export function hitSegOv(get: (p: Points) => [Pt, Pt], label: string, explain: (p: Points) => Explanation, shape?: string): Ov {
  let el: SVGLineElement;
  let last: Points | null = null;
  return {
    create(L) {
      el = line(pt(0, 0), pt(0, 0), 'hitline');
      if (shape) tagShape(el, shape);
      L.labels.appendChild(el);
      explainable(el, label, () => explain(last!));
    },
    update(p) {
      last = p;
      setLine(el, ...get(p));
    },
  };
}

export function dragFig(o: DragFigOpts): DragFig {
  const overlays = [...(o.overlays ?? []), ...extraOvs];
  const W = o.w ?? 400;
  const H = o.h ?? 280;
  let pts: Points = { ...o.start };
  const bd = board(W, H, { label: o.label ?? 'desen pe care îl poți modifica', cls: 'trap-fig', grid: o.grid });
  // vârfurile sunt butoane: un `img` și-ar ascunde copiii de cititoarele de ecran
  bd.svg.setAttribute('role', 'group');
  const L: Layers = { fill: bd.layer('fill'), aux: bd.layer('aux'), main: bd.layer('main'), marks: bd.layer('marks'), labels: bd.layer('labels') };
  const shape = o.shape ? polygon([], 'trap') : null;
  if (shape) L.main.appendChild(shape);
  const circ = o.circle ? s('circle', { class: 'trap' }) : null;
  if (circ) {
    tagShape(circ, `circ:${o.circle![0]}`);
    L.main.appendChild(circ);
  }
  for (const ov of overlays) ov.create(L);

  const names = Object.keys(pts).filter((n) => !(o.noLabel ?? []).includes(n));
  const labels = new Map(names.map((n) => [n, text(pt(0, 0), n, 'lbl vlbl')] as const));
  labels.forEach((t, n) => tagShape(t, `pt:${n}`));
  labels.forEach((t) => L.labels.appendChild(t));
  const handles = new Map<string, { g: SVGGElement; hit: SVGCircleElement; dot: SVGCircleElement }>();
  for (const n of o.movable) {
    const g = s('g', { class: 'handle', tabindex: 0, role: 'button', 'aria-roledescription': 'punct de tras', 'aria-label': `punctul ${n}, se mută cu săgețile` });
    tagShape(g, `pt:${n}`);
    // raza zonei de atingere: 20 px pe ecran (vezi sizeHits)
    const hit = s('circle', { r: 22, class: 'hit' });
    const dot = s('circle', { r: 5, class: 'hdot' });
    g.append(hit, dot);
    bd.layer('handles').appendChild(g);
    handles.set(n, { g, hit, dot });
  }
  const readout = h('dl', { class: 'readout' });
  const check = h('p', { class: 'check' });
  const live = h('p', { class: 'sr-only', 'aria-live': 'polite' });

  const render = () => {
    if (shape && o.shape) shape.setAttribute('points', ptsAttr(o.shape.map((n) => pts[n])));
    if (circ && o.circle) {
      const [c, on] = o.circle;
      setS(circ, { cx: pts[c].x, cy: pts[c].y, r: dist(pts[c], pts[on]) });
    }
    const all = Object.values(pts);
    const center = o.circle ? pts[o.circle[0]] : pt(all.reduce((a, p) => a + p.x, 0) / all.length, all.reduce((a, p) => a + p.y, 0) / all.length);
    labels.forEach((t, n) => moveText(t, labelOutside(pts[n], center, 18)));
    handles.forEach((hd, n) => {
      setS(hd.hit, { cx: pts[n].x, cy: pts[n].y });
      setS(hd.dot, { cx: pts[n].x, cy: pts[n].y });
    });
    for (const ov of overlays) ov.update(pts);
    if (o.readout) readout.replaceChildren(...o.readout(pts).flatMap((r) => [h('dt', { class: r.em ? 'em' : '' }, r.label), h('dd', { class: r.em ? 'em' : '' }, r.value)]));
    if (o.check) check.innerHTML = expandShapes(o.check(pts));
  };
  const announce = () => (live.textContent = check.textContent ?? '');
  const sizeHits = () => {
    const r = Math.max(14, 22 * unitsPerPx(bd.svg));
    handles.forEach((hd) => setS(hd.hit, { r }));
  };
  let run: Playback | null = null;
  for (const [n, hd] of handles) {
    draggable(bd.svg, hd.g, {
      onStart: () => {
        run?.finish();
        sizeHits();
      },
      onMove: (p) => {
        pts = o.drag(pts, n, p);
        render();
      },
      onEnd: announce,
    });
    hd.g.addEventListener('keydown', (e) => {
      const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[(e as KeyboardEvent).key];
      if (!d) return;
      e.preventDefault();
      pts = o.drag(pts, n, pt(pts[n].x + d[0] * SQUARE, pts[n].y + d[1] * SQUARE));
      render();
      announce();
    });
  }

  const el = h('figure', { class: 'figure' });
  if (o.variants?.length) {
    const sw = h('div', { class: 'kind-switch', role: 'group', 'aria-label': 'varianta figurii' });
    o.variants.forEach((v, i) => {
      const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(i === 0) }, v.label);
      b.addEventListener('click', () => {
        pts = { ...v.start };
        sw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
        play();
      });
      sw.appendChild(b);
    });
    el.appendChild(sw);
  }
  el.append(h('div', { class: 'fig-wrap' }, bd.svg), h('figcaption', {}, readout, check, live));
  el.appendChild(h('p', { class: 'hint-hand fig-foot' }, h('span', {}, 'trage de punctele albastre'), replayButton(() => play())));

  let token = 0;
  const play = () => {
    const my = ++token;
    run?.finish();
    const intro = introFigure(bd.svg);
    run = intro;
    intro.done.then(() => {
      if (my !== token || !o.afterIntro) return;
      const extra = o.afterIntro(api);
      if (extra) run = extra;
    });
  };
  const api: DragFig = {
    el,
    svg: bd.svg,
    get: () => pts,
    set: (p) => {
      pts = { ...p };
      render();
    },
    refresh: render,
    layers: L,
  };
  render();
  prepareIntro(bd.svg);
  whenVisible(el, () => {
    sizeHits();
    play();
  });
  return api;
}

export const BOUNDS = { minX: 20, maxX: 380, minY: 30, maxY: 250 };

/** Punct liber, prins de pătrățele și ținut în foaie. */
export const freePt = (to: Pt, b = BOUNDS): Pt => pt(clamp(snap(to.x, SQUARE), b.minX, b.maxX), clamp(snap(to.y, SQUARE), b.minY, b.maxY));

/** Lungime în cm între două puncte din desen. */
export const cmLen = (a: Pt, b: Pt): number => dist(a, b) / UNIT_PER_CM;
export const fmtCm = (v: number, approxIfNeeded = true): string => {
  const exact = Math.abs(v * 100 - Math.round(v * 100)) < 1e-7;
  return `${approxIfNeeded && !exact ? '≈ ' : ''}${num(v)} cm`;
};
export const ang = (a: Pt, v: Pt, b: Pt): number => angleDeg(a, v, b);

/** `shape`: cheia din text (de ex. 'seg:AB'); cu ea, segmentul se aprinde la hover și primește țintă mai groasă. */
export function segOv(get: (p: Points) => [Pt, Pt], cls = 'ink-line', layer: keyof Layers = 'main', shape?: string): Ov {
  let el: SVGLineElement;
  let hit: SVGLineElement | null = null;
  return {
    create: (L) => {
      L[layer].appendChild((el = line(pt(0, 0), pt(0, 0), cls)));
      if (shape) {
        tagShape(el, shape);
        hit = hitCompanion(el, shape) as SVGLineElement;
      }
    },
    update: (p) => {
      const [a, b] = get(p);
      setLine(el, a, b);
      if (hit) setLine(hit, a, b);
    },
  };
}

export function polyOv(get: (p: Points) => Pt[], cls = 'fill-piece blue', layer: keyof Layers = 'fill', shape?: string): Ov {
  let el: SVGPolygonElement;
  return {
    create: (L) => {
      L[layer].appendChild((el = polygon([], cls)));
      if (shape) tagShape(el, shape);
    },
    update: (p) => el.setAttribute('points', ptsAttr(get(p))),
  };
}

export function dotOv(get: (p: Points) => Pt, name: string, off: Pt = pt(0, -13), cls = 'pt'): Ov {
  let c: SVGCircleElement;
  let t: SVGTextElement;
  return {
    create: (L) => {
      L.marks.appendChild((c = s('circle', { r: 3.5, class: cls })));
      L.labels.appendChild((t = text(pt(0, 0), name, 'lbl small')));
      tagShape(c, `pt:${name}`);
      tagShape(t, `pt:${name}`);
    },
    update: (p) => {
      const q = get(p);
      setS(c, { cx: q.x, cy: q.y });
      moveText(t, pt(q.x + off.x, q.y + off.y));
    },
  };
}

export function textOv(get: (p: Points) => { at: Pt; t: string }, cls = 'lbl val'): Ov {
  let t: SVGTextElement;
  return {
    create: (L) => L.labels.appendChild((t = text(pt(0, 0), '', cls))),
    update: (p) => {
      const r = get(p);
      moveText(t, r.at, r.t);
    },
  };
}

export function pathOv(get: (p: Points) => string, cls = 'mark', layer: keyof Layers = 'marks', shape?: string): Ov {
  let el: SVGPathElement;
  let hit: SVGElement | null = null;
  return {
    create: (L) => {
      L[layer].appendChild((el = s('path', { class: cls })));
      if (shape) {
        tagShape(el, shape);
        hit = hitCompanion(el, shape);
      }
    },
    update: (p) => {
      const d = get(p);
      el.setAttribute('d', d);
      hit?.setAttribute('d', d);
    },
  };
}

/** Arc de unghi cu valoarea lui, în vârful V. */
export function angleOv(v: string, a: string, b: string, cls = 'arc', r = 20, count = 1, fmt = (x: number) => `${Math.round(x)}°`, shape?: string): Ov {
  let path: SVGPathElement;
  let t: SVGTextElement;
  return {
    create: (L) => {
      L.marks.appendChild((path = s('path', { class: cls })));
      if (shape) tagShape(path, shape);
      L.labels.appendChild((t = text(pt(0, 0), '', `lbl val small${cls.includes('em') ? ' em' : ''}`)));
    },
    update: (p) => {
      let d = '';
      for (let i = 0; i < count; i++) d += arcPath(p[v], p[a], p[b], r + i * 4) + ' ';
      path.setAttribute('d', d.trim());
      moveText(t, bisectorPoint(p[v], p[a], p[b], r + 18), fmt(angleDeg(p[a], p[v], p[b])));
    },
  };
}

export const rightOv = (v: string, a: string, b: string, cls = 'mark'): Ov => pathOv((p) => rightAnglePath(p[v], p[a], p[b], 9), cls);
export const ticksOv = (a: string, b: string, n = 1, cls = 'mark'): Ov => pathOv((p) => ticksPath(p[a], p[b], n), cls);
export const midOf = (p: Points, a: string, b: string): Pt => mid(p[a], p[b]);
