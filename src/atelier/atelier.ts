// Atelierul: o foaie liberă pe care elevul construiește singur figura și o măsoară.
import { STUDENT_KEYS } from '../core/local-data';
import { h, rich, clear } from '../core/dom';
import { board } from '../core/board';
import { s, line, text, arcPath, bisectorPoint, toSvgPoint, unitsPerPx, draggable, setS } from '../core/svg';
import { type Pt, pt, add, sub, scale, dot, dist, mid, snap } from '../core/geometry';
import { num, SQUARE, UNIT_PER_CM, cuNumar } from '../core/format';
import {
  type Drawing, type Id, type Resolved, emptyDrawing, resolve, addPoint, addSegment, addLine, addMidpoint, addAngle,
  remove, movePoint, isMovable, nearestPoint, nearestSegment, nearestLine, nearestAngle, angleValue, nextName, History,
} from './model';
import { type Spot, MIN_DRAG_PX, snapRadius, spotAt, placeSpot, tooClose, lineDirection, isExisting } from './gesture';
import { exportPng } from './export';
import { findQuads } from './detect';
import { CHALLENGES, type Challenge } from './challenges';

type Tool = 'move' | 'point' | 'segment' | 'parallel' | 'perp' | 'mid' | 'angle' | 'delete';

const TOOLS: { id: Tool; label: string; hint: string }[] = [
  { id: 'move', label: 'Mută', hint: 'Trage de un punct ca să-l muți. Tot ce depinde de el se mută odată cu el.' },
  { id: 'point', label: 'Punct', hint: 'Atinge foaia ca să pui un punct. Dacă îl pui lângă o dreaptă, se lipește de ea.' },
  { id: 'segment', label: 'Segment', hint: 'Atinge două puncte ca să le unești. Poți atinge și locuri goale: punctele apar singure.' },
  { id: 'parallel', label: 'Paralelă', hint: 'Atinge un segment, apoi punctul prin care vrei să treacă paralela.' },
  { id: 'perp', label: 'Perpendiculară', hint: 'Atinge un segment, apoi punctul prin care vrei să treacă perpendiculara.' },
  { id: 'mid', label: 'Mijloc', hint: 'Atinge un segment ca să-i pui mijlocul.' },
  { id: 'angle', label: 'Unghi', hint: 'Atinge trei puncte: unul de pe o latură, vârful, apoi unul de pe cealaltă latură.' },
  { id: 'delete', label: 'Șterge', hint: 'Atinge ce vrei să ștergi. Se șterge și tot ce era construit pe el.' },
];

/** Ce spun uneltele când desenezi prin tragere (altfel se citește textul din TOOLS). */
const DRAG_HINTS: Partial<Record<Tool, string>> = {
  segment: 'Pune degetul unde începe segmentul și trage până unde se termină. Lungimea apare cât tragi.',
  parallel: 'Pune degetul pe un segment și trage până la punctul prin care trece paralela. Poți și să atingi segmentul, apoi punctul.',
  perp: 'Pune degetul pe un segment și trage până la punctul prin care trece perpendiculara. Poți și să atingi segmentul, apoi punctul.',
};

/** Un gest de tragere în curs: de unde a pornit, unde e acum și unde ar ajunge capătul dacă ridici degetul. */
interface Gesture {
  kind: 'segment' | 'line';
  mode: 'parallel' | 'perp';
  /** La Paralelă și Perpendiculară: segmentul de pe care a început gestul. */
  ref: Id | null;
  pointer: number;
  downPx: Pt;
  startSpot: Spot | null;
  curSpot: Spot;
  snapPx: number;
  moved: boolean;
}

/** Eticheta cu lungimea unui segment, la mijlocul lui, de partea de sus. */
function lengthLabel(a: Pt, b: Pt): SVGTextElement {
  const m = mid(a, b);
  const n = pt(-(b.y - a.y), b.x - a.x);
  const k = 13 / (Math.hypot(n.x, n.y) || 1);
  const p = n.y > 0 ? pt(m.x - n.x * k, m.y - n.y * k) : pt(m.x + n.x * k, m.y + n.y * k);
  return text(p, `${num(dist(a, b) / UNIT_PER_CM)} cm`, 'lbl val small');
}

const nameOf = (dr: Drawing, id: Id): string => {
  const o = dr.objs.find((x) => x.id === id);
  return o && o.kind === 'point' ? o.name : '';
};

const STORE = STUDENT_KEYS.drawing;
const WORLD = 2400; // foaia e mai mare decât ecranul; vedem doar colțul din stânga sus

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

/**
 * Atelierul. Cu `task`, apare ca fereastră peste o lecție: enunțul problemei stă sus,
 * fără modurile și ghidul paginii de atelier.
 */
