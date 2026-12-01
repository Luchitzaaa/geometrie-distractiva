import { cuNumar } from '../core/format';
// Dicționarul: toți termenii din glosar, căutabili (și fără diacritice), cu legături spre lecții.
import { h } from '../core/dom';
import { allGlossary, type GlossEntry } from '../core/glossary';
import { openExplain } from '../core/explain';
import { href } from '../core/router';
import { findMeta as findChapter } from '../chapters/catalog';

/**
 * Eticheta unei legături spre lecție. Când titlul lecției începe cu numele capitolului
 * („Trapezul isoscel: diagonalele” în capitolul „Trapezul”), capitolul nu se mai repetă în față.
 */
export const sourceLabel = (chapter: string, lesson: string): string => (lesson.startsWith(`${chapter} `) || lesson.startsWith(`${chapter}:`) ? lesson : `${chapter}: ${lesson}`);

/** Pentru căutare: litere mici, fără diacritice („baza mica” găsește „baza mică”). */
export const fold = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/<[^>]+>/g, ' ');

export function matches(e: GlossEntry, q: string): boolean {
  const k = fold(q.trim());
  if (!k) return true;
  return [e.title, ...(e.aliases ?? []), e.short].some((x) => fold(x).includes(k));
}

export function dictionarPage(): HTMLElement {
  const all = allGlossary();
  const list = h('ul', { class: 'dict' });
  const count = h('p', { class: 'hand-note', 'aria-live': 'polite' });
  const render = (q: string) => {
    const shown = all.filter((e) => matches(e, q));
    list.replaceChildren(
      ...shown.map((e) => {
        const term = h('button', { type: 'button', class: 'gl dict-term' }, e.title);
        term.addEventListener('click', () => openExplain(e, term));
        const where = (e.see ?? [])
          .map((s) => {
            const c = findChapter(s.chapter);
            const l = c?.lessons.find((x) => x.id === s.lesson);
            return c && l ? h('a', { href: href.lesson(c.id, l.id) }, sourceLabel(c.title, l.title)) : null;
          })
          .filter((x): x is HTMLAnchorElement => !!x);
        const short = h('p', { class: 'dict-short' });
        short.innerHTML = e.short;
        return h('li', {}, term, short, where.length ? h('p', { class: 'dict-where' }, ...where.flatMap((a, i) => (i ? [' · ', a] : [a]))) : null);
      }),
    );
    count.textContent = shown.length === all.length ? cuNumar(all.length, 'termeni') : shown.length ? `${shown.length} din ${cuNumar(all.length, 'termeni')}` : 'Niciun termen nu se potrivește.';
  };
  const search = h('input', { type: 'search', class: 'dict-search', placeholder: 'caută un termen', 'aria-label': 'caută un termen în dicționar' });
  search.addEventListener('input', () => render(search.value));
  render('');
  return h(
    'div',
    { class: 'home' },
    h('section', {}, h('h1', {}, 'Dicționar'), h('p', {}, 'Toți termenii din lecții. Apasă pe un termen ca să vezi explicația întreagă.'), search, count, list),
    h('aside', { class: 'side-note' }, h('p', {}, 'Poți căuta și fără diacritice: „baza mica” găsește „baza mică”.')),
  );
}
