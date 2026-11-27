// Trapezul interactiv: colțurile se trag, iar tot ce depinde de ele se recalculează pe loc.
import { board } from '../../core/board';
import { s, setS, line, setLine, polygon, ptsAttr, text, moveText, draggable, unitsPerPx, labelOutside, arcPath, bisectorPoint } from '../../core/svg';
import { h } from '../../core/dom';
import { whenVisible, reducedMotion } from '../../core/motion';
import { introFigure, prepareIntro, replayButton, type Playback } from '../../core/choreo';
import { mid, type Pt } from '../../core/geometry';
import { type Kind, type TrapState, type Measures, type V, defaultState, dragVertex, measure } from './model';

export const FIG_W = 400;
export const FIG_H = 280;

export interface Overlay {
  /** Creează elementele (o singură dată). */
  create(layers: OverlayLayers): void;
  /** Le actualizează la fiecare mișcare. */
  update(m: Measures): void;
}

export interface OverlayLayers {
  fill: SVGGElement;
  aux: SVGGElement;
  main: SVGGElement;
  marks: SVGGElement;
  labels: SVGGElement;
}

export interface ReadoutRow {
  label: string;
  value: string;
  em?: boolean;
}

export interface TrapFigureOpts {
  kind: Kind;
  state?: TrapState;
  overlays?: Overlay[];
  readout?: (m: Measures) => ReadoutRow[];
  /** Propoziția de sub desen care leagă ce vezi de formulă. */
  check?: (m: Measures) => string;
  /** Ce vârfuri se pot trage (implicit toate). */
  movable?: V[];
  label?: string;
  /** Butoane pentru tipul de trapez (oarecare / isoscel / dreptunghic). */
  kindSwitch?: Kind[];
  /** Animația proprie lecției, pornită după ce desenul s-a trasat (și la „reia”). */
  afterIntro?: (fig: TrapFigure) => Playback | void;
}

export interface TrapFigure {
  el: HTMLElement;
  svg: SVGSVGElement;
  get(): Measures;
  set(state: TrapState): void;
  /** Redesenează (de ex. după ce o lecție și-a schimbat propriile setări). */
  refresh(): void;
  /** Straturile desenului, pentru animațiile proprii ale lecțiilor. */
  layers: OverlayLayers;
  /** Reia animația de intrare (și pe cea a lecției). */
  replay(): void;
}

const KIND_LABEL: Record<Kind, string> = { oarecare: 'oarecare', isoscel: 'isoscel', dreptunghic: 'dreptunghic' };

/** Ținte în plus (apăsabile) pe care o lecție le dă desenului pe care îl construiește. Vezi extras.ts. */
let pendingExtras: Overlay[] = [];
export function setFigureExtras(list: Overlay[]): void {
  pendingExtras = list;
}

