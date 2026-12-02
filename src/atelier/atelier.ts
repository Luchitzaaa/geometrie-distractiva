// Atelierul: o foaie cu pătrățele pe care elevul desenează cu degetul și își măsoară figura.
// Patru unelte (Segment, Mută, Unghi, Șterge), un singur fel de a desena (tragi), bara lângă foaie.
import { STUDENT_KEYS } from '../core/local-data';
import { h, rich, clear } from '../core/dom';
import { s, line, text, arcPath, bisectorPoint, toSvgPoint } from '../core/svg';
import { type Pt, pt, dist, mid, add, sub, scale } from '../core/geometry';
import { num, SQUARE, UNIT_PER_CM, cuNumar } from '../core/format';
import {
  type Drawing, type Id, type Resolved, type SegmentObj, emptyDrawing, resolve, addSegment, addAngle, remove, movePoint, isMovable,
  nearestPoint, nearestSegment, nearestLine, nearestAngle, angleValue, nextName, History,
} from './model';
import { type Spot, MIN_DRAG_PX, snapRadius, hitRadius, angleHitRadius, spotAt, placeSpot, tooClose, isExisting, clampToSheet } from './gesture';
import { exportPng } from './export';
import { findQuads } from './detect';
import { CHALLENGES, type Challenge } from './challenges';

type Tool = 'segment' | 'move' | 'angle' | 'delete';

const TOOLS: { id: Tool; label: string; hint: string }[] = [
  { id: 'segment', label: 'Segment', hint: 'Trage de la un capăt la celălalt. Lungimea apare cât tragi.' },
  { id: 'move', label: 'Mută', hint: 'Trage de un punct ca să-l muți. Măsurile se schimbă odată cu el.' },
  { id: 'angle', label: 'Unghi', hint: 'Atinge două segmente care se întâlnesc într-un punct: apare unghiul.' },
  { id: 'delete', label: 'Șterge', hint: 'Atinge un punct, un unghi sau un segment ca să-l ștergi.' },
];

const STORE = STUDENT_KEYS.drawing;

/** Un gest în curs: de unde a pornit degetul, unde e acum și, la Segment, unde ar ajunge capătul. */
type Gesture =
  | { kind: 'segment'; pointer: number; type: string; down: Pt; start: Spot; end: Spot; moved: boolean }
  | { kind: 'move'; pointer: number; type: string; down: Pt; id: Id; before: Drawing; at: Pt; moved: boolean }
  | { kind: 'tap'; pointer: number; type: string; down: Pt; moved: boolean };

/** Desenele salvate de versiunea veche rămân valabile: au aceeași formă. Ce nu arată a desen se ignoră. */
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

/** O săgeată mică pentru Anulează și Refă; `flip` o întoarce pentru Refă. */
function arrowIcon(flip: boolean): SVGSVGElement {
  const g = s('g', {}, s('path', { d: 'M9 5 4 10l5 5', class: 'ico' }), s('path', { d: 'M4 10h9.5a5 5 0 0 1 0 10H8', class: 'ico' }));
  if (flip) g.setAttribute('transform', 'translate(24 0) scale(-1 1)');
  return s('svg', { viewBox: '0 0 24 24', width: 24, height: 24, 'aria-hidden': 'true', class: 'at-ico' }, g);
}

/**
 * Atelierul. Cu `task`, apare ca fereastră peste o lecție: enunțul problemei stă sus,
 * fără modurile și ghidul paginii de atelier.
 */
