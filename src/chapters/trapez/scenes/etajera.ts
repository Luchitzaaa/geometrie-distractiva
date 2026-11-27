// „Unde apare asta” la linia mijlocie: o etajeră văzută din față, mai lată jos decât sus.
// Polița din mijloc, pusă la jumătatea înălțimii, are exact media polițelor de jos și de sus.
// Toate calculele în decimetri întregi, ca valorile să iasă exacte.
import type { LifeScene } from '../../../core/types';
import { board } from '../../../core/board';
import { h } from '../../../core/dom';
import { line, polygon, text, setLine, moveText, ptsAttr } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { num } from '../../../core/format';
import { whenVisible } from '../../../core/motion';
import { introFigure, prepareIntro, replayButton } from '../../../core/choreo';

/** Lungimea poliței din mijloc, în dm, pentru polițele de jos (B) și de sus (b), tot în dm. */
export const politaMijloc = (B: number, b: number): number => (B + b) / 2;

const PX_PER_DM = 16; // 1 dm = 16 unități de desen
const BOTTOM = 238;
const HEIGHT_DM = 12; // etajera are 1,2 m înălțime

export const etajera: LifeScene = {
  title: 'Etajera cu trei polițe',
  intro:
    'Etajera văzută din față e un trapez. Polița din mijloc stă la jumătatea înălțimii și ajunge de la o margine la cealaltă. Reglează polița de jos și pe cea de sus și vezi cât de lungă trebuie tăiată cea din mijloc.',
  mount(host) {
    let B = 12; // dm
    let b = 6; // dm
    const bd = board(400, 270, { label: 'etajeră în formă de trapez, cu trei polițe', cls: 'trap-fig' });
    const frame = polygon([], 'trap');
    const shelves = [line(pt(0, 0), pt(0, 0), 'shelf'), line(pt(0, 0), pt(0, 0), 'shelf em-line'), line(pt(0, 0), pt(0, 0), 'shelf')];
    const labels = [text(pt(0, 0), '', 'lbl val'), text(pt(0, 0), '', 'lbl val em'), text(pt(0, 0), '', 'lbl val')];
    const hLbl = text(pt(0, 0), '1,2 m', 'lbl val small');
    bd.layer('main').append(frame, ...shelves);
    bd.layer('labels').append(...labels, hLbl);
    const readout = h('dl', { class: 'readout' });
    const check = h('p', { class: 'check' });

    const render = () => {
      const top = BOTTOM - HEIGHT_DM * PX_PER_DM;
      const midY = (top + BOTTOM) / 2;
      const m = politaMijloc(B, b);
      const x = (len: number) => [200 - (len * PX_PER_DM) / 2, 200 + (len * PX_PER_DM) / 2] as const;
      const [bx0, bx1] = x(B);
      const [tx0, tx1] = x(b);
      const [mx0, mx1] = x(m);
      frame.setAttribute('points', ptsAttr([pt(bx0, BOTTOM), pt(bx1, BOTTOM), pt(tx1, top), pt(tx0, top)]));
      setLine(shelves[0], pt(bx0, BOTTOM - 4), pt(bx1, BOTTOM - 4));
      setLine(shelves[1], pt(mx0, midY), pt(mx1, midY));
      setLine(shelves[2], pt(tx0, top + 4), pt(tx1, top + 4));
      moveText(labels[0], pt(200, BOTTOM + 22), `${num(B / 10)} m`);
      moveText(labels[1], pt(200, midY - 9), `${num(m / 10)} m`);
      moveText(labels[2], pt(200, top - 10), `${num(b / 10)} m`);
      moveText(hLbl, pt(Math.min(bx1, 350) + 30, midY + 4), 'înalt 1,2 m');
      readout.replaceChildren(
        ...[
          ['polița de jos', `${num(B / 10)} m`, false],
          ['polița de sus', `${num(b / 10)} m`, false],
          ['polița din mijloc', `${num(m / 10)} m`, true],
          ['scândură, în total', `${num((B + m + b) / 10)} m`, false],
        ].flatMap(([a, v, em]) => [h('dt', { class: em ? 'em' : '' }, String(a)), h('dd', { class: em ? 'em' : '' }, String(v))]),
      );
      check.innerHTML = `Polița din mijloc: <span class="mono">(${num(B / 10)} + ${num(b / 10)}) : 2 = ${num(m / 10)} m</span>. Verificare de bun-simț: e mai lungă decât cea de sus și mai scurtă decât cea de jos. Iar toate trei la un loc au de 3 ori polița din mijloc: <span class="mono">3 · ${num(m / 10)} = ${num((3 * m) / 10)} m</span>.`;
    };

    const slider = (label: string, min: number, max: number, val: number, set: (v: number) => void) => {
      const out = h('output', { class: 'mono' }, `${num(val / 10)} m`);
      const inp = h('input', { type: 'range', min: String(min), max: String(max), step: '1', value: String(val), 'aria-label': label });
      inp.addEventListener('input', () => {
        set(Number(inp.value));
        out.textContent = `${num(Number(inp.value) / 10)} m`;
        render();
      });
      return { row: h('label', { class: 'slider-row scene-slider' }, h('span', { class: 'hand' }, label), inp, out), inp };
    };
    const low = slider('polița de jos', 8, 20, B, (v) => {
      B = v;
      if (b >= B) {
        b = B - 1;
        up.inp.value = String(b);
      }
    });
    const up = slider('polița de sus', 2, 19, b, (v) => {
      b = Math.min(v, B - 1);
      up.inp.value = String(b);
    });

    const play = () => introFigure(bd.svg);
    host.append(
      h('figure', { class: 'figure' }, h('div', { class: 'fig-wrap' }, bd.svg), h('figcaption', {}, readout, check)),
      low.row,
      up.row,
      h('p', { class: 'hint-hand fig-foot' }, h('span', {}, 'lungimile sunt în metri'), replayButton(play)),
    );
    render();
    prepareIntro(bd.svg);
    whenVisible(host, play);
  },
};
