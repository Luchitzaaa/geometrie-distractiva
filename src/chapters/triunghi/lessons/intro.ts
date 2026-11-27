import type { LessonDef } from '../../../core/types';
import { dragFig } from '../../../core/dragfig';
import { pt, angleDeg } from '../../../core/geometry';
import { dragTriangle, lenCm, cmText } from '../../common';
import { triAngleOvs } from '../kit';

/** Felul triunghiului, după laturi și după unghiuri. */
export function classify(sides: number[], angles: number[]): { bySides: string; byAngles: string } {
  const eq = (x: number, y: number) => Math.abs(x - y) < 1e-6;
  const [a, b, c] = sides;
  const bySides = eq(a, b) && eq(b, c) ? 'echilateral' : eq(a, b) || eq(b, c) || eq(a, c) ? 'isoscel' : 'oarecare (scalen)';
  const max = Math.max(...angles);
  const byAngles = Math.abs(max - 90) < 1e-6 ? 'dreptunghic' : max > 90 ? 'obtuzunghic' : 'ascuțitunghic';
  return { bySides, byAngles };
}

export const introTri: LessonDef = {
  id: 'ce-este-triunghiul',
  title: 'Triunghiul: elemente și clasificare',
  short: 'laturi, unghiuri, felurile triunghiurilor',
  kind: 'intro',
  statement: `
    <p>Un <b>triunghi</b> <i>ABC</i> are trei <b>vârfuri</b> (<i>A</i>, <i>B</i>, <i>C</i>), trei <b>laturi</b> (<i>AB</i>, <i>BC</i>, <i>CA</i>) și trei <b>unghiuri</b> (∢<i>A</i>, ∢<i>B</i>, ∢<i>C</i>).</p>
    <p><b>După laturi</b>, un triunghi poate fi <b>oarecare</b> (toate laturile diferite), <b>isoscel</b> (două laturi egale) sau <b>echilateral</b> (toate laturile egale).</p>
    <p><b>După unghiuri</b>, poate fi <b>ascuțitunghic</b> (toate unghiurile sub 90°), <b>dreptunghic</b> (un unghi de 90°) sau <b>obtuzunghic</b> (un unghi mai mare de 90°).</p>
    <p>Din fiecare vârf pornesc trei linii importante: <b>înălțimea</b> (perpendiculara pe latura opusă), <b>mediana</b> (până la mijlocul laturii opuse) și <b>bisectoarea</b> (împarte unghiul în două unghiuri egale).</p>`,
  margin: {
    statement: 'Un triunghi echilateral e și isoscel. Invers nu e neapărat adevărat.',
    explore: 'Pe pătrățele poți obține ușor un unghi drept. Un triunghi echilateral exact, nu.',
  },
  explore: {
    title: 'Încearcă pe orice triunghi',
    intro: 'Trage de vârfuri și urmărește cum se schimbă felul triunghiului.',
    mount(host) {
      const fig = dragFig({
        start: { A: pt(60, 230), B: pt(340, 230), C: pt(140, 70) },
        movable: ['A', 'B', 'C'],
        drag: dragTriangle,
        shape: ['A', 'B', 'C'],
        overlays: triAngleOvs(['arc', 'arc', 'arc'], [1, 2, 3]),
        readout: (p) => [
          { label: 'AB', value: cmText(lenCm(p.A, p.B)) },
          { label: 'BC', value: cmText(lenCm(p.B, p.C)) },
          { label: 'CA', value: cmText(lenCm(p.C, p.A)) },
        ],
        check: (p) => {
          const s = [lenCm(p.A, p.B), lenCm(p.B, p.C), lenCm(p.C, p.A)];
          const k = classify(s.map((x) => x * x), [angleDeg(p.B, p.A, p.C), angleDeg(p.A, p.B, p.C), angleDeg(p.A, p.C, p.B)]);
          return `Triunghiul e <b>${k.bySides}</b> și <b>${k.byAngles}</b>.`;
        },
      });
      host.appendChild(fig.el);
    },
  },
};
