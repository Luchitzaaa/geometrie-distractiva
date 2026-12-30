// Iconițele uneltelor și desenele mici din meniul „Construiește”.
import { s } from '../core/svg';

const icon = (paths: string[], dots: [number, number][] = [], cls = 'at-ico'): SVGSVGElement =>
  s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: cls }, ...paths.map((d) => s('path', { d, class: 'ico' })), ...dots.map(([cx, cy]) => s('circle', { cx, cy, r: 2, class: 'ico-dot' })));

export const ICONS = {
  back: () => icon(['M14 5 7 12l7 7']),
  undo: () => icon(['M9 5 4 10l5 5', 'M4 10h9.5a5 5 0 0 1 0 10H8']),
  redo: () => icon(['M15 5l5 5-5 5', 'M20 10h-9.5a5 5 0 0 0 0 10H16']),
  menu: () => icon(['M4 7h16', 'M4 12h16', 'M4 17h16']),
  line: () => icon(['M5 19 19 5'], [[5, 19], [19, 5]]),
  circle: () => icon(['M12 4a8 8 0 1 0 .1 0', 'M12 12h8'], [[12, 12]]),
  angle: () => icon(['M20 19H4L16 5', 'M12 19a8 8 0 0 0-3-6']),
  build: () => icon(['M3 19h18', 'M12 19V4', 'M12 14h5v5']),
  move: () => icon(['M12 3v18M3 12h18', 'M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3']),
  erase: () => icon(['M4 16 14 6l6 6-8 8H8z', 'M9 11l6 6', 'M12 20h8']),
} as const;

export const BUILD_ICONS = {
  mid: () => icon(['M3 17 21 7', 'M7 13l2 3M15 9l2 3'], [[3, 17], [12, 12], [21, 7]], 'at-mini'),
  parallel: () => icon(['M3 9 19 3', 'M5 20 21 14'], [[12, 17]], 'at-mini'),
  perp: () => icon(['M3 19h18', 'M12 19V4', 'M12 15h4v4'], [[12, 4]], 'at-mini'),
} as const;
