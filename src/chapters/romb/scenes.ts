// „Unde apare asta”: zmeul în formă de romb, desenat la scară.
import type { LifeScene } from '../../core/types';
import { line, polygon, text, s, rightAnglePath } from '../../core/svg';
import { pt } from '../../core/geometry';
import { num } from '../../core/format';
import { slider, visual } from '../numere-reale/kit';

const approx = (v: number) => `${Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '' : '≈ '}${num(v)}`;

/** Sfoara din jurul unui zmeu-romb cu bețele d1 și d2 (cm). */
export const kiteString = (d1: number, d2: number): number => 4 * Math.hypot(d1 / 2, d2 / 2);
/** Hârtia unui zmeu-romb (cm²). */
export const kitePaper = (d1: number, d2: number): number => (d1 * d2) / 2;

function kite(title: string, intro: string, rect: boolean, say: (d1: number, d2: number) => string): LifeScene {
  return {
    title,
    intro,
    mount(host) {
      let d1 = 60; // bățul orizontal
      let d2 = 80; // bățul vertical
      const draw = visual(host, {
        h: 260,
        label: 'un zmeu în formă de romb, cu cele două bețe în cruce',
        hint: 'desen la scară; bețele fac unghi drept',
        grid: false,
        controls: [
          slider('bățul orizontal (cm)', 40, 100, d1, (v) => ((d1 = v), draw()), num, 10),
          slider('bățul vertical (cm)', 40, 100, d2, (v) => ((d2 = v), draw()), num, 10),
        ],
        render(bd, info) {
          const k = 2;
          const O = pt(200, 120);
          const A = pt(O.x - (d1 * k) / 2, O.y);
          const C = pt(O.x + (d1 * k) / 2, O.y);
          const D = pt(O.x, O.y - (d2 * k) / 2);
          const B = pt(O.x, O.y + (d2 * k) / 2);
          if (rect) bd.layer('aux').appendChild(s('rect', { x: A.x, y: D.y, width: d1 * k, height: d2 * k, class: 'aux dashed no-fill' }));
          bd.layer('main').append(polygon([A, B, C, D], 'trap'), line(A, C, 'ink-line'), line(B, D, 'em-line'));
          bd.layer('marks').appendChild(s('path', { d: rightAnglePath(O, C, D, 9), class: 'mark' }));
          bd.layer('labels').append(text(pt(200, 245), `bețe: ${d1} cm și ${d2} cm`, 'lbl val'));
          info.innerHTML = say(d1, d2);
        },
      });
    },
  };
}

export const kiteSides = kite('Sfoara din jurul zmeului', 'Un zmeu în formă de romb are o sfoară întinsă de jur împrejur. Schimbă lungimea bețelor.', false, (d1, d2) => {
  const side = kiteString(d1, d2) / 4;
  return `O latură: ${d1 / 2}² + ${d2 / 2}² = ${num(side * side)}, deci <b>${approx(side)} cm</b>. Sfoara din jur: <b>${approx(4 * side)} cm</b>.`;
});

export const kiteArea = kite('Hârtia pentru zmeu', 'Schimbă bețele și vezi câtă hârtie intră în zmeu, față de dreptunghiul punctat.', true, (d1, d2) => {
  return `Hârtie: ${d1} · ${d2} : 2 = <b>${num(kitePaper(d1, d2))} cm²</b>, jumătate din dreptunghi (${num(d1 * d2)} cm²).`;
});