export function atelierPage(opts: { task?: string } = {}): HTMLElement {
  const hist = new History(loadDrawing());
  let tool: Tool = 'segment';
  let snapGrid = true;
  let mode: 'liber' | 'provocari' = 'liber';
  let picked: Id | null = null; // primul segment ales la Unghi
  let gesture: Gesture | null = null;
  let kbSel: Id | null = null;
  // foaia are mărimea ecranului (1 unitate = 1 px); un desen mai mare decât ecranul se micșorează,
  // iar scrisul și mânerele se mărește la loc cu `u`, ca să rămână citibile
  let u = 1;
  let viewW = 360;
  let viewH = 400;

  const svg = s('svg', { class: 'atelier-board', role: 'application', 'aria-label': 'foaia atelierului. Tasta N alege următorul punct, săgețile îl mută cu câte un pătrățel.', tabindex: '0' });
  const gridG = s('g', { class: 'at-gridg' });
  const L = { lines: s('g'), segs: s('g'), marks: s('g'), labels: s('g'), pts: s('g'), ghost: s('g') };
  svg.append(gridG, ...Object.values(L));

  const stage = h('div', { class: 'at-stage' }, svg);
  const hint = h('p', { class: 'at-hint hand', 'aria-live': 'polite' });
  const status = h('p', { class: 'at-status muted' });
  const detectBox = h('div', { class: 'at-detect', 'aria-live': 'polite' });
  const kbLive = h('p', { class: 'sr-only', 'aria-live': 'polite' });
  const say = (msg: string): void => {
    hint.textContent = msg;
  };

  const px = (n: number) => `${n * u}px`;
  /** Un scris care se vede de `size` pixeli pe ecran, cu margine de hârtie în jur. */
  const label = (p: Pt, t: string, cls: string, size = 14): SVGTextElement => {
    // scrisul rămâne întreg în foaie, chiar lângă margine
    const halfW = (t.length * size * 0.31 + 3) * u;
    const halfH = (size * 0.6 + 2) * u;
    const el = text(pt(Math.min(Math.max(p.x, halfW), viewW - halfW), Math.min(Math.max(p.y, halfH), viewH - halfH)), t, `at-lbl ${cls}`);
    el.style.fontSize = px(size);
    el.style.strokeWidth = px(4);
    return el;
  };
  const dot = (p: Pt, cls: string, rPx = 6): SVGCircleElement => s('circle', { cx: p.x, cy: p.y, r: rPx * u, class: cls });

  /** Eticheta cu lungimea unui segment: la mijlocul lui, de partea de sus, destul de departe ca să nu-l atingă. */
  const lengthLabel = (a: Pt, b: Pt): SVGTextElement => {
    const t = `${num(dist(a, b) / UNIT_PER_CM)} cm`;
    const m = mid(a, b);
    const len = Math.hypot(b.y - a.y, b.x - a.x) || 1;
    let n = pt(-(b.y - a.y) / len, (b.x - a.x) / len);
    if (n.y > 0.05 || (Math.abs(n.y) <= 0.05 && n.x < 0)) n = pt(-n.x, -n.y);
    // jumătate din lățimea și din înălțimea scrisului, proiectate pe perpendiculară
    const d = ((t.length * 4.4) * Math.abs(n.x) + 8 * Math.abs(n.y) + 5) * u;
    return label(pt(m.x + n.x * d, m.y + n.y * d), t, 'at-len');
  };

  /** Unde stă litera unui punct: în afara figurii, în partea opusă segmentelor care pleacă din el. */
  const nameAt = (dr: Drawing, r: Resolved, id: Id, p: Pt): Pt => {
    let sx = 0;
    let sy = 0;
    let c = 0;
    for (const o of dr.objs) {
      if (o.kind !== 'segment' || (o.a !== id && o.b !== id)) continue;
      const q = r.points.get(o.a === id ? o.b : o.a);
      if (!q) continue;
      const l = dist(p, q) || 1;
      sx += (q.x - p.x) / l;
      sy += (q.y - p.y) / l;
      c++;
    }
    const l = Math.hypot(sx, sy);
    if (!c || l < 0.25) return pt(p.x + 13 * u, p.y - 13 * u);
    return pt(p.x - (sx / l) * 19 * u, p.y - (sy / l) * 19 * u);
  };

  const snapped = (p: Pt): Pt => (snapGrid ? pt(Math.round(p.x / SQUARE) * SQUARE, Math.round(p.y / SQUARE) * SQUARE) : p);
  const gridStep = () => (snapGrid ? SQUARE : null);
  const inSheet = (p: Pt): Pt => clampToSheet(p, viewW, viewH, 4 * u);

  // ——— desenarea ———
  function drawGrid(): void {
    clear(gridG);
    let d = '';
    for (let x = 0; x <= viewW; x += SQUARE) d += `M${x} 0V${viewH}`;
    for (let y = 0; y <= viewH; y += SQUARE) d += `M0 ${y}H${viewW}`;
    gridG.appendChild(s('path', { d, class: 'at-grid' }));
  }

  function render(): void {
    const dr = hist.current;
    const r = resolve(dr);
    for (const g of Object.values(L)) clear(g);

    for (const o of dr.objs) {
      if (o.kind === 'line') {
        // construcții din desenele făcute cu versiunea veche: se văd, se pot șterge, dar nu se mai fac
        const l = r.lines.get(o.id);
        if (!l) continue;
        const far = scale(l.d, (viewW + viewH) * 2);
        L.lines.appendChild(line(sub(l.p, far), add(l.p, far), 'at-line'));
      } else if (o.kind === 'segment') {
        const a = r.points.get(o.a);
        const b = r.points.get(o.b);
        if (!a || !b) continue;
        L.segs.appendChild(line(a, b, picked === o.id ? 'at-seg sel' : 'at-seg'));
        L.labels.appendChild(lengthLabel(a, b));
      } else if (o.kind === 'angle') {
        const a = r.points.get(o.a);
        const v = r.points.get(o.v);
        const b = r.points.get(o.b);
        const val = angleValue(r, o);
        if (!a || !v || !b || val === null) continue;
        L.marks.appendChild(s('path', { d: arcPath(v, a, b, 26 * u), class: 'at-arc' }));
        L.labels.appendChild(label(bisectorPoint(v, a, b, 48 * u), `${num(val, 1)}°`, 'at-ang'));
      }
    }
    for (const o of dr.objs) {
      if (o.kind !== 'point') continue;
      const p = r.points.get(o.id);
      if (!p) continue;
      L.pts.appendChild(dot(p, `at-pt${kbSel === o.id ? ' kb' : ''}`, o.def.type === 'mid' ? 4 : 6));
      L.labels.appendChild(label(nameAt(dr, r, o.id, p), o.name, 'at-name', 17));
    }
    if (gesture) drawGesture(dr, gesture);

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

  /** Cât ții degetul pe foaie: capetele, segmentul care te urmărește și un „+” exact pe pătrățelul prins. */
  function drawGesture(dr: Drawing, g: Gesture): void {
    const cross = (p: Pt) => {
      const a = 15 * u;
      const arms: [Pt, Pt][] = [[pt(p.x - a, p.y), pt(p.x + a, p.y)], [pt(p.x, p.y - a), pt(p.x, p.y + a)]];
      for (const [from, to] of arms) L.ghost.append(line(from, to, 'at-cross-outline'));
      for (const [from, to] of arms) L.ghost.append(line(from, to, 'at-cross'));
    };
    if (g.kind === 'move') {
      if (g.moved) {
        cross(g.at);
        L.ghost.appendChild(dot(g.at, 'at-pt sel'));
      }
      return;
    }
    if (g.kind !== 'segment') return;
    const a = g.start;
    const b = g.end;
    const nameA = isExisting(a) ? (dr.objs.find((o) => o.id === a.id && o.kind === 'point') as { name: string } | undefined)?.name ?? '' : nextName(dr);
    if (isExisting(a)) L.ghost.appendChild(dot(a.pos, 'at-ring', snapRadius(g.type)));
    L.ghost.appendChild(dot(a.pos, 'at-pt sel'));
    const moving = g.moved && dist(a.pos, b.pos) >= 1;
    const dir = moving ? pt((b.pos.x - a.pos.x) / dist(a.pos, b.pos), (b.pos.y - a.pos.y) / dist(a.pos, b.pos)) : pt(-0.7, 0.7);
    L.ghost.appendChild(label(pt(a.pos.x - dir.x * 19 * u, a.pos.y - dir.y * 19 * u), nameA, 'at-name', 17));
    if (!moving) return;
    L.ghost.appendChild(line(a.pos, b.pos, 'at-seg sel'));
    if (isExisting(b)) L.ghost.appendChild(dot(b.pos, 'at-ring', snapRadius(g.type)));
    else cross(b.pos);
    L.ghost.appendChild(dot(b.pos, 'at-pt sel'));
    const after = isExisting(a) ? dr : placeSpot(dr, a).dr;
    const nameB = isExisting(b) ? (dr.objs.find((o) => o.id === b.id && o.kind === 'point') as { name: string } | undefined)?.name ?? '' : nextName(after);
    L.ghost.appendChild(label(pt(b.pos.x + dir.x * 19 * u, b.pos.y + dir.y * 19 * u), nameB, 'at-name', 17));
    // balonul cu lungimea stă deasupra degetului, ca să nu-l acopere
    const lift = g.type === 'mouse' ? 30 : 52;
    L.ghost.appendChild(label(pt(b.pos.x, Math.max(16 * u, b.pos.y - lift * u)), `${num(dist(a.pos, b.pos) / UNIT_PER_CM)} cm`, 'at-len at-bubble', 16));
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

  /** Înălțimea foii: ce rămâne din ecran sub ce e deasupra ei, mai puțin bara de unelte. */
  const fitHeight = () => {
    const dlg = svg.closest('dialog');
    const top = stage.getBoundingClientRect().top + (dlg ? dlg.scrollTop : window.scrollY);
    const avail = window.innerHeight - top - bar.offsetHeight - 14;
    stage.style.height = `${Math.round(Math.min(700, Math.max(260, avail)))}px`;
  };

  /** Foaia are mărimea ecranului. Un desen mai larg decât ecranul (făcut pe o fereastră mare) se micșorează. */
  const fit = () => {
    fitHeight();
    const W = Math.max(240, Math.round(stage.clientWidth || 360));
    const H = Math.max(240, Math.round(stage.clientHeight || 400));
    let maxX = 0;
    let maxY = 0;
    for (const p of resolve(hist.current).points.values()) {
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
    const k = Math.min(1, W / (maxX + 32), H / (maxY + 32));
    u = 1 / k;
    viewW = W * u;
    viewH = H * u;
    svg.setAttribute('viewBox', `0 0 ${viewW} ${viewH}`);
    svg.style.setProperty('--u', String(u));
    drawGrid();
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
  const movedEnough = (g: Gesture, e: PointerEvent) => Math.hypot(e.clientX - g.down.x, e.clientY - g.down.y) >= MIN_DRAG_PX;
  const here = (e: PointerEvent): Pt => inSheet(toSvgPoint(svg, e.clientX, e.clientY));

  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (gesture) return;
    verdict.hidden = true;
    const p = here(e);
    const dr = hist.current;
    const r = resolve(dr);
    const base = { pointer: e.pointerId, type: e.pointerType, down: pt(e.clientX, e.clientY), moved: false };
    if (tool === 'segment') {
      const start = spotAt(dr, r, p, snapRadius(e.pointerType) * u, gridStep());
      gesture = { ...base, kind: 'segment', start, end: start };
    } else if (tool === 'move') {
      const near = nearestPoint(dr, r, p, hitRadius(e.pointerType) * u);
      if (!near || !isMovable(near)) return say('Atinge chiar un punct, apoi trage.');
      gesture = { ...base, kind: 'move', id: near.id, before: dr, at: r.points.get(near.id)! };
    } else {
      gesture = { ...base, kind: 'tap' };
    }
    capture(e);
    e.preventDefault();
    render();
  });

  svg.addEventListener('pointermove', (e) => {
    const g = gesture;
    if (!g || e.pointerId !== g.pointer) return;
    const p = here(e);
    g.moved = g.moved || movedEnough(g, e);
    if (g.kind === 'segment') g.end = spotAt(hist.current, resolve(hist.current), p, snapRadius(g.type) * u, gridStep());
    else if (g.kind === 'move' && g.moved) {
      g.at = snapped(p);
      hist.replace(movePoint(hist.current, g.id, g.at));
    }
    render();
  });

  const finish = (e: PointerEvent, cancelled: boolean) => {
    const g = gesture;
    if (!g || e.pointerId !== g.pointer) return;
    gesture = null;
    if (g.kind === 'move') {
      if (cancelled) hist.replace(g.before);
      else {
        hist.commitFrom(g.before);
        saveDrawing(hist.current);
      }
      return render();
    }
    if (cancelled) return render();
    if (g.kind === 'segment') {
      // o atingere scurtă sau capete la același loc nu fac nimic
      if (!g.moved || tooClose(g.start, g.end, MIN_DRAG_PX * u)) {
        render();
        return say(g.moved ? TOOLS[0].hint : 'Nu atinge, trage: de la un capăt la celălalt.');
      }
      // cele două puncte și segmentul intră în istoric ca un singur pas
      const first = placeSpot(hist.current, g.start);
      const second = placeSpot(first.dr, g.end);
      commit(addSegment(second.dr, first.id, second.id));
      return say(TOOLS[0].hint);
    }
    render();
    if (!g.moved) tapAt(here(e), g.type);
  };
  svg.addEventListener('pointerup', (e) => finish(e, false));
  svg.addEventListener('pointercancel', (e) => finish(e, true));

  /** Atingerea la Unghi (alegi două segmente) și la Șterge (ce atingi dispare). */
  function tapAt(p: Pt, type: string): void {
    const dr = hist.current;
    const r = resolve(dr);
    const hit = hitRadius(type) * u;
    if (tool === 'delete') {
      const target = nearestPoint(dr, r, p, hit) ?? nearestAngle(dr, r, p, hit * 0.8) ?? nearestSegment(dr, r, p, hit) ?? nearestLine(dr, r, p, hit);
      if (!target) return say('Nu e nimic aici.');
      picked = null;
      commit(remove(dr, target.id));
      return say(TOOLS[3].hint);
    }
    if (tool !== 'angle') return;
    // la Unghi segmentele se aleg dintr-o rază mai mare; dacă sunt două aproape, câștigă cel mai apropiat
    const seg = nearestSegment(dr, r, p, angleHitRadius(type) * u);
    if (!seg) {
      picked = null;
      render();
      return say(TOOLS[2].hint);
    }
    if (picked === seg.id) {
      picked = null;
      render();
      return say(TOOLS[2].hint);
    }
    if (!picked) {
      picked = seg.id;
      render();
      return say('Acum atinge al doilea segment, din același punct.');
    }
    const first = dr.objs.find((o): o is SegmentObj => o.id === picked && o.kind === 'segment');
    if (!first) {
      picked = seg.id;
      render();
      return;
    }
    const shared = [first.a, first.b].find((id) => id === seg.a || id === seg.b);
    if (!shared) return say('Cele două segmente trebuie să aibă un capăt comun. Alege alt segment.');
    const a = first.a === shared ? first.b : first.a;
    const b = seg.a === shared ? seg.b : seg.a;
    picked = null;
    if (dr.objs.some((o) => o.kind === 'angle' && o.v === shared && ((o.a === a && o.b === b) || (o.a === b && o.b === a)))) {
      render();
      return say('Unghiul acesta e deja măsurat.');
    }
    commit(addAngle(dr, a, shared, b));
    say(TOOLS[2].hint);
  }

  // ——— bara de unelte, lipită sub foaie ———
  const toolBtns = new Map<Tool, HTMLButtonElement>();
  const setTool = (t: Tool) => {
    tool = t;
    picked = null;
    gesture = null;
    toolBtns.forEach((b, id) => b.setAttribute('aria-pressed', String(id === t)));
    say(TOOLS.find((x) => x.id === t)!.hint);
    render();
  };
  const undoBtn = h('button', { type: 'button', class: 'tool icon', 'aria-label': 'Anulează' }, arrowIcon(false));
  const redoBtn = h('button', { type: 'button', class: 'tool icon', 'aria-label': 'Refă' }, arrowIcon(true));
  undoBtn.addEventListener('click', () => {
    picked = null;
    if (hist.undo()) saveDrawing(hist.current);
    render();
  });
  redoBtn.addEventListener('click', () => {
    picked = null;
    if (hist.redo()) saveDrawing(hist.current);
    render();
  });
  const toolsRow = h('div', { class: 'at-bar-row' });
  for (const t of TOOLS) {
    const b = h('button', { type: 'button', class: 'tool', 'aria-pressed': 'false' }, t.label);
    b.addEventListener('click', () => setTool(t.id));
    toolBtns.set(t.id, b);
    toolsRow.appendChild(b);
  }
  toolsRow.append(undoBtn, redoBtn);

  // ——— modurile: liber / provocări ———
  let current: Challenge = CHALLENGES[0];
  const taskText = h('p', { class: 'at-task' });
  taskText.textContent = current.task;
  // verdictul stă pe foaie, sus, ca să-l vezi fără să derulezi; dispare când începi să desenezi
  const verdict = h('div', { class: 'q-feedback at-verdict', role: 'status', 'aria-live': 'polite', hidden: true });
  stage.appendChild(verdict);
  const pick = h('select', { class: 'at-pick', 'aria-label': 'alege provocarea' }, ...CHALLENGES.map((ch) => h('option', { value: ch.id }, ch.title)));
  pick.addEventListener('change', () => {
    current = CHALLENGES.find((c) => c.id === pick.value) ?? CHALLENGES[0];
    taskText.textContent = current.task;
    verdict.hidden = true;
    fit();
  });
  const checkBtn = h('button', { type: 'button', class: 'btn btn-main at-check' }, 'Verifică desenul');
  checkBtn.addEventListener('click', () => {
    const v = current.check(hist.current, resolve(hist.current));
    verdict.className = `q-feedback at-verdict ${v.ok ? 'ok' : 'bad'}`;
    verdict.textContent = v.msg;
    verdict.hidden = false;
  });
  const challengeBox = h('section', { class: 'at-challenge', hidden: true }, h('div', { class: 'at-challenge-row' }, pick, checkBtn), taskText);
  const modeBar = h('div', { class: 'kind-switch', role: 'group', 'aria-label': 'modul atelierului' });
  for (const [m, name] of [['liber', 'Desen liber'], ['provocari', 'Provocări']] as const) {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(m === mode) }, name);
    b.addEventListener('click', () => {
      mode = m;
      modeBar.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      challengeBox.hidden = m !== 'provocari';
      if (m !== 'provocari') verdict.hidden = true;
      fit();
    });
    modeBar.appendChild(b);
  }

  const bar = h('div', { class: 'at-bar', role: 'toolbar', 'aria-label': 'unelte de desen' }, toolsRow);

  // ——— sub foaie: opțiuni rar folosite ———
  const gridChip = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'true' }, 'Prinde de pătrățele');
  gridChip.addEventListener('click', () => {
    snapGrid = !snapGrid;
    gridChip.setAttribute('aria-pressed', String(snapGrid));
  });
  const exportBtn = h('button', { type: 'button', class: 'btn' }, 'Salvează ca imagine');
  exportBtn.addEventListener('click', async () => {
    exportBtn.disabled = true;
    try {
      await exportPng(hist.current, Math.round(viewW), Math.round(viewH), true);
    } finally {
      exportBtn.disabled = false;
    }
  });
  const clearBtn = h('button', { type: 'button', class: 'btn btn-quiet' }, 'Golește foaia');
  clearBtn.addEventListener('click', () => {
    if (!hist.current.objs.length) return;
    if (!confirm('Ștergi tot desenul? Poți reveni cu „Anulează”.')) return;
    picked = null;
    commit(emptyDrawing());
  });
  const actions = h('div', { class: 'at-actions at-row' }, gridChip, exportBtn, clearBtn);

  document.addEventListener('keydown', function onKey(e) {
    if (!svg.isConnected) return document.removeEventListener('keydown', onKey);
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) undoBtn.click();
    else if (k === 'y' || (k === 'z' && e.shiftKey)) redoBtn.click();
    else return;
    e.preventDefault();
  });

  // ——— tastatura: N alege următorul punct, săgețile îl mută cu un pătrățel ———
  const movablePoints = () => hist.current.objs.filter((o) => isMovable(o)).map((o) => o.id);
  const announce = (id: Id) => {
    const dr = hist.current;
    const r = resolve(dr);
    const p = r.points.get(id);
    const o = dr.objs.find((x) => x.id === id);
    if (!p || !o || o.kind !== 'point') return;
    const parts: string[] = [];
    for (const sg of dr.objs) {
      if (sg.kind !== 'segment' || (sg.a !== id && sg.b !== id)) continue;
      const otherId = sg.a === id ? sg.b : sg.a;
      const other = dr.objs.find((x) => x.id === otherId);
      const q = r.points.get(otherId);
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
    commit(movePoint(hist.current, kbSel, inSheet(pt(p.x + d[0] * SQUARE, p.y + d[1] * SQUARE))));
    announce(kbSel);
  });

  const root = h(
    'div',
    { class: 'atelier' },
    opts.task
      ? h('div', { class: 'at-task-pin' }, h('p', { class: 'hand-title' }, 'Problema'), h('p', {}, opts.task))
      : h('header', { class: 'chapter-head at-head' }, h('h1', {}, 'Atelier'), h('p', {}, 'Un pătrățel are 0,5 cm, ca în caiet.')),
    opts.task ? null : modeBar,
    opts.task ? null : challengeBox,
    hint,
    stage,
    bar,
    status,
    detectBox,
    kbLive,
    actions,
    rich(
      'aside',
      `<p class="hand-title">Un trapez, pas cu pas</p>
      <ol>
        <li>Cu <b>Segment</b>, trage baza mare <i>AB</i>: începi într-un capăt și tragi până în celălalt.</li>
        <li>Trage latura <i>AD</i> în sus, apoi baza mică <i>DC</i> pe un rând de pătrățele, paralelă cu <i>AB</i>, și în final <i>CB</i>. Capetele se prind singure de puncte și de pătrățele.</li>
        <li>Cu <b>Unghi</b>, atinge <i>AB</i> și <i>AD</i>: apare ∢<i>A</i>. Apoi <i>AD</i> și <i>DC</i>: apare ∢<i>D</i>. Adună-le.</li>
        <li>Cu <b>Mută</b>, trage de <i>D</i> spre dreapta sau spre stânga, pe același rând: unghiurile se schimbă, dar suma rămâne 180°.</li>
      </ol>`,
      'at-guide',
    ),
  );

  // Foaia își ia mărimea abia după ce e pusă în pagină. ResizeObserver prinde și momentul ăsta,
  // și rotirea telefonului. (requestAnimationFrame nu rulează când tab-ul e în fundal.)
  let lastSize = '';
  const ro = new ResizeObserver(() => {
    if (!svg.isConnected) return ro.disconnect();
    const size = `${Math.round(stage.clientWidth)}x${Math.round(stage.clientHeight)}`;
    if (!stage.clientWidth || size === lastSize) return;
    lastSize = size;
    // pe cadrul următor: fit() schimbă înălțimea foii, iar asta, în mijlocul observatorului, ar da o eroare de buclă
    requestAnimationFrame(() => svg.isConnected && fit());
  });
  ro.observe(stage);
  const onResize = () => {
    if (!svg.isConnected) return window.removeEventListener('resize', onResize);
    fit();
  };
  window.addEventListener('resize', onResize);
  // literele web schimbă înălțimea a ce e deasupra foii
  void document.fonts?.ready.then(() => svg.isConnected && fit());
  // rezervă pentru browserele care amână ResizeObserver cât pagina nu se vede
  setTimeout(() => {
    if (!lastSize && svg.isConnected) {
      lastSize = 'fit';
      fit();
    }
  }, 0);
  setTool('segment');
  return root;
}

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
