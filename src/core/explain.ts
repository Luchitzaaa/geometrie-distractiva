// Panoul „apasă ca să afli”: pe telefon o foaie care urcă de jos, pe ecran lat o notă pe marginea caietului.
// Se închide cu Esc, cu apăsare în afara lui sau cu butonul „închide”. Focusul revine pe ce ai apăsat.
import { h, rich } from './dom';
import { reducedMotion } from './motion';
import { glossEntry, type Explanation } from './glossary';
import { href } from './router';
import { s } from './svg';

const WIDE = '(min-width: 900px)';

/**
 * Cum aflăm titlul unei lecții pentru „Apare în”. Îl dă main.ts, ca nucleul să nu importe lista capitolelor
 * (lecțiile importă nucleul, iar invers ar ieși un import circular).
 */
let lessonTitle: (chapter: string, lesson: string) => string | undefined = () => undefined;
export function setLessonTitles(fn: (chapter: string, lesson: string) => string | undefined): void {
  lessonTitle = fn;
}
let panel: HTMLElement | null = null;
let opener: Element | null = null;
/** Panoul s-a deschis singur, la hover. Pe el nu mutăm focusul și nu-l întoarcem la închidere. */
let byHover = false;
let openTimer: number | undefined;
let closeTimer: number | undefined;
/** Mica întârziere la deschidere (să nu se deschidă când treci cu mouse-ul) și la închidere (să nu clipească). */
export const HOVER_OPEN_MS = 150;
export const HOVER_CLOSE_MS = 280;

const isOpen = () => !!panel && !panel.hidden;

function build(): HTMLElement {
  const el = h('aside', { class: 'xp-panel', role: 'dialog', 'aria-modal': 'false', hidden: true, 'aria-labelledby': 'xp-title' });
  // cât timp cursorul e pe panou, rămâne deschis; la plecare se închide cu întârziere
  el.addEventListener('pointerenter', (e) => {
    if ((e as PointerEvent).pointerType === 'mouse') cancelClose();
  });
  el.addEventListener('pointerleave', (e) => {
    if ((e as PointerEvent).pointerType === 'mouse' && byHover) scheduleClose();
  });
  document.body.appendChild(el);
  return el;
}

/** Închide panoul și întoarce focusul pe elementul de pe care s-a deschis. */
export function closeExplain(): void {
  if (!panel || panel.hidden) return;
  const p = panel;
  const done = () => {
    p.hidden = true;
    p.classList.remove('closing');
  };
  if (reducedMotion()) done();
  else {
    p.classList.add('closing');
    setTimeout(done, 140);
  }
  document.querySelectorAll('.xp-active').forEach((x) => x.classList.remove('xp-active'));
  if (!byHover && (opener instanceof HTMLElement || opener instanceof SVGElement)) (opener as HTMLElement).focus({ preventScroll: true });
  opener = null;
  byHover = false;
}

const cancelClose = () => window.clearTimeout(closeTimer);
const scheduleClose = () => {
  window.clearTimeout(closeTimer);
  closeTimer = window.setTimeout(() => {
    if (byHover) closeExplain();
  }, HOVER_CLOSE_MS);
};

/** Deschide explicația lângă elementul apăsat. */
export function openExplain(exp: Explanation, anchor: Element, opts: { hover?: boolean } = {}): void {
  panel ??= build();
  byHover = !!opts.hover;
  cancelClose();
  document.querySelectorAll('.xp-active').forEach((x) => x.classList.remove('xp-active'));
  anchor.classList.add('xp-active');
  opener = anchor;
  const layers: [string, string | undefined][] = [
    ['Pe larg', exp.long],
    ['De ce e adevărat', exp.why],
    ['Nu am înțeles', exp.alt],
  ];
  const extra = h('div', { class: 'xp-extra' });
  const tabs = h('div', { class: 'xp-tabs', role: 'group', 'aria-label': 'mai multe explicații' });
  for (const [label, html] of layers) {
    if (!html) continue;
    const b = h('button', { type: 'button', class: 'linkish', 'aria-expanded': 'false' }, label);
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      tabs.querySelectorAll('button').forEach((x) => x.setAttribute('aria-expanded', 'false'));
      extra.replaceChildren();
      if (!open) {
        b.setAttribute('aria-expanded', 'true');
        extra.append(h('p', { class: 'xp-layer' }, label), rich('div', html, 'xp-body'));
      }
    });
    tabs.appendChild(b);
  }
  const links = (exp.see ?? [])
    .map((s) => {
      const t = lessonTitle(s.chapter, s.lesson);
      return t ? h('a', { href: href.lesson(s.chapter, s.lesson) }, t) : null;
    })
    .filter((x): x is HTMLAnchorElement => !!x);
  // X încercuit, desenat ca un semn de caiet; textul lipsește, deci eticheta vine din aria-label
  const xIcon = s('svg', { viewBox: '0 0 24 24', class: 'xp-x', 'aria-hidden': 'true', focusable: 'false' }, s('circle', { cx: 12, cy: 12, r: 10 }), s('path', { d: 'M8 8 L16 16 M16 8 L8 16' }));
  const close = h('button', { type: 'button', class: 'xp-close', 'aria-label': 'Închide' }, xIcon);
  close.addEventListener('click', closeExplain);
  panel.replaceChildren(
    h('div', { class: 'xp-head' }, h('p', { class: 'xp-title', id: 'xp-title', tabindex: -1 }, exp.title), close),
    exp.live ? rich('p', exp.live, 'xp-live') : '',
    rich('div', exp.short, 'xp-short'),
    tabs.childElementCount ? tabs : '',
    extra,
    links.length ? h('p', { class: 'xp-see' }, 'Apare în: ', ...links.flatMap((a, i) => (i ? [', ', a] : [a]))) : '',
    h('p', { class: 'xp-see' }, h('a', { href: href.dictionar() }, 'toți termenii, în Dicționar')),
  );
  panel.hidden = false;
  panel.classList.toggle('as-note', matchMedia(WIDE).matches);
  place(anchor);
  if (!opts.hover) (panel.querySelector('.xp-title') as HTMLElement).focus({ preventScroll: true });
}

