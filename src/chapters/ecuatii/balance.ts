// Balanța cu talere: cutii (x, toate la fel) și bile de câte o unitate. Orice operație se face pe ambele
// talere; dacă o faci doar pe unul, balanța se înclină și se vede de ce nu e voie.
import { board, type Board } from '../../core/board';
import { Scene } from '../../core/scene';
import { h } from '../../core/dom';
import { s, line, polygon, text } from '../../core/svg';
import { pt } from '../../core/geometry';
import { whenVisible } from '../../core/motion';
import { introFigure, prepareIntro, replayButton } from '../../core/choreo';
import { explainable } from '../../core/explain';
import { mm } from '../../math/mathml';
import { lin } from './generators';

export interface Pans {
  /** Cutii și bile în stânga, apoi în dreapta. */
  a: number;
  b: number;
  c: number;
  d: number;
}

/** Greutatea unui taler, dacă o cutie cântărește x. */
export const weight = (boxes: number, balls: number, x: number): number => boxes * x + balls;
/** −1 dacă e mai grea stânga, 1 dacă dreapta, 0 în echilibru. */
export const tilt = (p: Pans, x: number): -1 | 0 | 1 => {
  const l = weight(p.a, p.b, x);
  const r = weight(p.c, p.d, x);
  return l === r ? 0 : l > r ? -1 : 1;
};

/** Obiectele de pe un taler, așezate pe rânduri de jos în sus. */
function items(cx: number, y: number, boxes: number, balls: number, prefix: string): { id: string; el: SVGElement[] }[] {
  const out: { id: string; el: SVGElement[] }[] = [];
  for (let i = 0; i < boxes; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = cx - 62 + col * 32;
    const top = y - 30 - row * 32;
    out.push({
      id: `${prefix}x${i}`,
      el: [polygon([pt(x, top), pt(x + 28, top), pt(x + 28, top + 28), pt(x, top + 28)], 'box'), text(pt(x + 14, top + 19), 'x', 'lbl val')],
    });
  }
  const base = y - (boxes ? Math.ceil(boxes / 4) * 32 : 0) - 9;
  for (let i = 0; i < balls; i++) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    out.push({ id: `${prefix}u${i}`, el: [s('circle', { cx: cx - 55 + col * 22, cy: base - row * 19, r: 8, class: 'ball' })] });
  }
  return out;
}

const PIVOT = pt(200, 215);

/** Cadrul balanței. Unghiul pozitiv înseamnă că dreapta e mai grea și coboară. */
function frame(angle: number): { left: ReturnType<typeof pt>; right: ReturnType<typeof pt>; parts: SVGElement[] } {
  const dy = Math.sin((angle * Math.PI) / 180) * 100;
  const left = pt(100, PIVOT.y - 20 - dy);
  const right = pt(300, PIVOT.y - 20 + dy);
  const parts = [
    polygon([PIVOT, pt(PIVOT.x - 22, 252), pt(PIVOT.x + 22, 252)], 'trap'),
    line(pt(100, PIVOT.y - dy), pt(300, PIVOT.y + dy), 'ink-line'),
    line(pt(100, PIVOT.y - dy), left, 'ink-line'),
    line(pt(300, PIVOT.y + dy), right, 'ink-line'),
    line(pt(30, left.y), pt(170, left.y), 'ink-line'),
    line(pt(230, right.y), pt(370, right.y), 'ink-line'),
  ];
  return { left, right, parts };
}

function paint(bd: Board, p: Pans, x: number): void {
  for (const l of ['main', 'marks', 'labels'] as const) bd.layer(l).replaceChildren();
  const f = frame(tilt(p, x) * 5);
  bd.layer('main').append(...f.parts);
  for (const it of [...items(f.left.x, f.left.y, p.a, p.b, 'l'), ...items(f.right.x, f.right.y, p.c, p.d, 'r')]) {
    const g = s('g', { class: 'item' });
    g.append(...it.el);
    bd.layer('marks').appendChild(g);
    explainable(g, it.id[1] === 'x' ? 'o cutie x' : 'o bilă de o unitate', () =>
      it.id[1] === 'x'
        ? { title: 'o cutie x', short: 'Toate cutiile cântăresc la fel. Nu știm cât cântărește una: asta e necunoscuta x.' }
        : { title: 'o bilă', short: 'Cântărește o unitate. Numărul de bile e termenul liber de pe acel taler.' },
    );
  }
}

