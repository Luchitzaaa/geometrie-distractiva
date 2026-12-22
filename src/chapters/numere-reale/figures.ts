// Vizualele lecției: √n ca latură a unui pătrat de arie n (cu axa numerelor) și pătratul tăiat în k × k pătrate.
import { board } from '../../core/board';
import { h, rich } from '../../core/dom';
import { s, line, polygon, text } from '../../core/svg';
import { pt } from '../../core/geometry';
import { num } from '../../core/format';
import { whenVisible } from '../../core/motion';
import { introFigure, prepareIntro, replayButton } from '../../core/choreo';
import { mm } from '../../math/mathml';
import { splitSquare } from '../../math/exact';
import { explainable } from '../../core/explain';
import { root, SQUAREFREE } from './generators';

/** Fracția p/q cu q ≤ maxQ cea mai apropiată de √n. */
export function closestFraction(n: number, maxQ = 12): { p: number; q: number } {
  let best = { p: Math.round(Math.sqrt(n)), q: 1 };
  for (let q = 1; q <= maxQ; q++) {
    const p = Math.round(Math.sqrt(n) * q);
    if (Math.abs(p / q - Math.sqrt(n)) < Math.abs(best.p / best.q - Math.sqrt(n)) - 1e-12) best = { p, q };
  }
  return best;
}

function slider(label: string, min: number, max: number, value: number, onInput: (v: number) => void) {
  const out = h('output', { class: 'mono' }, String(value));
  const inp = h('input', { type: 'range', min: String(min), max: String(max), step: '1', value: String(value), 'aria-label': label });
  inp.addEventListener('input', () => {
    out.textContent = inp.value;
    onInput(Number(inp.value));
  });
  return h('label', { class: 'slider-row scene-slider' }, h('span', { class: 'hand' }, label), inp, out);
}

/** √n: pătratul de arie n are latura √n; aceeași lungime pusă pe axa numerelor. */
export function squareAndAxis(host: HTMLElement): void {
  let n = 2;
  const bd = board(400, 290, { label: 'pătrat de arie n și latura lui pusă pe axa numerelor', cls: 'trap-fig' });
  const U = 46; // o unitate pe axă
  const X0 = 24;
  const Y0 = 222; // baza pătratului
  const axisY = 252;
  const sq = polygon([], 'trap');
  const area = text(pt(0, 0), '', 'lbl val');
  const side = line(pt(0, 0), pt(0, 0), 'em-line');
  const onAxis = line(pt(X0, axisY), pt(X0, axisY), 'em-line');
  const dot = s('circle', { r: 5, class: 'pt' });
  const dotLbl = text(pt(0, 0), '', 'lbl val em');
  bd.layer('main').append(sq, line(pt(X0 - 8, axisY), pt(X0 + 7.6 * U, axisY), 'ink-line'), side, onAxis);
  for (let i = 0; i <= 7; i++) {
    bd.layer('marks').append(line(pt(X0 + i * U, axisY - 5), pt(X0 + i * U, axisY + 5), 'ink-line'));
    bd.layer('labels').append(text(pt(X0 + i * U, axisY + 22), String(i), 'lbl val small'));
  }
  bd.layer('marks').appendChild(dot);
  bd.layer('labels').append(area, dotLbl);
  const info = h('div', { class: 'check', 'aria-live': 'polite' });

  const render = () => {
    const r = Math.sqrt(n);
    // pătratul se micșorează dacă n e mare, dar latura de pe axă rămâne la scara axei
    const k = Math.min(U, 190 / r);
    const w = r * k;
    sq.setAttribute('points', `${X0},${Y0} ${X0 + w},${Y0} ${X0 + w},${Y0 - w} ${X0},${Y0 - w}`);
    area.textContent = `aria ${n}`;
    area.setAttribute('x', String(X0 + w / 2));
    area.setAttribute('y', String(Y0 - w / 2 + 5));
    side.setAttribute('x1', String(X0));
    side.setAttribute('x2', String(X0 + w));
    side.setAttribute('y1', String(Y0));
    side.setAttribute('y2', String(Y0));
    const x = X0 + r * U;
    onAxis.setAttribute('x2', String(x));
    dot.setAttribute('cx', String(x));
    dot.setAttribute('cy', String(axisY));
    dotLbl.textContent = `√${n}`;
    dotLbl.setAttribute('x', String(x));
    dotLbl.setAttribute('y', String(axisY - 10));
    const { k: whole, r: rest } = splitSquare(n);
    if (rest === 1) info.innerHTML = `${n} e pătrat perfect: ${mm(`√${n} = ${whole}`)}, un număr natural.`;
    else {
      const f = closestFraction(n);
      const lo = Math.floor(r);
      info.innerHTML = `${mm(`√${n}`)} e între ${lo} și ${lo + 1}, aproximativ ${num(r, 3)}. Cea mai apropiată fracție cu numitorul până la 12 este ${mm(`${f.p}/${f.q}`)}, dar pătratul ei e ${mm(`${f.p * f.p}/${f.q * f.q}`)}, nu ${n}. Orice numitor ai alege, pătratul unei fracții nu iese exact ${n}: numărul e <b>irațional</b>.`;
    }
  };
  const sl = slider('n', 1, 50, n, (v) => {
    n = v;
    render();
  });
  const play = () => introFigure(bd.svg);
  host.append(h('figure', { class: 'figure' }, h('div', { class: 'fig-wrap' }, bd.svg), h('figcaption', {}, info)), sl, h('p', { class: 'hint-hand fig-foot' }, h('span', {}, 'mută n'), replayButton(play)));
  render();
  prepareIntro(bd.svg);
  whenVisible(host, play);
}