/** Pe ecran lat, nota stă pe margine, la înălțimea elementului apăsat. Pe telefon, foaia e jos. */
function place(anchor: Element): void {
  if (!panel) return;
  if (!panel.classList.contains('as-note')) {
    panel.style.top = '';
    panel.style.left = '';
    // pe telefon foaia stă jos: dacă ar acoperi ce ai apăsat, derulăm pagina puțin, ca să se vadă amândouă
    const r = anchor.getBoundingClientRect();
    const sheetTop = window.innerHeight - Math.min(panel.offsetHeight || window.innerHeight * 0.4, window.innerHeight * 0.7);
    if (r.bottom > sheetTop - 12) window.scrollBy({ top: r.bottom - sheetTop + 24, behavior: reducedMotion() ? 'auto' : 'smooth' });
    return;
  }
  const r = anchor.getBoundingClientRect();
  const main = (anchor.closest('.lesson, main') ?? document.body).getBoundingClientRect();
  const w = panel.offsetWidth || 300;
  const left = Math.min(main.right - w, document.documentElement.clientWidth - w - 16);
  panel.style.left = `${Math.max(16, left + window.scrollX)}px`;
  panel.style.top = `${r.top + window.scrollY - 8}px`;
}

/** Aprinde pe rând, în aceeași lecție, toate elementele cu același simbol (din formulă și din desen). */
export function highlightSym(symName: string, from: Element): void {
  const scope = from.closest('.lesson') ?? document;
  const els = scope.querySelectorAll(`[data-sym="${CSS.escape(symName)}"]`);
  els.forEach((el) => {
    el.classList.remove('sym-hi');
    // forțăm reluarea animației
    void (el as HTMLElement).getBoundingClientRect();
    el.classList.add('sym-hi');
  });
  setTimeout(() => els.forEach((el) => el.classList.remove('sym-hi')), 1800);
}

/**
 * Face un element (de exemplu un punct sau un segment din desen) apăsabil, cu explicația calculată
 * în clipa apăsării, ca valorile să fie cele de acum.
 */
export function explainable(el: Element, label: string, get: () => Explanation, symName?: string): void {
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.setAttribute('aria-label', label);
  el.classList.add('xp');
  if (symName) el.setAttribute('data-sym', symName);
  const fire = () => {
    window.clearTimeout(openTimer);
    if (symName) highlightSym(symName, el);
    openExplain(get(), el);
  };
  el.addEventListener('click', fire);
  // mouse: explicația apare la hover, fără click; deget: ca până acum, la atingere
  el.addEventListener('pointerenter', (e) => {
    if ((e as PointerEvent).pointerType !== 'mouse') return;
    cancelClose();
    window.clearTimeout(openTimer);
    openTimer = window.setTimeout(() => openExplain(get(), el, { hover: true }), HOVER_OPEN_MS);
  });
  el.addEventListener('pointerleave', (e) => {
    if ((e as PointerEvent).pointerType !== 'mouse') return;
    window.clearTimeout(openTimer);
    if (byHover && opener === el) scheduleClose();
  });
  el.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === 'Enter' || k === ' ') {
      e.preventDefault();
      fire();
    }
  });
}

let installed = false;

/** Ascultătorii globali: termenii din texte (data-g, data-sym), Esc, apăsarea în afara panoului. */
export function installExplain(): void {
  if (installed) return;
  installed = true;
  document.addEventListener('click', (e) => {
    const t = (e.target as Element).closest?.('[data-g], [data-sym]');
    if (!t || t.classList.contains('xp')) return;
    const symName = t.getAttribute('data-sym');
    if (symName) highlightSym(symName, t);
    const id = t.getAttribute('data-g');
    if (!id) return;
    const entry = glossEntry(id);
    if (entry) openExplain(entry, t);
  });
  document.addEventListener('pointerdown', (e) => {
    if (!isOpen() || !panel) return;
    const t = e.target as Element;
    if (panel.contains(t) || t.closest?.('[data-g], [data-sym], .xp')) return;
    closeExplain();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) closeExplain();
  });
  window.addEventListener('hashchange', closeExplain);
  window.addEventListener('resize', () => {
    if (isOpen() && panel && opener) {
      panel.classList.toggle('as-note', matchMedia(WIDE).matches);
      place(opener);
    }
  });
}
