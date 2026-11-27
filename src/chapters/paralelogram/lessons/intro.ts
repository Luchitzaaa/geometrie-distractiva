import type { LessonDef } from '../../../core/types';
import { dragFig } from '../../../core/dragfig';
import { dragParallelogram, lenCm, cmText } from '../../common';
import { PAR_START } from '../kit';

export const introPar: LessonDef = {
  id: 'ce-este-paralelogramul',
  title: 'Ce este un paralelogram',
  short: 'două perechi de laturi paralele',
  kind: 'intro',
  statement: `
    <p>Un <b>paralelogram</b> e un patrulater cu <b>laturile opuse paralele</b>: <i>AB</i> ∥ <i>CD</i> și <i>AD</i> ∥ <i>BC</i>.</p>
    <p>Îl notăm <i>ABCD</i>, cu vârfurile luate pe rând, în jurul figurii. <b>Diagonalele</b> sunt <i>AC</i> și <i>BD</i>. <b>Înălțimea</b> e distanța dintre două laturi opuse.</p>
    <p>Dreptunghiul, rombul și pătratul sunt paralelograme speciale. Tot ce afli în capitolul acesta e adevărat și pentru ele.</p>`,
  margin: {
    statement: 'Trapezul are o singură pereche de laturi paralele, deci nu e paralelogram.',
    explore: 'Colțul C se mută singur, ca laturile opuse să rămână paralele.',
  },
  explore: {
    title: 'Încearcă pe orice paralelogram',
    intro: 'Trage de <i>A</i>, <i>B</i> sau <i>D</i>. Vârful <i>C</i> se așază singur.',
    mount(host) {
      const fig = dragFig({
        start: PAR_START,
        movable: ['A', 'B', 'D'],
        drag: dragParallelogram,
        shape: ['A', 'B', 'C', 'D'],
        readout: (p) => [
          { label: 'AB și CD', value: `${cmText(lenCm(p.A, p.B))} și ${cmText(lenCm(p.D, p.C))}` },
          { label: 'AD și BC', value: `${cmText(lenCm(p.A, p.D))} și ${cmText(lenCm(p.B, p.C))}` },
        ],
        check: () => '<i>AB</i> ∥ <i>CD</i> și <i>AD</i> ∥ <i>BC</i>, oricum ai trage. Lecția următoare arată de ce laturile opuse ies și egale.',
      });
      host.appendChild(fig.el);
    },
  },
};