/** Pătratul de arie k²·b, tăiat în k × k pătrate de arie b: latura e k·√b. */
export function gridSquare(host: HTMLElement): void {
  let k = 2;
  let bi = 1; // indexul în lista de numere de sub radical (pornește cu 3, ca să iasă √12)
  const choices = SQUAREFREE.slice(0, 6);
  const bd = board(400, 280, { label: 'pătrat mare tăiat în pătrate mici egale', cls: 'trap-fig' });
  const S = 210;
  const x0 = 120;
  const y0 = 28;
  const info = h('div', { class: 'check', 'aria-live': 'polite' });
  const render = () => {
    const b = choices[bi];
    for (const l of ['fill', 'main', 'labels'] as const) bd.layer(l).replaceChildren();
    const c = S / k;
    bd.layer('main').appendChild(polygon([pt(x0, y0), pt(x0 + S, y0), pt(x0 + S, y0 + S), pt(x0, y0 + S)], 'trap'));
    for (let i = 1; i < k; i++) bd.layer('main').append(line(pt(x0 + i * c, y0), pt(x0 + i * c, y0 + S), 'aux dashed'), line(pt(x0, y0 + i * c), pt(x0 + S, y0 + i * c), 'aux dashed'));
    const small = polygon([pt(x0, y0 + S - c), pt(x0 + c, y0 + S - c), pt(x0 + c, y0 + S), pt(x0, y0 + S)], 'fill-piece em hit-piece');
    bd.layer('fill').appendChild(small);
    explainable(small, 'un pătrat mic', () => ({ title: 'un pătrat mic', live: `aria = ${b}, latura = √${b}`, short: `Pătratele mici sunt egale. Numărul lor e ${k} · ${k} = ${k * k}. Fiecare are aria ${b}.` }), 'b');
    const sideSmall = line(pt(x0, y0 + S + 12), pt(x0 + c, y0 + S + 12), 'em-line');
    sideSmall.setAttribute('data-sym', 'b');
    const sideBig = line(pt(x0 - 16, y0), pt(x0 - 16, y0 + S), 'ink-line');
    sideBig.setAttribute('data-sym', 'a');
    bd.layer('main').append(sideSmall, sideBig);
    bd.layer('labels').append(
      text(pt(x0 + c / 2, y0 + S + 32), `√${b}`, 'lbl val em'),
      text(pt(x0 - 24, y0 + S / 2), `${root(k, b)}`, 'lbl val end'),
      text(pt(x0 + c / 2, y0 + S - c / 2 + 5), String(b), 'lbl val small'),
      text(pt(x0 + S / 2, y0 - 9), `aria ${k * k * b}`, 'lbl val'),
    );
    info.innerHTML = `Latura mare, calculată în două feluri: ${mm(`√${k * k * b} = √(${k * k}·${b}) = ${root(k, b)}`)}. Pătratul mare are ${k} pătrate mici pe fiecare latură.`;
  };
  const sk = slider('pătrate pe latură', 2, 5, k, (v) => {
    k = v;
    render();
  });
  const sb = h(
    'div',
    { class: 'kind-switch', role: 'group', 'aria-label': 'aria unui pătrat mic' },
    ...choices.map((v, i) => {
      const btn = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(i === bi) }, `aria ${v}`);
      btn.addEventListener('click', () => {
        bi = i;
        sb.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
        render();
      });
      return btn;
    }),
  );
  const play = () => introFigure(bd.svg);
  host.append(h('figure', { class: 'figure' }, sb, h('div', { class: 'fig-wrap' }, bd.svg), h('figcaption', {}, info)), sk, h('p', { class: 'hint-hand fig-foot' }, h('span', {}, 'apasă pe pătratul roșu'), replayButton(play)));
  render();
  prepareIntro(bd.svg);
  whenVisible(host, play);
}