export function trapFigure(opts: TrapFigureOpts): TrapFigure {
  let state: TrapState = opts.state ? { ...opts.state } : defaultState(opts.kind);
  const bd = board(FIG_W, FIG_H, { label: opts.label ?? 'trapez pe care îl poți modifica', cls: 'trap-fig' });
  const L = {
    fill: bd.layer('fill'),
    aux: bd.layer('aux'),
    main: bd.layer('main'),
    marks: bd.layer('marks'),
    labels: bd.layer('labels'),
  };
  const bounds = { minX: 20, maxX: FIG_W - 20, minY: 30, maxY: FIG_H - 30 };

  const shape = polygon([], 'trap');
  L.main.appendChild(shape);
  const overlays = [...(opts.overlays ?? []), ...pendingExtras];
  for (const o of overlays) o.create(L);

  const names: V[] = ['A', 'B', 'C', 'D'];
  const labels = new Map<V, SVGTextElement>();
  const handles = new Map<V, { g: SVGGElement; hit: SVGCircleElement; dot: SVGCircleElement }>();
  const movable = new Set(opts.movable ?? names);
  for (const n of names) {
    const t = text({ x: 0, y: 0 }, n, 'lbl vlbl');
    labels.set(n, t);
    L.labels.appendChild(t);
    const g = s('g', { class: movable.has(n) ? 'handle' : 'handle fixed', tabindex: movable.has(n) ? 0 : null, role: movable.has(n) ? 'button' : null, 'aria-roledescription': movable.has(n) ? 'punct de tras' : null, 'aria-label': `vârful ${n}, se mută cu săgețile` });
    const hit = s('circle', { r: 22, class: 'hit' });
    const dot = s('circle', { r: 5, class: 'hdot' });
    g.append(hit, dot);
    bd.layer('handles').appendChild(g);
    handles.set(n, { g, hit, dot });
  }

  const readout = h('dl', { class: 'readout' });
  const check = h('p', { class: 'check' });
  // Anunțul pentru cititorul de ecran: doar la final de tragere sau la mutarea cu tastatura, nu la fiecare pixel.
  const live = h('p', { class: 'sr-only', 'aria-live': 'polite' });
  const announce = () => {
    const t = check.textContent ?? '';
    live.textContent = t;
  };

  const render = () => {
    const m = measure(state);
    const v = m.v;
    shape.setAttribute('points', ptsAttr([v.A, v.B, v.C, v.D]));
    const center = mid(mid(v.A, v.C), mid(v.B, v.D));
    for (const n of names) {
      const p = v[n];
      moveText(labels.get(n)!, labelOutside(p, center, 18));
      const hd = handles.get(n)!;
      setS(hd.hit, { cx: p.x, cy: p.y });
      setS(hd.dot, { cx: p.x, cy: p.y });
    }
    for (const o of overlays) o.update(m);
    if (opts.readout) {
      const rows = opts.readout(m);
      readout.replaceChildren(
        ...rows.flatMap((r) => [
          h('dt', { class: r.em ? 'em' : '' }, r.label),
          h('dd', { class: r.em ? 'em' : '' }, r.value),
        ]),
      );
    }
    if (opts.check) check.innerHTML = opts.check(m);
    return m;
  };

  // Ținta de atingere: minim 44px pe ecran, oricât de mic e desenul.
  const sizeHits = () => {
    const r = Math.max(14, 22 * unitsPerPx(bd.svg));
    handles.forEach((hd) => setS(hd.hit, { r }));
  };

  for (const n of names) {
    if (!movable.has(n)) continue;
    const hd = handles.get(n)!;
    draggable(bd.svg, hd.g, {
      onStart: () => {
        run?.finish();
        sizeHits();
      },
      onMove: (p: Pt) => {
        state = dragVertex(state, n, p, bounds);
        render();
      },
      onEnd: announce,
    });
    // Tastatura: săgețile mută vârful cu câte un pătrățel.
    hd.g.addEventListener('keydown', (e) => {
      const k = (e as KeyboardEvent).key;
      const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[k];
      if (!d) return;
      e.preventDefault();
      const v = measure(state).v[n];
      state = dragVertex(state, n, { x: v.x + d[0], y: v.y + d[1] }, bounds);
      render();
      announce();
    });
  }

  const el = h('figure', { class: 'figure' });
  if (opts.kindSwitch?.length) {
    const sw = h('div', { class: 'kind-switch', role: 'group', 'aria-label': 'tipul trapezului' });
    for (const k of opts.kindSwitch) {
      const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === state.kind) }, KIND_LABEL[k]);
      b.addEventListener('click', () => {
        state = defaultState(k);
        sw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
        play();
      });
      sw.appendChild(b);
    }
    el.appendChild(sw);
  }
  el.append(h('div', { class: 'fig-wrap' }, bd.svg), h('figcaption', {}, readout, check, live));
  el.appendChild(h('p', { class: 'hint-hand fig-foot' }, h('span', {}, 'trage de punctele albastre'), replayButton(() => play())));

  render();
  // La prima apariție, trapezul se desenează singur; apoi pornește animația lecției, dacă are una.
  let run: Playback | null = null;
  let token = 0;
  const play = () => {
    const my = ++token;
    run?.finish();
    const intro = introFigure(bd.svg);
    run = intro;
    intro.done.then(() => {
      if (my !== token || !opts.afterIntro) return;
      const extra = opts.afterIntro(api);
      if (extra) run = extra;
    });
  };
  prepareIntro(bd.svg);
  whenVisible(el, () => {
    sizeHits();
    play();
  });
  window.addEventListener('resize', sizeHits, { passive: true });

  const api: TrapFigure = {
    el,
    svg: bd.svg,
    get: () => measure(state),
    set: (st) => {
      state = { ...st };
      render();
    },
    refresh: () => {
      render();
    },
    layers: L,
    replay: () => play(),
  };
  return api;
}

// ——— Piese de desen refolosite de lecții ———

