import { h } from '../core/dom';

export function atelierPage(): HTMLElement {
  return h('div', { class: 'sec' }, h('h1', {}, 'Atelier'), h('p', {}, 'În lucru.'));
}
