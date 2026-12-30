// Atelierul: foaia cu pătrățele pe tot ecranul. Sus bara mică, jos cele șase unelte.
// Un deget desenează, două deget măresc și mută foaia.
import { STUDENT_KEYS } from '../core/local-data';
import { h, clear } from '../core/dom';
import { s, line, text, arcPath, rightAnglePath } from '../core/svg';
import { type Pt, pt, dist, sub, add, scale } from '../core/geometry';
import { SQUARE, cuNumar } from '../core/format';
import { haptic } from '../core/haptics';
import {
  type Drawing, type Id, type Resolved, emptyDrawing, resolve, addPoint, addSegment, addAngle, addCircle, addLine, addMidpoint,
  eraseSet, erase, movePoint, isMovable, nearestPoint, nearestSegment, angleValue, History, isOnSegment, type SegmentObj } from './model';
import { placeSpot, isExisting, isTouch } from './gesture';
import { type Caught, type AnglePick, catchSpot, radiusFor, eraserHits, pickAngle, HALF_CM } from './snap';
import { labelLayout, isRightAngle, cmText, degText, radiusText } from './layout';
import { ICONS, BUILD_ICONS } from './icons';
import { exportPng } from './export';
import { findQuads } from './detect';
import { CHALLENGES, type Challenge } from './challenges';

type Tool = 'line' | 'circle' | 'angle' | 'build' | 'move' | 'erase';
type Build = 'mid' | 'parallel' | 'perp';

const TOOLS: { id: Tool; label: string; hint: string }[] = [
  { id: 'line', label: 'Linie', hint: 'Trage o linie sau atinge cele două capete.' },
  { id: 'circle', label: 'Cerc', hint: 'Pune degetul în centru și trage raza.' },
  { id: 'angle', label: 'Unghi', hint: 'Atinge între două laturi sau pe vârf.' },
  { id: 'build', label: 'Construiește', hint: 'Alege ce construiești.' },
  { id: 'move', label: 'Mută', hint: 'Trage de un punct sau de foaie.' },
  { id: 'erase', label: 'Radieră', hint: 'Trage peste ce vrei să ștergi.' },
];

const BUILDS: { id: Build; label: string; first: string; second?: string }[] = [
  { id: 'mid', label: 'Mijloc', first: 'Atinge segmentul.' },
  { id: 'parallel', label: 'Paralelă', first: 'Trage din punct până pe segment.', second: 'Acum atinge punctul.' },
  { id: 'perp', label: 'Perpendiculară', first: 'Trage din punct până pe segment.', second: 'Acum atinge punctul.' },
];

const STORE = STUDENT_KEYS.drawing;
/** Uneltele puse deja în bară. */
const READY: Tool[] = ['line', 'circle', 'angle', 'build', 'move', 'erase'];
/** Raze în pixeli de ecran. */
const SNAP = { touch: { point: 22, cross: 18, node: 8 }, mouse: { point: 14, cross: 10, node: 7 } };
const TAP_PX = 10;
const ZOOM = { min: 0.35, max: 4 };
const LENS = { r: 56, zoom: 1.8, lift: 96 };

/** Desenele salvate de versiunile vechi rămân valabile: au aceeași formă. Ce nu arată a desen se ignoră. */
function loadDrawing(): Drawing {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.objs) && typeof d.seq === 'number') return d;
    }
  } catch {
    /* stocare indisponibilă: pornim cu foaia goală */
  }
  return emptyDrawing();
}

function saveDrawing(d: Drawing): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(d));
  } catch {
    /* nu e grav: desenul rămâne până închizi pagina */
  }
}

type Gesture = { pointer: number; type: string; down: Pt; screen: Pt; moved: boolean } & (
  | { kind: 'line'; start: Caught; end: Caught; second: boolean }
  | { kind: 'circle'; center: Caught; radius: number }
  | { kind: 'angle'; pick: AnglePick | null }
  | { kind: 'move'; id: Id; before: Drawing; at: Pt }
  | { kind: 'pan'; from: Pt }
  | { kind: 'erase'; ids: Set<Id>; last: Pt }
  | { kind: 'build' }
);

const count = (n: number, one: string, many: string): string => (n === 1 ? `1 ${one}` : cuNumar(n, many));

let uid = 0;

/**
 * Atelierul. Cu `task`, apare ca fereastră peste o lecție: enunțul problemei stă sus,
 * fără provocări și ghid, iar butonul de înapoi închide fereastra.
 */
