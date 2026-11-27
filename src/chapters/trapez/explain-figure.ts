// Segmente și puncte apăsabile pe trapezul interactiv: apăsate, spun ce sunt și cât măsoară ACUM,
// iar simbolul lor se aprinde și în formulă (și invers).
import type { Overlay } from './figure';
import type { Measures } from './model';
import { s, setS, line, setLine } from '../../core/svg';
import { pt, type Pt } from '../../core/geometry';
import { explainable } from '../../core/explain';
import type { Explanation } from '../../core/glossary';

/** O linie groasă și invizibilă peste un segment: ținta pe care o apeși. */
export function hitSeg(get: (m: Measures) => [Pt, Pt], label: string, explain: (m: Measures) => Explanation, symName?: string): Overlay {
  let el: SVGLineElement;
  let last: Measures | null = null;
  return {
    create(L) {
      el = line(pt(0, 0), pt(0, 0), 'hitline');
      L.labels.appendChild(el);
      explainable(el, label, () => explain(last!), symName);
    },
    update(m) {
      last = m;
      setLine(el, ...get(m));
    },
  };
}

/** Un cerc invizibil peste un punct (de exemplu mijlocul M). */
export function hitPoint(get: (m: Measures) => Pt, label: string, explain: (m: Measures) => Explanation, symName?: string): Overlay {
  let el: SVGCircleElement;
  let last: Measures | null = null;
  return {
    create(L) {
      el = s('circle', { r: 14, class: 'hitdot' });
      L.labels.appendChild(el);
      explainable(el, label, () => explain(last!), symName);
    },
    update(m) {
      last = m;
      const p = get(m);
      setS(el, { cx: p.x, cy: p.y });
    },
  };
}
