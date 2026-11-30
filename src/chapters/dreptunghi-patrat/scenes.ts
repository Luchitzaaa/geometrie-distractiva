// „Unde apare asta”: scene reale pentru dreptunghi și pătrat, desenate la scară.
import type { LifeScene } from '../../core/types';
import { line, polygon, text, s, rightAnglePath } from '../../core/svg';
import { pt } from '../../core/geometry';
import { num } from '../../core/format';
import { slider, visual } from '../numere-reale/kit';

const approx = (v: number) => `${Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '' : '≈ '}${num(v)}`;

/** Diagonalele unei rame cu laturile w și h și unghiul `deg` în colțul din stânga jos. */
export function frameDiagonals(w: number, h: number, deg: number): [number, number] {
  const c = Math.cos((deg * Math.PI) / 180);
  // la 90° cosinusul calculat nu este exact zero
  const k = Math.abs(c) < 1e-12 ? 0 : 2 * w * h * c;
  return [Math.sqrt(w * w + h * h + k), Math.sqrt(w * w + h * h - k)];
}

export const frame: LifeScene = {
  title: 'E dreaptă rama?',
  intro: 'O ramă are două stinghii de 80 cm și două de 60 cm. Schimbă unghiul din colț și compară diagonalele.',
  mount(host) {
    let a = 75;
    const draw = visual(host, {
      h: 230,
      label: 'o ramă cu cele două diagonale',
      hint: 'prima diagonală e roșie',
      grid: false,
      controls: [slider('unghiul din stânga jos', 70, 110, a, (v) => ((a = v), draw()), (v) => `${v}°`, 5)],
      render(bd, info) {
        const k = 2.8;
        const dx = 60 * k * Math.cos((a * Math.PI) / 180);
        const dy = 60 * k * Math.sin((a * Math.PI) / 180);
        const A = pt(200 - (80 * k + dx) / 2, 200);
        const B = pt(A.x + 80 * k, A.y);
        const D = pt(A.x + dx, A.y - dy);
        const C = pt(B.x + dx, D.y);
        bd.layer('main').append(polygon([A, B, C, D], 'trap'), line(A, C, 'em-line'), line(B, D, 'ink-line'));
        if (a === 90) bd.layer('marks').appendChild(s('path', { d: rightAnglePath(A, B, D, 10), class: 'mark' }));
        bd.layer('labels').append(text(pt((A.x + B.x) / 2, 220), '80 cm', 'lbl val'), text(pt((D.x + C.x) / 2, D.y - 10), '80 cm', 'lbl val'), text(pt((A.x + D.x) / 2 - 28, (A.y + D.y) / 2), '60 cm', 'lbl val'));
        const [p, q] = frameDiagonals(80, 60, a);
        info.innerHTML = `Diagonale: <b>${approx(p)} cm</b> și <b>${approx(q)} cm</b>. ${a === 90 ? 'Sunt egale: rama are colțurile drepte.' : 'Nu sunt egale: colțurile nu sunt drepte.'}`;
      },
    });
  },
};

/** Drumul pe diagonală și drumul pe două margini printr-un teren pătrat cu latura l (m). */
export const shortcut = (l: number): [diagonal: number, edges: number] => [Math.hypot(l, l), 2 * l];

export const park: LifeScene = {
  title: 'Scurtătura prin teren',
  intro: 'Un teren pătrat se poate traversa pe diagonală sau pe două margini. Schimbă latura lui.',
  mount(host) {
    let l = 10;
    const draw = visual(host, {
      h: 240,
      label: 'un teren pătrat cu drumul pe diagonală și drumul pe margini',
      hint: 'desen la scară, în metri',
      grid: false,
      controls: [slider('latura terenului (m)', 5, 20, l, (v) => ((l = v), draw()))],
      render(bd, info) {
        const side = l * 9;
        const A = pt(200 - side / 2, 208);
        const B = pt(A.x + side, A.y);
        const C = pt(B.x, A.y - side);
        const D = pt(A.x, C.y);
        bd.layer('main').append(polygon([A, B, C, D], 'trap'), line(A, C, 'em-line'));
        bd.layer('aux').append(line(A, B, 'aux dashed'), line(B, C, 'aux dashed'));
        bd.layer('marks').append(...[A, C].map((p) => s('circle', { cx: p.x, cy: p.y, r: 4, class: 'pt' })));
        bd.layer('labels').appendChild(text(pt(200, 228), `${l} m`, 'lbl val'));
        const [d, e] = shortcut(l);
        info.innerHTML = `Pe diagonală: <b>${approx(d)} m</b>. Pe două margini: <b>${e} m</b>. Scurtezi cu ≈ ${num(e - d)} m.`;
      },
    });
  },
};
