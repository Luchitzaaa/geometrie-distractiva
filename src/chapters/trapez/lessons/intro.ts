import type { LessonDef } from '../../../core/types';
import { trapFigure, segOverlay, pathOverlay, textOverlay } from '../figure';
import { rightAnglePath } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { cmv } from '../../../core/format';

export const intro: LessonDef = {
  id: 'ce-este-trapezul',
  title: 'Ce este un trapez',
  short: 'baze, laturi neparalele, înălțime',
  kind: 'intro',
  statement: `
    <p>Un <b>trapez</b> e un patrulater cu <b>două laturi paralele</b>, iar celelalte două <b>nu sunt paralele</b>.</p>
    <p>Laturile paralele se numesc <b>baze</b>. Cea mai lungă e <b>baza mare</b>, notată <i>B</i>, iar cea mai scurtă e <b>baza mică</b>, notată <i>b</i>.
    Celelalte două sunt <b>laturile neparalele</b>.</p>
    <p><b>Înălțimea</b>, notată <i>h</i>, e distanța dintre baze: segmentul dus perpendicular dintr-o bază pe cealaltă.</p>
    <p>Peste tot în capitol notăm trapezul <i>ABCD</i>, cu <i>AB</i> ∥ <i>CD</i>: <i>AB</i> e baza mare, jos, iar <i>CD</i> e baza mică, sus.
    Unghiurile le scriem cu semnul ∢, de exemplu ∢<i>A</i>, ca să nu le încurcăm cu baza <i>B</i>.</p>`,
  margin: {
    statement: 'Patrulaterul trebuie să fie convex: fără niciun colț „intrat”.',
    explore: 'La trapezul dreptunghic, latura AD chiar este înălțimea. Vezi lecția 8.',
  },
  explore: {
    intro: 'Alege tipul de trapez și trage de colțuri. Bazele rămân paralele orice ai face, și tocmai asta îl face să fie trapez.',
    mount(host) {
      const fig = trapFigure({
        kind: 'oarecare',
        kindSwitch: ['oarecare', 'isoscel', 'dreptunghic'],
        overlays: [
          segOverlay((m) => [m.v.D, pt(m.v.D.x, m.v.A.y)], 'aux dashed', 'aux'),
          pathOverlay((m) => rightAnglePath(pt(m.v.D.x, m.v.A.y), m.v.D, m.v.B.x > m.v.D.x ? m.v.B : m.v.A, 8), 'mark'),
          textOverlay((m) => ({ p: pt((m.v.A.x + m.v.B.x) / 2, m.v.A.y + 20), t: 'baza mare' }), 'lbl hand-lbl'),
          textOverlay((m) => ({ p: pt((m.v.D.x + m.v.C.x) / 2, m.v.D.y - 18), t: 'baza mică' }), 'lbl hand-lbl'),
          textOverlay((m) => ({ p: pt(m.v.D.x + 8, (m.v.D.y + m.v.A.y) / 2), t: 'h' }), 'lbl start'),
        ],
        readout: (m) => [
          { label: 'baza mare AB', value: cmv(m.B) },
          { label: 'baza mică CD', value: cmv(m.b) },
          { label: 'înălțimea h', value: cmv(m.h) },
        ],
        check: (m) =>
          m.v.A.x === m.v.D.x
            ? 'Latura <i>AD</i> e perpendiculară pe baze, deci aici înălțimea e chiar <i>AD</i>.'
            : 'Înălțimea se poate duce din orice punct al bazei mici; toate au aceeași lungime.',
      });
      host.appendChild(fig.el);
    },
  },
};
