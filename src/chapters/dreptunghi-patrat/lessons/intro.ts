import type { LessonDef } from '../../../core/types';
import { dragFig, rightOv } from '../../../core/dragfig';
import { num } from '../../../core/format';
import { lenCm } from '../../common';
import { dragRect, RECT_START } from '../kit';

export const introDP: LessonDef = {
  id: 'ce-sunt-dreptunghiul-si-patratul',
  title: 'Ce sunt dreptunghiul și pătratul',
  short: 'paralelograme cu unghi drept',
  kind: 'intro',
  statement: `
    <p>Un <b>dreptunghi</b> e un paralelogram care are un unghi drept. Din proprietățile paralelogramului rezultă că toate cele patru unghiuri sunt drepte.</p>
    <p>Un <b>pătrat</b> e un dreptunghi cu toate laturile egale. El e în același timp și romb.</p>
    <p>La dreptunghi notăm de obicei laturile cu <i>L</i> (lungimea) și <i>l</i> (lățimea). La pătrat, latura e <i>l</i>.</p>`,
  margin: {
    statement: 'Orice pătrat e dreptunghi. Nu orice dreptunghi e pătrat.',
    explore: 'Când L și l ies egale, dreptunghiul tău a devenit pătrat.',
  },
  explore: {
    title: 'Încearcă pe orice dreptunghi',
    intro: 'Trage de colțul <i>C</i>. Unghiurile rămân drepte.',
    mount(host) {
      const fig = dragFig({
        start: RECT_START,
        movable: ['C'],
        drag: dragRect,
        shape: ['A', 'B', 'C', 'D'],
        overlays: [rightOv('A', 'B', 'D'), rightOv('B', 'C', 'A'), rightOv('C', 'D', 'B'), rightOv('D', 'A', 'C')],
        readout: (p) => [
          { label: 'L = AB', value: `${num(lenCm(p.A, p.B))} cm` },
          { label: 'l = BC', value: `${num(lenCm(p.B, p.C))} cm` },
        ],
        check: (p) => (Math.abs(lenCm(p.A, p.B) - lenCm(p.B, p.C)) < 1e-9 ? 'Laturile sunt egale: acum e <b>pătrat</b>.' : 'E un <b>dreptunghi</b>. Încearcă să-l faci pătrat.'),
      });
      host.appendChild(fig.el);
    },
  },
};
