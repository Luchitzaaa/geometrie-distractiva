// Ajutoare mici pentru DOM, ca să nu avem nevoie de framework.
import { expandShapes } from './shapes';

type Attrs = Record<string, string | number | boolean | undefined | null | EventListener>;
export type Child = Node | string | number | null | undefined | false;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Child | Child[])[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'html') el.innerHTML = String(v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  return el;
}

/** Element cu HTML din conținutul nostru (texte scrise de noi, niciodată de utilizator). */
export function rich<K extends keyof HTMLElementTagNameMap>(tag: K, html: string, cls?: string): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  el.innerHTML = expandShapes(html);
  return el;
}

export function clear(el: Element): void {
  while (el.firstChild) el.removeChild(el.firstChild);
}

/**
 * Schimbă conținutul unei cutii fără să mute pagina de sub ochii elevului. Conținutul nou se pune
 * dintr-o singură mișcare (o cutie golită, chiar și o clipă, face browserul să deruleze), iar dacă
 * browserul tot a mișcat pagina, o punem la loc.
 */
export function replaceInPlace(box: Element, ...nodes: (Node | string)[]): void {
  const top = box.getBoundingClientRect().top;
  box.replaceChildren(...nodes);
  const moved = box.getBoundingClientRect().top - top;
  if (Math.abs(moved) > 0.5) window.scrollBy({ top: moved, behavior: 'instant' });
}

let uid = 0;
export const nextId = (prefix = 'id'): string => `${prefix}-${++uid}`;
