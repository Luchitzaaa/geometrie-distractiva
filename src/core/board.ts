// „Foaia” pe care se desenează o figură: SVG cu pătrățele de caiet și straturi ordonate.
import { s } from './svg';
import { SQUARE } from './format';
import { nextId } from './dom';

export type LayerName = 'grid' | 'fill' | 'aux' | 'main' | 'marks' | 'labels' | 'handles';
const ORDER: LayerName[] = ['grid', 'fill', 'aux', 'main', 'marks', 'labels', 'handles'];

export interface Board {
  svg: SVGSVGElement;
  w: number;
  h: number;
  layer(name: LayerName): SVGGElement;
}

export function board(w: number, h: number, opts: { label?: string; cls?: string; grid?: boolean } = {}): Board {
  const svg = s('svg', {
    viewBox: `0 0 ${w} ${h}`,
    class: `board ${opts.cls ?? ''}`.trim(),
    role: 'img',
    'aria-label': opts.label ?? 'desen',
  });
  const layers = new Map<LayerName, SVGGElement>();
  if (opts.grid !== false) {
    const id = nextId('sq');
    const pattern = s(
      'pattern',
      { id, width: SQUARE, height: SQUARE, patternUnits: 'userSpaceOnUse' },
      s('path', { d: `M${SQUARE} 0 L0 0 0 ${SQUARE}`, class: 'grid-line' }),
    );
    svg.appendChild(s('defs', {}, pattern));
    svg.appendChild(s('rect', { x: 0, y: 0, width: w, height: h, fill: `url(#${id})`, class: 'grid-bg' }));
  }
  for (const name of ORDER) {
    const g = s('g', { class: `layer-${name}` });
    layers.set(name, g);
    svg.appendChild(g);
  }
  return { svg, w, h, layer: (n) => layers.get(n)! };
}