/** Segment între două puncte calculate din măsurători. */
export function segOverlay(get: (m: Measures) => [Pt, Pt], cls: string, layer: keyof OverlayLayers = 'main'): Overlay {
  let el: SVGLineElement;
  return {
    create: (L) => {
      el = line({ x: 0, y: 0 }, { x: 0, y: 0 }, cls);
      L[layer].appendChild(el);
    },
    update: (m) => {
      const [a, b] = get(m);
      setLine(el, a, b);
    },
  };
}

/** Punct mic cu etichetă. */
export function pointOverlay(get: (m: Measures) => Pt, name: string, offset: Pt = { x: 0, y: -10 }, cls = 'pt'): Overlay {
  let c: SVGCircleElement;
  let t: SVGTextElement;
  return {
    create: (L) => {
      c = s('circle', { r: 3.5, class: cls });
      t = text({ x: 0, y: 0 }, name, 'lbl small');
      L.marks.appendChild(c);
      L.labels.appendChild(t);
    },
    update: (m) => {
      const p = get(m);
      setS(c, { cx: p.x, cy: p.y });
      moveText(t, { x: p.x + offset.x, y: p.y + offset.y });
    },
  };
}

/** Text care urmărește un punct (de exemplu o lungime scrisă lângă segment). */
export function textOverlay(get: (m: Measures) => { p: Pt; t: string }, cls = 'lbl val'): Overlay {
  let t: SVGTextElement;
  return {
    create: (L) => {
      t = text({ x: 0, y: 0 }, '', cls);
      L.labels.appendChild(t);
    },
    update: (m) => {
      const r = get(m);
      moveText(t, r.p, r.t);
    },
  };
}

/** Drum SVG arbitrar (arce de unghi, semne de unghi drept, liniuțe). */
export function pathOverlay(get: (m: Measures) => string, cls: string, layer: keyof OverlayLayers = 'marks'): Overlay {
  let p: SVGPathElement;
  return {
    create: (L) => {
      p = s('path', { class: cls });
      L[layer].appendChild(p);
    },
    update: (m) => p.setAttribute('d', get(m)),
  };
}

/** Arc de unghi cu valoarea în grade, care urmărește vârful. */
export function angleOverlay(
  get: (m: Measures) => [Pt, Pt, Pt],
  value: (m: Measures) => string,
  cls = 'arc',
  r = 20,
  count = 1,
): Overlay {
  let p: SVGPathElement;
  let t: SVGTextElement;
  return {
    create: (L) => {
      p = s('path', { class: cls });
      t = text({ x: 0, y: 0 }, '', `lbl val small${cls.includes('em') ? ' em' : ''}`);
      L.marks.appendChild(p);
      L.labels.appendChild(t);
    },
    update: (m) => {
      const [v, a, b] = get(m);
      let d = '';
      for (let i = 0; i < count; i++) d += arcPath(v, a, b, r + i * 4) + ' ';
      p.setAttribute('d', d.trim());
      moveText(t, bisectorPoint(v, a, b, r + 18), value(m));
    },
  };
}

/**
 * O copie roșie a unor linii din desen (de exemplu latura AD și arcul unghiului A) se răstoarnă
 * peste axa trapezului (mediatoarea bazei mari). La isoscel cade exact pe latura și unghiul din dreapta;
 * la trapezul oarecare cade pe alături, și asta se vede.
 * La mișcare redusă, copia apare direct răsturnată și rămâne până când elevul trage de un punct.
 */
export function mirrorAnim(fig: TrapFigure, path: (m: Measures) => string): Playback {
  const m = fig.get();
  const axisX = (m.v.A.x + m.v.B.x) / 2;
  const copy = s('path', { d: path(m), class: 'mirror-copy' });
  copy.style.transformBox = 'view-box';
  copy.style.transformOrigin = `${axisX}px ${m.v.A.y}px`;
  fig.layers.main.appendChild(copy);
  const finish = () => copy.remove();
  if (reducedMotion()) {
    copy.style.transform = 'scaleX(-1)';
    return { done: Promise.resolve(), finish };
  }
  const done = (async () => {
    await copy.animate([{ opacity: 0 }, { opacity: 0.85 }], { duration: 220, fill: 'backwards' }).finished;
    await copy.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(-1)' }], { duration: 1200, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished;
    copy.style.transform = 'scaleX(-1)';
    await new Promise((r) => setTimeout(r, 1100));
    await copy.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 450, fill: 'forwards' }).finished;
    copy.remove();
  })().catch(() => undefined);
  return { done, finish };
}