/** Balanța interactivă. `start` are soluția întreagă `x`. */
export function balanceExplore(host: HTMLElement, start: Pans, x: number): void {
  let p = { ...start };
  const bd = board(400, 262, { label: 'balanță cu două talere, cu cutii x și bile', cls: 'trap-fig' });
  const eq = h('p', { class: 'balance-eq' });
  const info = h('div', { class: 'check', 'aria-live': 'polite' });
  let msg = 'Balanța e în echilibru: cele două talere cântăresc la fel.';

  const render = () => {
    paint(bd, p, x);
    eq.innerHTML = mm(`${lin(p.a, p.b)} ${tilt(p, x) === 0 ? '=' : '≠'} ${lin(p.c, p.d)}`);
    const solved = tilt(p, x) === 0 && ((p.a === 1 && p.b === 0 && p.c === 0) || (p.c === 1 && p.d === 0 && p.a === 0));
    info.innerHTML = solved ? `Ai ajuns la ${mm(`x = ${x}`)}: aceasta e soluția.` : msg;
    for (const b of buttons) b.el.disabled = !b.can();
  };
  const act = (label: string, can: () => boolean, run: () => string) => {
    const el = h('button', { type: 'button', class: 'chip' }, label);
    el.addEventListener('click', () => {
      msg = run();
      render();
    });
    return { el, can };
  };
  const balanced = () => tilt(p, x) === 0;
  const divisor = () => {
    const k = p.a > 1 && p.b === 0 && p.c === 0 ? p.a : p.c > 1 && p.d === 0 && p.a === 0 ? p.c : 0;
    return k && (p.b + p.d) % k === 0 ? k : 0;
  };
  const buttons = [
    act('scoate o bilă de pe ambele', () => balanced() && p.b > 0 && p.d > 0, () => ((p = { ...p, b: p.b - 1, d: p.d - 1 }), 'Ai scăzut 1 din ambii membri. Echilibrul se păstrează.')),
    act('scoate o cutie de pe ambele', () => balanced() && p.a > 0 && p.c > 0, () => ((p = { ...p, a: p.a - 1, c: p.c - 1 }), 'Ai scăzut x din ambii membri. Echilibrul se păstrează.')),
    act('împarte ambele talere', () => balanced() && divisor() > 0, () => {
      const k = divisor();
      p = { a: p.a / k, b: p.b / k, c: p.c / k, d: p.d / k };
      return `Ai împărțit ambii membri la ${k}: de pe fiecare taler a rămas a ${k}-a parte.`;
    }),
    act('scoate o bilă doar din stânga', () => balanced() && p.b > 0, () => ((p = { ...p, b: p.b - 1 }), 'Balanța s-a înclinat: ai schimbat doar un membru, deci egalitatea nu mai e adevărată.')),
    act('pune bila înapoi', () => !balanced(), () => ((p = { ...p, b: p.b + 1 }), 'Din nou în echilibru.')),
    act('ia de la capăt', () => true, () => ((p = { ...start }), 'Balanța e în echilibru: cele două talere cântăresc la fel.')),
  ];
  const play = () => introFigure(bd.svg);
  host.append(
    h('figure', { class: 'figure' }, eq, h('div', { class: 'fig-wrap' }, bd.svg), h('figcaption', {}, info)),
    h('div', { class: 'kind-switch balance-ops', role: 'group', 'aria-label': 'operații pe balanță' }, ...buttons.map((b) => b.el)),
    h('p', { class: 'hint-hand fig-foot' }, h('span', {}, 'rămâi cu o singură cutie pe un taler'), replayButton(play)),
  );
  render();
  prepareIntro(bd.svg);
  whenVisible(host, play);
}

/** Scena de demonstrație: obiectele dispar pe rând, de pe ambele talere. */
export function balanceScene(p: Pans, remove: string[][], label = 'balanță'): { scene: Scene; ids: string[][] } {
  const sc = new Scene(400, 262, label);
  const f = frame(0);
  f.parts.forEach((el, i) => sc.add(`f${i}`, el, 'main', true));
  for (const it of [...items(f.left.x, f.left.y, p.a, p.b, 'l'), ...items(f.right.x, f.right.y, p.c, p.d, 'r')]) {
    const g = s('g', { class: 'item' });
    g.append(...it.el);
    sc.add(it.id, g, 'marks', true);
  }
  return { scene: sc, ids: remove };
}