export function atelierPage(opts: { task?: string } = {}): HTMLElement {
  const hist = new History(loadDrawing());
  let tool: Tool = 'segment';
  let pending: Id[] = []; // punctele sau segmentul atinse deja pentru unealta curentă
  let showLengths = true;
  let snapGrid = true;
  let preview: Pt | null = null;
  // segmentele se desenează implicit prin tragere; „Două atingeri” păstrează felul vechi
  let inputMode: 'drag' | 'taps' = 'drag';
  let gesture: Gesture | null = null;
  const hintFor = (t: Tool): string => (inputMode === 'drag' ? DRAG_HINTS[t] : undefined) ?? TOOLS.find((x) => x.id === t)!.hint;

  const bd = board(WORLD, WORLD, { label: 'foaia atelierului', cls: 'atelier-board' });
  const svg = bd.svg;
  const L = { lines: bd.layer('aux'), segs: bd.layer('main'), marks: bd.layer('marks'), labels: bd.layer('labels'), pts: bd.layer('handles') };
  const previewLine = line(pt(0, 0), pt(0, 0), 'aux dashed');
  previewLine.style.visibility = 'hidden';
  bd.layer('fill').appendChild(previewLine);
  const toolsLayer = s('g', { class: 'instruments' });
  svg.appendChild(toolsLayer);

  const stage = h('div', { class: 'at-stage' }, svg);
  const hint = h('p', { class: 'at-hint hand', 'aria-live': 'polite' });
  const status = h('p', { class: 'at-status muted' });
  // ce patrulatere vede detectorul pe desen (în modul liber)
  const detectBox = h('div', { class: 'at-detect', 'aria-live': 'polite' });
  // anunțuri pentru cititorul de ecran, la mutarea punctelor din tastatură
  const kbLive = h('p', { class: 'sr-only', 'aria-live': 'polite' });
  let mode: 'liber' | 'provocari' = 'liber';
  let kbSel: Id | null = null;

  // ——— dimensiunea foii vizibile ———
  let W = 360;
  let H = 420;
  const fit = () => {
    W = Math.max(280, Math.round(stage.clientWidth || 360));
    H = Math.round(Math.min(600, Math.max(360, window.innerHeight * 0.58)));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = `${H}px`;
  };

  const tol = () => 22 * unitsPerPx(svg); // 22px în jurul degetului = țintă de 44px
  const snapped = (p: Pt): Pt => (snapGrid ? pt(snap(p.x, SQUARE), snap(p.y, SQUARE)) : p);

  /** Punctul atins: unul existent, unul lipit de o dreaptă sau unul nou. */
  function pointAt(dr: Drawing, r: Resolved, p: Pt): { dr: Drawing; id: Id } {
    const near = nearestPoint(dr, r, p, tol());
    if (near) return { dr, id: near.id };
    const ln = nearestLine(dr, r, p, tol() * 0.7);
    if (ln) {
      const l = r.lines.get(ln.id)!;
      const t = dot(sub(p, l.p), l.d);
      // pe dreaptă, punctul se prinde din sfert în sfert de centimetru față de punctul ei de trecere
      return addPoint(dr, { type: 'on', line: ln.id, t: snapGrid ? snap(t, SQUARE / 2) : t });
    }
    const q = snapped(p);
    return addPoint(dr, { type: 'free', x: q.x, y: q.y });
  }

  // ——— desenarea ———
  function render(): void {
    const dr = hist.current;
    const r = resolve(dr);
    for (const g of Object.values(L)) clear(g);

    for (const o of dr.objs) {
      if (o.kind === 'line') {
        const l = r.lines.get(o.id);
        if (!l) continue;
        const far = scale(l.d, WORLD * 2);
        L.lines.appendChild(line(sub(l.p, far), add(l.p, far), `at-line ${o.mode}`));
      } else if (o.kind === 'segment') {
        const a = r.points.get(o.a);
        const b = r.points.get(o.b);
        if (!a || !b) continue;
        const sel = pending.includes(o.id);
        L.segs.appendChild(line(a, b, sel ? 'at-seg sel' : 'at-seg'));
        if (showLengths) L.labels.appendChild(lengthLabel(a, b));
      } else if (o.kind === 'angle') {
        const a = r.points.get(o.a);
        const v = r.points.get(o.v);
        const b = r.points.get(o.b);
        const val = angleValue(r, o);
        if (!a || !v || !b || val === null) continue;
        L.marks.appendChild(s('path', { d: arcPath(v, a, b, 24), class: 'arc em' }));
        L.labels.appendChild(text(bisectorPoint(v, a, b, 44), `${num(val, 1)}°`, 'lbl val em'));
      }
    }
    for (const o of dr.objs) {
      if (o.kind !== 'point') continue;
      const p = r.points.get(o.id);
      if (!p) continue;
      const sel = pending.includes(o.id);
      const cls = `at-pt ${o.def.type}${sel ? ' sel' : ''}${kbSel === o.id ? ' kb' : ''}`;
      L.pts.appendChild(s('circle', { cx: p.x, cy: p.y, r: o.def.type === 'mid' ? 3.5 : 5, class: cls }));
      L.labels.appendChild(text(pt(p.x + 11, p.y - 11), o.name, 'lbl vlbl'));
    }
    // linia ajutătoare a segmentului început
    const first = pending.length && (tool === 'segment' || tool === 'angle') ? r.points.get(pending[pending.length - 1]) : null;
    if (first && preview) {
      setS(previewLine, { x1: first.x, y1: first.y, x2: preview.x, y2: preview.y });
      previewLine.style.visibility = 'visible';
    } else previewLine.style.visibility = 'hidden';
    if (gesture) drawGesture(dr, r, gesture);

    undoBtn.disabled = !hist.canUndo;
    redoBtn.disabled = !hist.canRedo;
    const counts = { p: 0, s: 0 };
    for (const o of dr.objs) {
      if (o.kind === 'point') counts.p++;
      if (o.kind === 'segment') counts.s++;
    }
    status.textContent = dr.objs.length ? `${cuNumar(counts.p, 'puncte')}, ${cuNumar(counts.s, 'segmente')}` : 'Foaia e goală.';
    renderDetect(dr, r);
  }

  /** Ce se vede cât ții degetul pe foaie: capetele, linia care te urmărește și, la segment, lungimea. */
  function drawGesture(dr: Drawing, r: Resolved, g: Gesture): void {
    const mark = (p: Pt, name: string) => {
      L.pts.appendChild(s('circle', { cx: p.x, cy: p.y, r: 5, class: 'at-pt free sel' }));
      L.labels.appendChild(text(pt(p.x + 11, p.y - 11), name, 'lbl vlbl'));
    };
    if (g.kind === 'segment') {
      const a = g.startSpot!;
      const b = g.curSpot;
      mark(a.pos, isExisting(a) ? nameOf(dr, a.id) : nextName(dr));
      if (!g.moved || dist(a.pos, b.pos) < 1) return;
      L.segs.appendChild(line(a.pos, b.pos, 'at-seg sel'));
      mark(b.pos, isExisting(b) ? nameOf(dr, b.id) : nextName(isExisting(a) ? dr : placeSpot(dr, a).dr));
      L.labels.appendChild(lengthLabel(a.pos, b.pos));
      return;
    }
    const seg = dr.objs.find((o) => o.id === g.ref);
    const d = lineDirection(dr, r, g.ref!, g.mode);
    if (!seg || seg.kind !== 'segment' || !d) return;
    const sa = r.points.get(seg.a);
    const sb = r.points.get(seg.b);
    if (sa && sb) L.segs.appendChild(line(sa, sb, 'at-seg sel'));
    if (!g.moved) return;
    const far = scale(d, WORLD * 2);
    L.lines.appendChild(line(sub(g.curSpot.pos, far), add(g.curSpot.pos, far), `at-line ${g.mode}`));
    mark(g.curSpot.pos, isExisting(g.curSpot) ? nameOf(dr, g.curSpot.id) : nextName(dr));
  }

  /** În modul liber: ce patrulatere ai desenat și de ce sunt ce sunt. */
  function renderDetect(dr: Drawing, r: Resolved): void {
    if (mode !== 'liber') {
      detectBox.hidden = true;
      return;
    }
    const qs = findQuads(dr, r);
    detectBox.hidden = !qs.length;
    const KIND: Record<string, string> = { 'nu-e-convex': 'nu e patrulater convex', patrulater: 'patrulater oarecare' };
    detectBox.replaceChildren(
      ...qs.slice(0, 3).map((q) =>
        h('div', { class: 'at-q' }, h('p', { class: 'at-q-title' }, `${q.names.join('')}: `, h('b', {}, KIND[q.kind] ?? q.kind)), h('ul', {}, ...q.why.map((w) => h('li', {}, w)))),
      ),
    );
  }

  const commit = (next: Drawing) => {
    if (next !== hist.current) {
      hist.push(next);
      saveDrawing(hist.current);
    }
    render();
  };

  // ——— atingeri pe foaie ———
  let drag: { id: Id; before: Drawing; pointer: number } | null = null;
  let downAt: Pt | null = null;

  const capture = (e: PointerEvent) => {
    try {
      svg.setPointerCapture(e.pointerId);
    } catch {
      /* gestul merge și fără captură */
    }
  };
  const gridStep = () => (snapGrid ? SQUARE : null);

  /** Gest de tragere: începe unde pui degetul. La Segment, capetele se prind de puncte sau de pătrățele. */
  function beginGesture(e: PointerEvent, p: Pt): void {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const dr = hist.current;
    const r = resolve(dr);
    const snapPx = snapRadius(e.pointerType);
    const spot = spotAt(dr, r, p, snapPx * unitsPerPx(svg), gridStep());
    const base = { pointer: e.pointerId, downPx: pt(e.clientX, e.clientY), curSpot: spot, snapPx, moved: false };
    if (tool === 'segment') {
      gesture = { ...base, kind: 'segment', mode: 'parallel', ref: null, startSpot: spot };
    } else {
      // la Paralelă și Perpendiculară gestul începe pe un segment; fără segment sub deget rămâne atingerea
      const sg = nearestSegment(dr, r, p, tol());
      if (!sg) return;
      gesture = { ...base, kind: 'line', mode: tool === 'perp' ? 'perp' : 'parallel', ref: sg.id, startSpot: null };
    }
    capture(e);
    e.preventDefault();
    render();
  }

  /** Gata gestul. Întoarce adevărat dacă el a fost tot ce s-a întâmplat (altfel urmează atingerea obișnuită). */
  function endGesture(e: PointerEvent, cancelled = false): boolean {
    const g = gesture;
    if (!g || e.pointerId !== g.pointer) return false;
    gesture = null;
    const dr = hist.current;
    if (!cancelled && g.moved && g.kind === 'segment') {
      const a = g.startSpot!;
      const b = g.curSpot;
      if (tooClose(a, b, MIN_DRAG_PX * unitsPerPx(svg))) {
        render();
        return true;
      }
      // cele două puncte și segmentul intră în istoric ca un singur pas
      const first = placeSpot(dr, a);
      const second = placeSpot(first.dr, b);
      commit(addSegment(second.dr, first.id, second.id));
      say(hintFor(tool));
      return true;
    }
    if (!cancelled && g.moved && g.kind === 'line') {
      const placed = placeSpot(dr, g.curSpot);
      commit(addLine(placed.dr, g.mode, g.ref!, placed.id));
      say(hintFor(tool));
      return true;
    }
    render();
    // o atingere scurtă la Paralelă și Perpendiculară merge ca înainte; la Segment se ignoră
    return cancelled || g.kind === 'segment';
  }

  svg.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('.instruments')) return;
    const p = toSvgPoint(svg, e.clientX, e.clientY);
    downAt = p;
    if (tool === 'move') {
      const r = resolve(hist.current);
      const near = nearestPoint(hist.current, r, p, tol());
      if (near && isMovable(near)) {
        drag = { id: near.id, before: hist.current, pointer: e.pointerId };
        capture(e);
        e.preventDefault();
      }
    } else if (inputMode === 'drag' && (tool === 'segment' || tool === 'parallel' || tool === 'perp')) {
      beginGesture(e, p);
    }
  });

  svg.addEventListener('pointermove', (e) => {
    const p = toSvgPoint(svg, e.clientX, e.clientY);
    if (gesture && e.pointerId === gesture.pointer) {
      const g = gesture;
      g.moved = g.moved || Math.hypot(e.clientX - g.downPx.x, e.clientY - g.downPx.y) >= MIN_DRAG_PX;
      g.curSpot = spotAt(hist.current, resolve(hist.current), p, g.snapPx * unitsPerPx(svg), gridStep());
      render();
      return;
    }
    if (drag && e.pointerId === drag.pointer) {
      hist.replace(movePoint(hist.current, drag.id, snapped(p)));
      render();
      return;
    }
    if (pending.length && (tool === 'segment' || tool === 'angle')) {
      preview = p;
      render();
    }
  });

  const endDrag = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointer) return false;
    hist.commitFrom(drag.before);
    saveDrawing(hist.current);
    drag = null;
    render();
    return true;
  };
  svg.addEventListener('pointercancel', (e) => {
    endDrag(e);
    endGesture(e, true);
  });

  svg.addEventListener('pointerup', (e) => {
    if (endDrag(e)) return;
    if (endGesture(e)) return;
    if ((e.target as Element).closest('.instruments')) return;
    const p = toSvgPoint(svg, e.clientX, e.clientY);
    // dacă degetul a alunecat mult, a fost derulare, nu atingere
    if (downAt && dist(downAt, p) > tol()) return;
    tap(p);
  });

  function tap(p: Pt): void {
    let dr = hist.current;
    const r = resolve(dr);
    switch (tool) {
      case 'point': {
        if (nearestPoint(dr, r, p, tol())) return say('Aici e deja un punct.');
        commit(pointAt(dr, r, p).dr);
        return;
      }
      case 'segment': {
        const got = pointAt(dr, r, p);
        dr = got.dr;
        if (!pending.length) {
          pending = [got.id];
          hist.push(dr);
          saveDrawing(dr);
          render();
          return say('Acum atinge al doilea capăt.');
        }
        const a = pending[0];
        pending = [];
        preview = null;
        if (a === got.id) return render();
        commit(addSegment(dr, a, got.id));
        return say(hintFor(tool));
      }
      case 'parallel':
      case 'perp': {
        if (!pending.length) {
          const sg = nearestSegment(dr, r, p, tol());
          if (!sg) return say('Atinge întâi un segment.');
          pending = [sg.id];
          render();
          return say(tool === 'parallel' ? 'Acum atinge punctul prin care trece paralela.' : 'Acum atinge punctul prin care trece perpendiculara.');
        }
        const got = pointAt(dr, r, p);
        const ref = pending[0];
        pending = [];
        commit(addLine(got.dr, tool === 'parallel' ? 'parallel' : 'perp', ref, got.id));
        return say(hintFor(tool));
      }
      case 'mid': {
        const sg = nearestSegment(dr, r, p, tol());
        if (!sg) return say('Atinge un segment.');
        commit(addMidpoint(dr, sg.id));
        return;
      }
      case 'angle': {
        const near = nearestPoint(dr, r, p, tol());
        if (!near) return say('La unghi atinge puncte deja desenate.');
        if (pending.includes(near.id)) return;
        pending.push(near.id);
        if (pending.length < 3) {
          render();
          return say(pending.length === 1 ? 'Acum atinge vârful unghiului.' : 'Și un punct de pe cealaltă latură.');
        }
        const [a, v, b] = pending;
        pending = [];
        preview = null;
        commit(addAngle(dr, a, v, b));
        return say(hintFor(tool));
      }
      case 'delete': {
        const t = tol();
        const target = nearestPoint(dr, r, p, t) ?? nearestAngle(dr, r, p, t * 0.6) ?? nearestSegment(dr, r, p, t) ?? nearestLine(dr, r, p, t);
        if (!target) return say('Nu e nimic aici.');
        commit(remove(dr, target.id));
        return;
      }
      default:
        return;
    }
  }

  function say(msg: string): void {
    hint.textContent = msg;
  }

  // ——— bara de unelte ———
  const toolbar = h('div', { class: 'at-tools', role: 'toolbar', 'aria-label': 'unelte de desen' });
  const toolBtns = new Map<Tool, HTMLButtonElement>();
  const setTool = (t: Tool) => {
    tool = t;
    gesture = null;
    pending = [];
    preview = null;
    toolBtns.forEach((b, id) => b.setAttribute('aria-pressed', String(id === t)));
    say(hintFor(t));
    render();
  };
  for (const t of TOOLS) {
    const b = h('button', { type: 'button', class: 'tool', 'aria-pressed': 'false' }, t.label);
    b.addEventListener('click', () => setTool(t.id));
    toolBtns.set(t.id, b);
    toolbar.appendChild(b);
  }

  // ——— cum desenezi: prin tragere (implicit) sau cu două atingeri ———
  const inputBar = h('div', { class: 'kind-switch', role: 'group', 'aria-label': 'cum desenezi segmentele' });
  for (const [m, label] of [['drag', 'Tragere'], ['taps', 'Două atingeri']] as const) {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(m === inputMode) }, label);
    b.addEventListener('click', () => {
      inputMode = m;
      gesture = null;
      pending = [];
      preview = null;
      inputBar.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      say(hintFor(tool));
      render();
    });
    inputBar.appendChild(b);
  }

  // ——— acțiuni ———
  const undoBtn = h('button', { type: 'button', class: 'btn' }, 'Anulează');
  const redoBtn = h('button', { type: 'button', class: 'btn' }, 'Refă');
  undoBtn.addEventListener('click', () => {
    pending = [];
    if (hist.undo()) saveDrawing(hist.current);
    render();
  });
  redoBtn.addEventListener('click', () => {
    pending = [];
    if (hist.redo()) saveDrawing(hist.current);
    render();
  });

  const toggle = (label: string, on: boolean, fn: (v: boolean) => void) => {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(on) }, label);
    b.addEventListener('click', () => {
      const v = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(v));
      fn(v);
    });
    return b;
  };

  const protractor = makeProtractor(svg, () => resolve(hist.current), tol);
  const ruler = makeRuler(svg);
  toolsLayer.append(protractor.g, ruler.g);

  const exportBtn = h('button', { type: 'button', class: 'btn' }, 'Salvează ca imagine');
  exportBtn.addEventListener('click', async () => {
    exportBtn.disabled = true;
    try {
      await exportPng(hist.current, W, H, showLengths);
    } finally {
      exportBtn.disabled = false;
    }
  });
  const clearBtn = h('button', { type: 'button', class: 'btn btn-quiet' }, 'Golește foaia');
  clearBtn.addEventListener('click', () => {
    if (!hist.current.objs.length) return;
    if (!confirm('Ștergi tot desenul? Poți reveni cu „Anulează”.')) return;
    pending = [];
    commit(emptyDrawing());
  });

  const actions = h(
    'div',
    { class: 'at-actions' },
    h('div', { class: 'at-row' }, undoBtn, redoBtn, exportBtn, clearBtn),
    h(
      'div',
      { class: 'at-row' },
      toggle('Raportor', false, (v) => protractor.show(v, W, H)),
      toggle('Riglă', false, (v) => ruler.show(v, W, H)),
      toggle('Lungimi', true, (v) => {
        showLengths = v;
        render();
      }),
      toggle('Prinde de pătrățele', true, (v) => (snapGrid = v)),
    ),
  );

  document.addEventListener('keydown', function onKey(e) {
    if (!svg.isConnected) return document.removeEventListener('keydown', onKey);
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) undoBtn.click();
    else if (k === 'y' || (k === 'z' && e.shiftKey)) redoBtn.click();
    else return;
    e.preventDefault();
  });

  // ——— modurile: liber / provocări ———
  let current: Challenge = CHALLENGES[0];
  const taskText = h('p', { class: 'at-task' });
  const verdict = h('div', { class: 'q-feedback', role: 'status', 'aria-live': 'polite' });
  const pickList = h('div', { class: 'at-picks', role: 'group', 'aria-label': 'alege provocarea' });
  const pickBtns = CHALLENGES.map((ch) => {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(ch === current) }, ch.title);
    b.addEventListener('click', () => {
      current = ch;
      pickBtns.forEach((x, i) => x.setAttribute('aria-pressed', String(CHALLENGES[i] === ch)));
      taskText.textContent = ch.task;
      verdict.replaceChildren();
      verdict.className = 'q-feedback';
    });
    pickList.appendChild(b);
    return b;
  });
  const checkBtn = h('button', { type: 'button', class: 'btn btn-main' }, 'Verifică desenul');
  checkBtn.addEventListener('click', () => {
    const v = current.check(hist.current, resolve(hist.current));
    verdict.className = `q-feedback ${v.ok ? 'ok' : 'bad'}`;
    verdict.textContent = v.msg;
  });
  taskText.textContent = current.task;
  const challengeBox = h('section', { class: 'at-challenge', hidden: true }, pickList, taskText, checkBtn, verdict);
  const modeBar = h('div', { class: 'kind-switch', role: 'group', 'aria-label': 'modul atelierului' });
  for (const [m, label] of [['liber', 'Desen liber'], ['provocari', 'Provocări']] as const) {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(m === mode) }, label);
    b.addEventListener('click', () => {
      mode = m;
      modeBar.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      challengeBox.hidden = m !== 'provocari';
      render();
    });
    modeBar.appendChild(b);
  }

  // ——— tastatura: N alege următorul punct, săgețile îl mută cu un pătrățel ———
  svg.setAttribute('tabindex', '0');
  svg.setAttribute('aria-label', 'foaia atelierului. Tasta N alege următorul punct, săgețile îl mută cu câte un pătrățel.');
  const movablePoints = () => hist.current.objs.filter((o) => isMovable(o)).map((o) => o.id);
  const announce = (id: Id) => {
    const dr = hist.current;
    const r = resolve(dr);
    const p = r.points.get(id);
    const o = dr.objs.find((x) => x.id === id);
    if (!p || !o || o.kind !== 'point') return;
    const parts: string[] = [];
    for (const s2 of dr.objs) {
      if (s2.kind !== 'segment' || (s2.a !== id && s2.b !== id)) continue;
      const other = dr.objs.find((x) => x.id === (s2.a === id ? s2.b : s2.a));
      const q = r.points.get(s2.a === id ? s2.b : s2.a);
      if (other?.kind === 'point' && q) parts.push(`${o.name}${other.name} = ${num(dist(p, q) / UNIT_PER_CM)} cm`);
    }
    kbLive.textContent = `Punctul ${o.name}${parts.length ? ': ' + parts.join(', ') : ''}.`;
  };
  svg.addEventListener('keydown', (e) => {
    const ids = movablePoints();
    if (!ids.length) return;
    if (e.key === 'n' || e.key === 'N') {
      const i = kbSel ? ids.indexOf(kbSel) : -1;
      kbSel = ids[(i + 1) % ids.length];
      render();
      announce(kbSel);
      e.preventDefault();
      return;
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

  const root = h(
    'div',
    { class: 'atelier' },
    opts.task
      ? h('div', { class: 'at-task-pin' }, h('p', { class: 'hand-title' }, 'Problema'), h('p', {}, opts.task))
      : h(
          'header',
          { class: 'chapter-head' },
          h('h1', {}, 'Atelier'),
          h('p', {}, 'Construiește singur o figură și verifică pe ea ce ai învățat. Un pătrățel are 0,5 cm, ca în caiet.'),
        ),
    opts.task ? null : modeBar,
    opts.task ? null : challengeBox,
    h('div', { class: 'at-row at-input' }, h('span', { class: 'muted' }, 'Cum desenezi:'), inputBar),
    toolbar,
    hint,
    stage,
    status,
    detectBox,
    kbLive,
    actions,
    rich(
      'aside',
      `<p class="hand-title">Un trapez, pas cu pas</p>
      <ol>
        <li>Cu <b>Segment</b>, trage baza mare <i>AB</i>: începi într-un capăt și tragi până în celălalt.</li>
        <li>Cu <b>Punct</b>, pune <i>C</i> undeva deasupra.</li>
        <li>Cu <b>Paralelă</b>, pune degetul pe <i>AB</i> și trage până la <i>C</i>.</li>
        <li>Pune <i>D</i> pe paralelă și unește <i>A</i>, <i>D</i>, <i>C</i>, <i>B</i>.</li>
        <li>Cu <b>Unghi</b>, măsoară ∢<i>A</i> și ∢<i>D</i>. Adună-le.</li>
      </ol>`,
      'at-guide',
    ),
  );

  // Foaia își ia lățimea abia după ce e pusă în pagină. ResizeObserver prinde și momentul ăsta,
  // și rotirea telefonului. (requestAnimationFrame nu rulează când tab-ul e în fundal.)
  let lastW = -1;
  const ro = new ResizeObserver(() => {
    if (!svg.isConnected) return ro.disconnect();
    const w = Math.round(stage.clientWidth);
    if (!w || w === lastW) return;
    lastW = w;
    fit();
    render();
  });
  ro.observe(stage);
  // rezervă pentru browserele care amână ResizeObserver cât pagina nu se vede
  setTimeout(() => {
    if (lastW < 0 && svg.isConnected) {
      lastW = Math.round(stage.clientWidth);
      fit();
      render();
    }
  }, 0);
  setTool('segment');
  return root;
}

// ——— Raportorul: semicerc gradat, se mută și se rotește ———

function makeProtractor(svg: SVGSVGElement, getR: () => Resolved, tol: () => number) {
  const R = 120;
  const g = s('g', { class: 'protractor' });
  g.style.display = 'none';
  const body = s('path', { d: `M${-R},0 A${R},${R} 0 0 1 ${R},0 Z`, class: 'pr-body' });
  g.appendChild(body);
  let ticks = '';
  for (let a = 0; a <= 180; a++) {
    const len = a % 10 === 0 ? 14 : a % 5 === 0 ? 9 : 5;
    const rad = (a * Math.PI) / 180;
    const c = Math.cos(rad);
    const sn = -Math.sin(rad);
    ticks += `M${R * c},${R * sn} L${(R - len) * c},${(R - len) * sn} `;
    if (a % 10 === 0) {
      g.appendChild(text(pt((R - 24) * c, (R - 24) * sn), String(a), 'pr-num'));
      if (a % 30 === 0) g.appendChild(text(pt((R - 40) * c, (R - 40) * sn), String(180 - a), 'pr-num inner'));
    }
  }
  g.appendChild(s('path', { d: ticks, class: 'pr-ticks' }));
  g.appendChild(s('line', { x1: -R, y1: 0, x2: R, y2: 0, class: 'pr-base' }));
  g.appendChild(s('path', { d: 'M-6,0 L6,0 M0,-6 L0,6', class: 'pr-center' }));
  const knob = s('circle', { cx: R + 18, cy: 0, r: 11, class: 'pr-knob' });
  g.appendChild(knob);
  g.appendChild(rotIcon(R + 18, 0));

  let x = 180;
  let y = 220;
  let rot = 0;
  const place = () => g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot})`);
  let start: { p: Pt; x: number; y: number } | null = null;
  draggable(svg, body, {
    onStart: (p) => (start = { p, x, y }),
    onMove: (p) => {
      if (!start) return;
      x = start.x + p.x - start.p.x;
      y = start.y + p.y - start.p.y;
      place();
    },
    onEnd: () => {
      // centrul se prinde de cel mai apropiat punct al desenului
      let best: Pt | null = null;
      let bd = tol() * 1.2;
      for (const q of getR().points.values()) {
        const d = dist(q, pt(x, y));
        if (d < bd) {
          bd = d;
          best = q;
        }
      }
      if (best) {
        x = best.x;
        y = best.y;
        place();
      }
      start = null;
    },
  });
  draggable(svg, knob, {
    onMove: (p) => {
      rot = Math.round((Math.atan2(p.y - y, p.x - x) * 180) / Math.PI);
      place();
    },
  });
  return {
    g,
    show(on: boolean, W: number, H: number) {
      g.style.display = on ? '' : 'none';
      if (on) {
        x = Math.round(W / 2);
        y = Math.round(Math.min(H - 40, H / 2 + R / 2));
        rot = 0;
        place();
      }
    },
  };
}

// ——— Linia gradată: cm și mm, se mută și se rotește ———

function makeRuler(svg: SVGSVGElement) {
  const g = s('g', { class: 'ruler' });
  g.style.display = 'none';
  let lenCm = 10;
  const body = s('rect', { x: 0, y: 0, width: lenCm * UNIT_PER_CM, height: 40, class: 'ru-body' });
  const marks = s('g', {});
  const knob = s('circle', { cx: 0, cy: 20, r: 11, class: 'pr-knob' });
  const knobLbl = rotIcon(0, 20);
  g.append(body, marks, knob, knobLbl);
  const build = () => {
    clear(marks);
    const wpx = lenCm * UNIT_PER_CM;
    setS(body, { width: wpx });
    let d = '';
    for (let mm = 0; mm <= lenCm * 10; mm++) {
      const xx = (mm * UNIT_PER_CM) / 10;
      const l = mm % 10 === 0 ? 14 : mm % 5 === 0 ? 10 : 6;
      d += `M${xx},0 L${xx},${l} `;
      if (mm % 10 === 0) marks.appendChild(text(pt(xx, 24), String(mm / 10), 'ru-num'));
    }
    marks.appendChild(s('path', { d, class: 'pr-ticks' }));
    setS(knob, { cx: wpx + 18 });
    knobLbl.setAttribute('transform', `translate(${wpx + 18} 20)`);
  };
  let x = 30;
  let y = 40;
  let rot = 0;
  const place = () => g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot})`);
  let start: { p: Pt; x: number; y: number } | null = null;
  draggable(svg, body, {
    onStart: (p) => (start = { p, x, y }),
    onMove: (p) => {
      if (!start) return;
      x = start.x + p.x - start.p.x;
      y = start.y + p.y - start.p.y;
      place();
    },
    onEnd: () => (start = null),
  });
  draggable(svg, knob, {
    onMove: (p) => {
      rot = Math.round((Math.atan2(p.y - y, p.x - x) * 180) / Math.PI);
      place();
    },
  });
  return {
    g,
    show(on: boolean, W: number, H: number) {
      g.style.display = on ? '' : 'none';
      if (on) {
        lenCm = Math.max(5, Math.min(15, Math.floor((W - 70) / UNIT_PER_CM)));
        build();
        x = 20;
        y = Math.round(H - 70);
        rot = 0;
        place();
      }
    },
  };
}


/** Săgeata mică de rotire de pe buton (desenată, nu un caracter). */
function rotIcon(cx: number, cy: number): SVGGElement {
  return s('g', { transform: `translate(${cx} ${cy})`, class: 'pr-knob-lbl' }, s('path', { d: 'M-4.5,3.5 A5.5,5.5 0 1 1 3.5,4.5 M3.5,4.5 L4,0.5 M3.5,4.5 L-0.5,4.8' }));
}

/**
 * Deschide atelierul într-o fereastră peste lecție, cu enunțul problemei sus.
 * Lecția rămâne dedesubt, cu aceleași numere, ca elevul să revină și să răspundă.
 */
export function openAtelierDialog(task: string): void {
  const dlg = document.createElement('dialog');
  dlg.className = 'at-dialog';
  dlg.setAttribute('aria-label', 'atelierul, pentru desenul problemei');
  const close = h('button', { type: 'button', class: 'btn' }, 'Închide și răspunde');
  close.addEventListener('click', () => dlg.close());
  dlg.append(h('div', { class: 'at-dialog-bar' }, close), atelierPage({ task }));
  dlg.addEventListener('close', () => dlg.remove());
  document.body.appendChild(dlg);
  dlg.showModal();
}