/** „Unde apare asta”: o grădină pătrată cu aria dată; cât gard îi trebuie. */
export function gardenScene(host: HTMLElement): void {
  let area = 50;
  const bd = board(400, 240, { label: 'grădină pătrată, văzută de sus', cls: 'trap-fig' });
  const sq = polygon([], 'trap');
  const lbl = text(pt(200, 0), '', 'lbl val');
  const inside = text(pt(200, 0), '', 'lbl val');
  bd.layer('main').appendChild(sq);
  bd.layer('labels').append(lbl, inside);
  const info = h('div', { class: 'check', 'aria-live': 'polite' });
  const render = () => {
    const side = Math.sqrt(area);
    const w = side * 18;
    const y = 110 - w / 2;
    sq.setAttribute('points', `${200 - w / 2},${y} ${200 + w / 2},${y} ${200 + w / 2},${y + w} ${200 - w / 2},${y + w}`);
    lbl.textContent = `latura √${area} m`;
    lbl.setAttribute('y', String(y + w + 24));
    inside.textContent = `${area} m²`;
    inside.setAttribute('y', '115');
    const { k, r } = splitSquare(area);
    const exact = r === 1 ? `${k}` : root(k, r);
    const fence = r === 1 ? `${4 * k}` : root(4 * k, r);
    const approx = r === 1 ? '' : ` ≈ ${num(side)} m`;
    const approxF = r === 1 ? '' : ` ≈ ${num(4 * side)} m`;
    info.innerHTML = `Latura: ${mm(`√${area} = ${exact}`)} m${approx}. Gardul: ${mm(`4·${exact === `${k}` ? k : exact} = ${fence}`)} m${approxF}. La magazin ceri un număr rotunjit în sus: <b>${Math.ceil(4 * side - 1e-9)} m</b> de gard.`;
  };
  const sl = slider('aria (m²)', 8, 100, area, (v) => {
    area = v;
    render();
  });
  const play = () => introFigure(bd.svg);
  host.append(h('figure', { class: 'figure' }, h('div', { class: 'fig-wrap' }, bd.svg), h('figcaption', {}, info)), sl, h('p', { class: 'hint-hand fig-foot' }, h('span', {}, 'schimbă aria'), replayButton(play)));
  render();
  prepareIntro(bd.svg);
  whenVisible(host, play);
}

export const richNote = (html: string) => rich('p', html);