export function atelierPage(opts: { task?: string; close?: () => void } = {}): HTMLElement {
  const hist = new History(loadDrawing());
  let tool: Tool = 'line';
  let build: Build | null = null;
  let buildRef: Id | null = null;
  let buildAt: Id | null = null;
  let pending: Caught | null = null; // primul capăt, la „atingere, apoi atingere”
  let snapGrid = true;
  let challenge: Challenge | null = null;
  let gesture: Gesture | null = null;
  let kbSel: Id | null = null;
  const view = { x: 0, y: 0, k: 1 };
  const size = { w: 375, h: 600 };
  const fingers = new Map<number, Pt>();
  let pinch: { d: number; world: Pt; k: number } | null = null;
  let lastCatch = '';

  const worldId = `at-world-${++uid}`;
  const clipId = `at-clip-${uid}`;
  const svg = s('svg', { class: 'atelier-board', role: 'application', 'aria-label': 'foaia atelierului. Tasta N alege următorul punct, săgețile îl mută cu câte un pătrățel.', tabindex: '0' });
  const gridG = s('g');
  const L = { circles: s('g'), lines: s('g'), segs: s('g'), marks: s('g'), pts: s('g'), labels: s('g') };
  const world = s('g', { id: worldId }, gridG, ...Object.values(L));
  const viewG = s('g', {}, world);
  const lensG = s('g', { class: 'at-lens', 'aria-hidden': 'true' });
  const clip = s('circle', { r: LENS.r });
  svg.append(s('defs', {}, s('clipPath', { id: clipId }, clip)), viewG, lensG);

  const hint = h('p', { class: 'at-hint hand', 'aria-live': 'polite' });
  const say = (msg: string): void => {
    hint.textContent = msg;
  };
  const status = h('p', { class: 'at-status sr-only' });
  const kbLive = h('p', { class: 'sr-only', 'aria-live': 'polite' });
  const detect = h('details', { class: 'at-detect', 'aria-live': 'polite', hidden: true });
  const detectHead = h('summary');
  const detectBody = h('div');
  detect.append(detectHead, detectBody);
  const verdict = h('div', { class: 'q-feedback at-verdict', role: 'status', 'aria-live': 'polite', hidden: true });

  const u = () => 1 / view.k; // unități de desen într-un pixel
  const toScreen = (e: PointerEvent): Pt => {
    const b = svg.getBoundingClientRect();
    return pt(e.clientX - b.left, e.clientY - b.top);
  };
  const toWorld = (p: Pt): Pt => pt(view.x + p.x / view.k, view.y + p.y / view.k);
  const radii = (type: string) => {
    const r = SNAP[isTouch(type) ? 'touch' : 'mouse'];
    return { point: r.point * u(), cross: r.cross * u(), node: r.node * u() };
  };

  // ——— desenarea ———

  function drawGrid(): void {
    clear(gridG);
    const step = view.k < 0.6 ? SQUARE * 2 : SQUARE;
    const x0 = Math.floor(view.x / step) * step;
    const y0 = Math.floor(view.y / step) * step;
    const x1 = view.x + size.w / view.k;
    const y1 = view.y + size.h / view.k;
    let d = '';
    for (let x = x0; x <= x1; x += step) d += `M${x} ${y0}V${y1}`;
    for (let y = y0; y <= y1; y += step) d += `M${x0} ${y}H${x1}`;
    const g = s('path', { d, class: 'at-grid' });
    g.style.strokeWidth = `${u()}px`;
    gridG.appendChild(g);
  }

  /** Ce ar ieși dacă ai ridica degetul acum: desenul de previzualizat. */
  function preview(): Drawing {
    const dr = hist.current;
    const g = gesture;
    if (g?.kind === 'line' && (g.moved || g.second)) return withSegment(dr, g.start, g.end);
    if (g?.kind === 'line') return isExisting(g.start) ? dr : placeSpot(dr, g.start).dr;
    if (g?.kind === 'circle') {
      const c = placeSpot(dr, g.center);
      return addCircle(c.dr, c.id, g.radius);
    }
    if (g?.kind === 'angle' && g.pick) return addAngle(dr, g.pick.a, g.pick.v, g.pick.b);
    if (pending && !isExisting(pending)) return placeSpot(dr, pending).dr;
    return dr;
  }

  function withSegment(dr: Drawing, a: Caught, b: Caught): Drawing {
    if (dist(a.pos, b.pos) < TAP_PX * u()) return isExisting(a) ? dr : placeSpot(dr, a).dr;
    const first = placeSpot(dr, a);
    const second = placeSpot(first.dr, b);
    return addSegment(second.dr, first.id, second.id);
  }

  function render(): void {
    const dr = preview();
    const r = resolve(dr);
    const known = new Set(hist.current.objs.map((o) => o.id));
    const gone = gesture?.kind === 'erase' ? eraseSet(dr, gesture.ids) : new Set<Id>();
    viewG.setAttribute('transform', `scale(${view.k}) translate(${-view.x} ${-view.y})`);
    svg.style.setProperty('--u', String(u()));
    drawGrid();
    for (const g of Object.values(L)) clear(g);
    const cls = (base: string, id: Id) => [base, gone.has(id) ? 'gone' : '', known.has(id) ? '' : 'sel', known.has(id) || gesture?.kind !== 'angle' ? '' : 'at-preview', buildRef === id || buildAt === id ? 'sel' : '', kbSel === id ? 'kb' : ''].filter(Boolean).join(' ');

    for (const o of dr.objs) {
      if (o.kind === 'line') {
        const l = r.lines.get(o.id);
        if (!l) continue;
        const far = scale(l.d, (size.w + size.h) * 4 * u());
        L.lines.appendChild(line(sub(l.p, far), add(l.p, far), cls('at-line', o.id)));
      } else if (o.kind === 'circle') {
        const c = r.points.get(o.c);
        if (!c) continue;
        L.circles.appendChild(s('circle', { cx: c.x, cy: c.y, r: o.r, class: cls('at-circle', o.id) }));
        if (!known.has(o.id)) L.circles.appendChild(line(c, pt(c.x + o.r, c.y), 'at-radius'));
      } else if (o.kind === 'segment') {
        const a = r.points.get(o.a);
        const b = r.points.get(o.b);
        if (a && b) L.segs.appendChild(line(a, b, cls('at-seg', o.id)));
      } else if (o.kind === 'angle') {
        const a = r.points.get(o.a);
        const v = r.points.get(o.v);
        const b = r.points.get(o.b);
        const val = angleValue(r, o);
        if (!a || !v || !b || val === null) continue;
        const d = isRightAngle(val) ? rightAnglePath(v, a, b, 16 * u()) : arcPath(v, a, b, 26 * u());
        L.marks.appendChild(s('path', { d, class: cls(isRightAngle(val) ? 'at-arc at-right' : 'at-arc', o.id) }));
      }
    }
    for (const o of dr.objs) {
      if (o.kind !== 'point') continue;
      const p = r.points.get(o.id);
      if (!p) continue;
      L.pts.appendChild(s('circle', { cx: p.x, cy: p.y, r: (o.def.type === 'mid' ? 4 : 5) * u(), class: cls('at-pt', o.id) }));
    }
    for (const l of labelLayout(dr, r, u(), { x: view.x, y: view.y, w: size.w * u(), h: size.h * u() })) {
      const el = text(l.p, l.text, cls(`at-lbl ${l.cls}`, l.of));
      el.style.fontSize = `${l.size}px`;
      el.style.strokeWidth = `${4 * u()}px`;
      L.labels.appendChild(el);
    }
    drawCatch(dr, r);
    drawLens();

    undoBtn.disabled = !hist.canUndo;
    redoBtn.disabled = !hist.canRedo;
    const cur = hist.current;
    const n = (kind: string) => cur.objs.filter((o) => o.kind === kind).length;
    status.textContent = cur.objs.length ? `${count(n('point'), 'punct', 'puncte')}, ${count(n('segment'), 'segment', 'segmente')}` : 'Foaia e goală.';
    renderDetect(cur);
  }

  /** Inelul din jurul locului prins, plus o vibrație scurtă când prinderea e nouă. */
  function drawCatch(dr: Drawing, r: Resolved): void {
    const g = gesture;
    let spot: Caught | null = null;
    if (g?.kind === 'line') spot = g.moved || g.second ? g.end : g.start;
    else if (g?.kind === 'circle') spot = g.center;
    else if (pending) spot = pending;
    let at = spot && (spot.caught === 'point' || spot.caught === 'cross') ? spot.pos : null;
    if (g?.kind === 'move' && g.moved) {
      const p = r.points.get(g.id);
      if (p && nearestPoint({ ...dr, objs: dr.objs.filter((o) => o.id !== g.id) }, r, p, 1)) at = p;
    }
    const key = at ? `${Math.round(at.x)}:${Math.round(at.y)}` : '';
    if (key && key !== lastCatch) haptic('tap');
    lastCatch = key;
    if (at) L.pts.appendChild(s('circle', { cx: at.x, cy: at.y, r: 14 * u(), class: 'at-ring' }));
  }

  /** Lupa de deasupra degetului: arată ce acoperă degetul. */
  function drawLens(): void {
    clear(lensG);
    const g = gesture;
    if (!g || !isTouch(g.type) || (g.kind !== 'line' && g.kind !== 'circle' && g.kind !== 'move')) return;
    const spot = g.kind === 'line' ? (g.moved || g.second ? g.end.pos : g.start.pos) : g.kind === 'move' ? g.at : g.moved ? pt(g.center.pos.x + g.radius, g.center.pos.y) : g.center.pos;
    const focus = g.kind === 'circle' && g.moved ? toWorld(g.screen) : spot;
    const above = g.screen.y - LENS.lift;
    const cx = Math.min(Math.max(g.screen.x, LENS.r + 4), size.w - LENS.r - 4);
    const cy = above - LENS.r < 4 ? g.screen.y + LENS.lift : above;
    clip.setAttribute('cx', String(cx));
    clip.setAttribute('cy', String(cy));
    const k = view.k * LENS.zoom;
    const inner = s('g', { 'clip-path': `url(#${clipId})` }, s('circle', { cx, cy, r: LENS.r, class: 'at-lens-bg' }), s('use', { href: `#${worldId}`, transform: `translate(${cx} ${cy}) scale(${k}) translate(${-focus.x} ${-focus.y})` }));
    lensG.append(inner, s('circle', { cx, cy, r: LENS.r, class: 'at-lens-rim' }), line(pt(cx - 8, cy), pt(cx + 8, cy), 'at-cross'), line(pt(cx, cy - 8), pt(cx, cy + 8), 'at-cross'));
    const value = g.kind === 'circle' && g.moved ? radiusText(g.radius) : g.kind === 'line' && (g.moved || g.second) ? cmText(dist(g.start.pos, g.end.pos)) : '';
    if (!value) return;
    // plăcuța cu valoarea stă pe marginea de sus a lupei, ca să nu acopere linia din mijloc
    const top = cy - LENS.r >= 16 ? cy - LENS.r : cy + LENS.r;
    const w = value.length * 8.4 + 14;
    lensG.append(s('rect', { x: cx - w / 2, y: top - 12, width: w, height: 24, rx: 4, class: 'at-plate' }), text(pt(cx, top), value, 'at-lbl at-bubble'));
  }

  function renderDetect(dr: Drawing): void {
    const qs = challenge || opts.task ? [] : findQuads(dr, resolve(dr));
    detect.hidden = !qs.length;
    const KIND: Record<string, string> = { 'nu-e-convex': 'nu e patrulater convex', patrulater: 'patrulater oarecare' };
    const title = (q: (typeof qs)[number]) => `${q.names.join('')}: ${KIND[q.kind] ?? q.kind}`;
    detectHead.textContent = qs.length ? title(qs[0]) : '';
    detectBody.replaceChildren(...qs.slice(0, 3).map((q) => h('div', { class: 'at-q' }, h('p', { class: 'at-q-title' }, title(q)), h('ul', {}, ...q.why.map((w) => h('li', {}, w))))));
  }

  const commit = (next: Drawing) => {
    if (next !== hist.current) {
      hist.push(next);
      saveDrawing(hist.current);
    }
    render();
  };

  // ——— gesturile ———

  const capture = (e: PointerEvent) => {
    try {
      svg.setPointerCapture(e.pointerId);
    } catch {
      /* gestul merge și fără captură */
    }
  };

  function cancelGesture(): void {
    const g = gesture;
    gesture = null;
    if (g?.kind === 'move') hist.replace(g.before);
  }

  function startPinch(): void {
    cancelGesture();
    pending = null;
    const [a, b] = [...fingers.values()];
    pinch = { d: dist(a, b) || 1, world: toWorld(pt((a.x + b.x) / 2, (a.y + b.y) / 2)), k: view.k };
    render();
  }

  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const screen = toScreen(e);
    fingers.set(e.pointerId, screen);
    capture(e);
    e.preventDefault();
    closePanels();
    if (fingers.size === 2) return startPinch();
    if (fingers.size > 2 || gesture) return;
    verdict.hidden = true;
    detect.open = false;
    const p = toWorld(screen);
    const dr = hist.current;
    const r = resolve(dr);
    const base = { pointer: e.pointerId, type: e.pointerType, down: screen, screen, moved: false };
    const rad = radii(e.pointerType);
    if (tool === 'line') {
      if (pending) gesture = { ...base, kind: 'line', start: pending, end: catchSpot(dr, r, p, rad, snapGrid, pending.pos), second: true };
      else {
        const start = catchSpot(dr, r, p, rad, snapGrid);
        gesture = { ...base, kind: 'line', start, end: start, second: false };
      }
    } else if (tool === 'circle') gesture = { ...base, kind: 'circle', center: catchSpot(dr, r, p, rad, snapGrid), radius: 0 };
    else if (tool === 'angle') gesture = { ...base, kind: 'angle', pick: pickAngle(dr, r, p, 18 * u(), 90 * u()) };
    else if (tool === 'move') {
      const near = nearestPoint(dr, r, p, (isTouch(e.pointerType) ? 24 : 16) * u());
      if (near && isMovable(near)) gesture = { ...base, kind: 'move', id: near.id, before: dr, at: r.points.get(near.id)! };
      else gesture = { ...base, kind: 'pan', from: pt(view.x, view.y) };
    } else if (tool === 'erase') gesture = { ...base, kind: 'erase', ids: new Set(eraserHits(dr, r, p, 14 * u(), 20 * u())), last: p };
    else gesture = { ...base, kind: 'build' };
    render();
  });

  svg.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    const screen = toScreen(e);
    fingers.set(e.pointerId, screen);
    if (pinch && fingers.size >= 2) {
      const [a, b] = [...fingers.values()];
      const mid = pt((a.x + b.x) / 2, (a.y + b.y) / 2);
      view.k = Math.min(ZOOM.max, Math.max(ZOOM.min, (pinch.k * dist(a, b)) / pinch.d));
      view.x = pinch.world.x - mid.x / view.k;
      view.y = pinch.world.y - mid.y / view.k;
      return render();
    }
    const g = gesture;
    if (!g || e.pointerId !== g.pointer) return;
    g.screen = screen;
    g.moved = g.moved || dist(screen, g.down) >= TAP_PX;
    const p = toWorld(screen);
    const dr = hist.current;
    const rad = radii(g.type);
    if (g.kind === 'line' && (g.moved || g.second)) g.end = catchSpot(dr, resolve(dr), p, rad, snapGrid, g.start.pos);
    else if (g.kind === 'circle' && g.moved) g.radius = radiusFor(dr, resolve(dr), g.center.pos, p, rad.point, snapGrid);
    else if (g.kind === 'angle') g.pick = pickAngle(dr, resolve(dr), p, 18 * u(), 90 * u());
    else if (g.kind === 'move' && g.moved) {
      g.at = catchSpot(g.before, resolve(g.before), p, rad, snapGrid, null, g.id).pos;
      hist.replace(movePoint(hist.current, g.id, g.at));
    } else if (g.kind === 'pan' && g.moved) {
      view.x = g.from.x - (screen.x - g.down.x) / view.k;
      view.y = g.from.y - (screen.y - g.down.y) / view.k;
    } else if (g.kind === 'erase') {
      const r = resolve(dr);
      // pe drum, din câțiva în câțiva pixeli, ca un gest rapid să nu sară peste o linie
      const steps = Math.max(1, Math.ceil(dist(g.last, p) / (8 * u())));
      for (let i = 1; i <= steps; i++) {
        const q = add(g.last, scale(sub(p, g.last), i / steps));
        for (const id of eraserHits(dr, r, q, 10 * u(), 12 * u())) {
          if (!g.ids.has(id)) haptic('tap');
          g.ids.add(id);
        }
      }
      g.last = p;
    }
    render();
  });

  const finish = (e: PointerEvent, cancelled: boolean) => {
    if (!fingers.delete(e.pointerId)) return;
    if (pinch) {
      if (!fingers.size) pinch = null;
      return;
    }
    const g = gesture;
    if (!g || e.pointerId !== g.pointer) return;
    if (cancelled) {
      cancelGesture();
      return render();
    }
    gesture = null;
    if (g.kind === 'line') return finishLine(g);
    if (g.kind === 'circle') {
      if (!g.moved || g.radius < HALF_CM / 2) {
        render();
        return say('Trage din centru, ca să dai raza.');
      }
      const c = placeSpot(hist.current, g.center);
      commit(addCircle(c.dr, c.id, g.radius));
      return say(`Cerc cu raza de ${cmText(g.radius)}.`);
    }
    if (g.kind === 'angle') {
      if (!g.pick) {
        render();
        return say('Aici nu se întâlnesc două laturi.');
      }
      const next = addAngle(hist.current, g.pick.a, g.pick.v, g.pick.b);
      const dup = hist.current.objs.some((o) => o.kind === 'angle' && o.v === g.pick!.v && [o.a, o.b].sort().join() === [g.pick!.a, g.pick!.b].sort().join());
      if (dup) {
        render();
        return say('Unghiul acesta e deja măsurat.');
      }
      haptic('select');
      commit(next);
      const made = next.objs.at(-1)!;
      const val = made.kind === 'angle' ? angleValue(resolve(next), made) : null;
      return say(val === null ? TOOLS[2].hint : `Unghiul are ${degText(val)}.`);
    }
    if (g.kind === 'move') {
      hist.commitFrom(g.before);
      saveDrawing(hist.current);
      return render();
    }
    if (g.kind === 'erase') {
      const gone = eraseSet(hist.current, g.ids);
      if (!gone.size) {
        render();
        return say(TOOLS[5].hint);
      }
      commit(erase(hist.current, g.ids));
      return say(`Am șters ${count(gone.size, 'obiect', 'obiecte')}.`);
    }
    if (g.kind === 'build') {
      if (g.moved) buildDrag(toWorld(g.down), toWorld(g.screen), g.type);
      else buildTap(toWorld(g.screen), g.type);
    }
    render();
  };
  svg.addEventListener('pointerup', (e) => finish(e, false));
  svg.addEventListener('pointercancel', (e) => finish(e, true));

  function finishLine(g: Extract<Gesture, { kind: 'line' }>): void {
    const short = dist(g.start.pos, g.end.pos) < TAP_PX * u();
    if (!g.moved && !g.second) {
      pending = g.start;
      render();
      return say('Acum atinge celălalt capăt.');
    }
    pending = null;
    if (short) {
      render();
      return say(TOOLS[0].hint);
    }
    commit(withSegment(hist.current, g.start, g.end));
    say(`Segment de ${cmText(dist(g.start.pos, g.end.pos))}.`);
  }

  function drawBuild(mode: 'parallel' | 'perp', base: Drawing, ref: Id, through: Id): void {
    buildRef = null;
    buildAt = null;
    haptic('select');
    commit(addLine(base, mode, ref, through));
    say(mode === 'perp' ? 'Am dus perpendiculara.' : 'Am dus paralela.');
  }

  /** Tragi din punct până pe segment (sau invers): o singură mișcare. */
  function buildDrag(from: Pt, to: Pt, type: string): void {
    if (build !== 'perp' && build !== 'parallel') return;
    const dr = hist.current;
    const r = resolve(dr);
    for (const [a, b] of [[from, to], [to, from]]) {
      const point = nearestPoint(dr, r, a, radii(type).point);
      const seg = nearestSegment(dr, r, b, (isTouch(type) ? 34 : 16) * u());
      if (point && seg && (build === 'perp' || !isOnSegment(r, seg, point.id))) return drawBuild(build, dr, seg.id, point.id);
    }
    say('Trage de la un punct până pe segment.');
  }

  function buildTap(p: Pt, type: string): void {
    const spec = BUILDS.find((b) => b.id === build);
    if (!spec) return openBuild();
    const dr = hist.current;
    const r = resolve(dr);
    const reach = (isTouch(type) ? 34 : 16) * u();
    if (spec.id === 'mid') {
      const seg = nearestSegment(dr, r, p, reach);
      if (!seg) return say('Aici nu e niciun segment.');
      const next = addMidpoint(dr, seg.id);
      if (next === dr) return say('Mijlocul e deja pus.');
      haptic('select');
      commit(next);
      return say('Am pus mijlocul.');
    }
    const mode = spec.id;
    const draw = (base: Drawing, ref: Id, through: Id) => drawBuild(mode, base, ref, through);
    if (buildRef) {
      const spot = catchSpot(dr, r, p, radii(type), snapGrid);
      const placed = isExisting(spot) ? { dr, id: spot.id } : addPoint(dr, spot.def);
      return draw(placed.dr, buildRef, placed.id);
    }
    if (buildAt) {
      const seg = nearestSegment(dr, r, p, reach);
      if (!seg) return say('Aici nu e niciun segment.');
      return draw(dr, seg.id, buildAt);
    }
    // și invers: întâi punctul. Când e un singur segment la care se poate referi, ajunge atât.
    const point = nearestPoint(dr, r, p, radii(type).point);
    if (point) {
      const segs = dr.objs.filter((o): o is SegmentObj => o.kind === 'segment' && (mode === 'perp' || !isOnSegment(r, o, point.id)));
      if (segs.length === 1) return draw(dr, segs[0].id, point.id);
      buildAt = point.id;
      haptic('select');
      say('Acum atinge segmentul.');
      return render();
    }
    const seg = nearestSegment(dr, r, p, reach);
    if (!seg) return say('Atinge un segment sau un punct.');
    buildRef = seg.id;
    haptic('select');
    say(spec.second!);
  }

  // ——— barele și panourile ———

  const button = (cls: string, label: string, icon: SVGSVGElement, visible = false) =>
    h('button', { type: 'button', class: cls, ...(visible ? {} : { 'aria-label': label }) }, icon, visible ? h('span', {}, label) : null);

  const backBtn = button('at-top-btn', opts.close ? 'Închide și răspunde' : 'Înapoi', ICONS.back(), !!opts.close);
  backBtn.addEventListener('click', () => {
    if (opts.close) opts.close();
    else if (window.history.length > 1) window.history.back();
    else location.hash = '#/';
  });
  const undoBtn = button('at-top-btn', 'Anulează', ICONS.undo());
  const redoBtn = button('at-top-btn', 'Refă', ICONS.redo());
  const menuBtn = button('at-top-btn', 'Meniu', ICONS.menu());
  menuBtn.setAttribute('aria-expanded', 'false');
  const step = (fn: () => boolean) => () => {
    pending = null;
    buildRef = null;
    buildAt = null;
    if (fn()) saveDrawing(hist.current);
    render();
  };
  undoBtn.addEventListener('click', step(() => hist.undo()));
  redoBtn.addEventListener('click', step(() => hist.redo()));

  const menu = h('div', { class: 'at-panel at-menu', hidden: true });
  const buildMenu = h('div', { class: 'at-panel at-builds', role: 'group', 'aria-label': 'ce construiești', hidden: true });
  const guide = h('aside', { class: 'at-panel at-guide', hidden: true });
  function closePanels(): void {
    menu.hidden = true;
    buildMenu.hidden = true;
    guide.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  }
  menuBtn.addEventListener('click', () => {
    const open = menu.hidden;
    closePanels();
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  const item = (label: string, run: () => void) => {
    const b = h('button', { type: 'button', class: 'at-item' }, label);
    b.addEventListener('click', run);
    menu.appendChild(b);
    return b;
  };
  const gridItem = item('Prinde de pătrățele', () => {
    snapGrid = !snapGrid;
    gridItem.setAttribute('aria-pressed', String(snapGrid));
  });
  gridItem.setAttribute('aria-pressed', 'true');
  item('Încadrează desenul', () => {
    closePanels();
    fitView(true);
  });
  const exportItem = item('Salvează ca imagine', async () => {
    exportItem.disabled = true;
    try {
      await exportPng(hist.current);
    } finally {
      exportItem.disabled = false;
      closePanels();
    }
  });
  item('Golește foaia', () => {
    closePanels();
    if (!hist.current.objs.length) return;
    if (!confirm('Ștergi tot desenul? Poți reveni cu „Anulează”.')) return;
    pending = null;
    buildRef = null;
    Object.assign(view, { x: 0, y: 0, k: 1 });
    commit(emptyDrawing());
  });

  const taskText = h('p', { class: 'at-task' });
  const pick = h('select', { class: 'at-pick', 'aria-label': 'alege provocarea' }, ...CHALLENGES.map((c) => h('option', { value: c.id }, c.title)));
  const checkBtn = h('button', { type: 'button', class: 'btn btn-main at-check' }, 'Verifică desenul');
  const quitBtn = h('button', { type: 'button', class: 'at-quit', 'aria-label': 'Închide provocarea' }, '×');
  const challengeBox = h('section', { class: 'at-challenge', hidden: true }, h('div', { class: 'at-challenge-row' }, pick, quitBtn), taskText, checkBtn);
  const setChallenge = (c: Challenge | null) => {
    challenge = c;
    challengeBox.hidden = !c;
    taskText.textContent = c?.task ?? '';
    verdict.hidden = true;
    render();
  };
  pick.addEventListener('change', () => setChallenge(CHALLENGES.find((c) => c.id === pick.value) ?? CHALLENGES[0]));
  quitBtn.addEventListener('click', () => setChallenge(null));
  checkBtn.addEventListener('click', () => {
    if (!challenge) return;
    const v = challenge.check(hist.current, resolve(hist.current));
    verdict.className = `q-feedback at-verdict ${v.ok ? 'ok' : 'bad'}`;
    verdict.textContent = v.msg;
    verdict.hidden = false;
    fitView(true, verdict.offsetHeight + 8);
    haptic(v.ok ? 'success' : 'error');
  });
  if (!opts.task) {
    item('Provocări', () => {
      closePanels();
      setChallenge(CHALLENGES.find((c) => c.id === pick.value) ?? CHALLENGES[0]);
    });
    item('Ghid', () => {
      closePanels();
      guide.hidden = false;
    });
    guide.innerHTML = `<p class="hand-title">Uneltele</p>
      <ul>
        <li><b>Linie</b>: trage de la un capăt la altul.</li>
        <li><b>Cerc</b>: pune degetul în centru și trage raza.</li>
        <li><b>Unghi</b>: atinge între două laturi sau pe vârf.</li>
        <li><b>Construiește</b>: mijloc, paralelă, perpendiculară.</li>
        <li><b>Mută</b>: trage de un punct.</li>
        <li><b>Radieră</b>: trage peste ce vrei să ștergi.</li>
      </ul>
      <p class="hand-title">Un trapez, pas cu pas</p>
      <ol>
        <li>Cu <b>Linie</b>, trage baza mare <i>AB</i>.</li>
        <li>Trage <i>AC</i> în sus, apoi <i>CD</i> paralelă cu <i>AB</i>, pe un rând de pătrățele, și <i>DB</i>.</li>
        <li>Cu <b>Unghi</b>, atinge în colțul <i>A</i>, apoi în colțul <i>C</i>. Adună cele două măsuri.</li>
        <li>Cu <b>Mută</b>, trage de <i>C</i> pe același rând: unghiurile se schimbă, suma rămâne 180°.</li>
      </ol>
      <p>Două degete măresc și mută foaia. Un pătrățel are 0,5 cm.</p>`;
    const closeGuide = h('button', { type: 'button', class: 'btn' }, 'Am înțeles');
    closeGuide.addEventListener('click', closePanels);
    guide.appendChild(closeGuide);
  }

  for (const b of BUILDS) {
    const el = h('button', { type: 'button', class: 'at-build' }, BUILD_ICONS[b.id](), h('span', {}, b.label), h('small', {}, b.first));
    el.addEventListener('click', () => {
      build = b.id;
      buildRef = null;
      buildAt = null;
      closePanels();
      say(b.first);
      render();
    });
    buildMenu.appendChild(el);
  }
  function openBuild(): void {
    closePanels();
    buildMenu.hidden = false;
  }

  const toolBtns = new Map<Tool, HTMLButtonElement>();
  const setTool = (t: Tool) => {
    tool = t;
    pending = null;
    buildRef = null;
    buildAt = null;
    build = null;
    gesture = null;
    closePanels();
    toolBtns.forEach((b, id) => b.setAttribute('aria-pressed', String(id === t)));
    say(TOOLS.find((x) => x.id === t)!.hint);
    if (t === 'build') openBuild();
    render();
  };
  const bar = h('div', { class: 'at-bar', role: 'toolbar', 'aria-label': 'unelte de desen' });
  for (const t of TOOLS.filter((x) => READY.includes(x.id))) {
    const b = button('tool', t.label, ICONS[t.id](), true);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => setTool(t.id));
    toolBtns.set(t.id, b);
    bar.appendChild(b);
  }

  // ——— tastatură ———

  const root = h('div', { class: opts.task ? 'atelier atelier-task' : 'atelier' });
  document.addEventListener('keydown', function onKey(e) {
    if (!svg.isConnected) return document.removeEventListener('keydown', onKey);
    if (e.key === 'Escape') return closePanels();
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) undoBtn.click();
    else if (k === 'y' || (k === 'z' && e.shiftKey)) redoBtn.click();
    else return;
    e.preventDefault();
  });
  svg.addEventListener('keydown', (e) => {
    const ids = hist.current.objs.filter((o) => isMovable(o)).map((o) => o.id);
    if (!ids.length) return;
    const announce = (id: Id) => {
      const o = hist.current.objs.find((x) => x.id === id);
      if (o?.kind === 'point') kbLive.textContent = `Punctul ${o.name}.`;
    };
    if (e.key === 'n' || e.key === 'N') {
      kbSel = ids[((kbSel ? ids.indexOf(kbSel) : -1) + 1) % ids.length];
      render();
      announce(kbSel);
      return e.preventDefault();
    }
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    if (!kbSel || !ids.includes(kbSel)) kbSel = ids[0];
    const p = resolve(hist.current).points.get(kbSel);
    if (!p) return;
    commit(movePoint(hist.current, kbSel, pt(p.x + d[0] * SQUARE, p.y + d[1] * SQUARE)));
    announce(kbSel);
  });

  // ——— pagina ———

  const sheet = h('div', { class: 'at-stage' }, svg, hint, detect, verdict, menu, buildMenu, guide);
  root.append(
    h('div', { class: 'at-top' }, backBtn, h('h1', { class: 'sr-only' }, 'Atelier'), h('span', { class: 'at-space' }), undoBtn, redoBtn, menuBtn),
    ...(opts.task ? [h('div', { class: 'at-task-pin' }, h('p', {}, opts.task))] : [challengeBox]),
    sheet,
    bar,
    status,
    kbLive,
  );

  /** Aduce desenul întreg pe ecran. Fără `always`, un desen care încape rămâne unde e. */
  /** `below`: cât ocupă jos un mesaj peste foaie. */
  function fitView(always = false, below = 0): void {
    const r = resolve(hist.current);
    const xs: number[] = [];
    const ys: number[] = [];
    for (const p of r.points.values()) (xs.push(p.x), ys.push(p.y));
    for (const o of hist.current.objs) {
      if (o.kind !== 'circle') continue;
      const c = r.points.get(o.c);
      if (c) (xs.push(c.x - o.r, c.x + o.r), ys.push(c.y - o.r, c.y + o.r));
    }
    if (xs.length) {
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const high = size.h - below;
      const fits = x0 >= 0 && y0 >= 0 && x1 <= size.w && y1 <= size.h;
      if (always || !fits) {
        const pad = 36;
        view.k = Math.min(1, (size.w - 2 * pad) / Math.max(x1 - x0, 1), (high - 2 * pad) / Math.max(y1 - y0, 1));
        view.x = (x0 + x1) / 2 - size.w / 2 / view.k;
        view.y = (y0 + y1) / 2 - high / 2 / view.k;
      }
    } else Object.assign(view, { x: 0, y: 0, k: 1 });
    render();
  }

  let ready = false;
  const measure = () => {
    if (!svg.isConnected || !sheet.clientWidth) return;
    size.w = sheet.clientWidth;
    size.h = sheet.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${size.w} ${size.h}`);
    if (ready) render();
    else {
      ready = true;
      fitView();
    }
  };
  const ro = new ResizeObserver(() => {
    if (!svg.isConnected) return ro.disconnect();
    requestAnimationFrame(measure);
  });
  ro.observe(sheet);
  // rezervă pentru browserele care amână ResizeObserver cât pagina nu se vede
  setTimeout(measure, 0);
  setTool('line');
  return root;
}

export function openAtelierDialog(task: string): void {
  const dlg = document.createElement('dialog');
  dlg.className = 'at-dialog';
  dlg.setAttribute('aria-label', 'atelierul, pentru desenul problemei');
  dlg.append(atelierPage({ task, close: () => dlg.close() }));
  dlg.addEventListener('close', () => dlg.remove());
  document.body.appendChild(dlg);
  dlg.showModal();
}
