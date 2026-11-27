// Note de margine scrise de mână pentru progres: bifă de creion pentru ce e gata,
// cerc roșu în jurul lecțiilor de refăcut. Fără bare de progres.
import { s } from './svg';
import { h } from './dom';

/** Bifa de creion (lecție terminată). */
export function doneMark(label = 'gata'): SVGSVGElement {
  const svg = s('svg', { viewBox: '0 0 28 22', class: 'mark-done', role: 'img', 'aria-label': label });
  svg.appendChild(s('path', { d: 'M3 12 C6 14 8 16.5 10 19 C13.5 12.5 18.5 6.5 25.5 2.5' }));
  return svg;
}

/** Numărul lecției încercuit de mână, cu roșu (de refăcut). Cercul nu se închide perfect, ca la pix. */
export function circled(text: string, label = 'de refăcut'): HTMLElement {
  const svg = s('svg', { viewBox: '0 0 44 36', class: 'mark-circle', 'aria-hidden': 'true' });
  svg.appendChild(s('path', { d: 'M30 4 C18 0 4 6 4 18 C4 30 20 34 32 30 C42 26 42 10 30 6 C26 4.6 22 4.4 19 5' }));
  return h('span', { class: 'n circled', title: label }, text, svg, h('span', { class: 'sr-only' }, ` (${label})`));
}
