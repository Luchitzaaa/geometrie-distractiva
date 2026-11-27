// Paginile care nu sunt lecții: cuprinsul, pagina capitolului, testul capitolului.
import { h } from '../core/dom';
import { href } from '../core/router';
import { renderQuiz } from '../core/quiz-ui';
import * as progress from '../core/progress';
import { chapters } from '../chapters/registry';
import type { Chapter, LessonDef } from '../core/types';

function lessonPct(c: Chapter, l: LessonDef): number {
  return progress.lessonScore(progress.getLesson(c.id, l.id), l.exercises?.length ?? 0, !!l.proof, l.kind === 'intro');
}

export function chapterPct(c: Chapter): number {
  if (!c.lessons.length) return 0;
  const parts = c.lessons.map((l) => lessonPct(c, l));
  const test = progress.getTest(c.id) ?? 0;
  // Testul cântărește cât două lecții.
  return (parts.reduce((s, x) => s + x, 0) + 2 * test) / (parts.length + 2);
}

const pctText = (p: number): string => (p <= 0 ? '' : p >= 0.999 ? 'gata' : `${Math.round(p * 100)}%`);

function bar(p: number): HTMLElement {
  return h('div', { class: 'progress-line', role: 'img', 'aria-label': `progres ${Math.round(p * 100)}%` }, h('span', { style: `width:${Math.round(p * 100)}%` }));
}

export function homePage(): HTMLElement {
  const list = h('ol', { class: 'toc' });
  chapters.forEach((c, i) => {
    const p = c.ready ? chapterPct(c) : 0;
    list.appendChild(
      h(
        'li',
        {},
        h('span', { class: 'n' }, `${i + 1}`),
        h(
          'span',
          { class: 't' },
          c.ready ? h('a', { href: href.chapter(c.id) }, c.title) : h('span', { class: 'soon' }, c.title),
          c.ready ? h('span', { class: 'd' }, c.blurb) : null,
        ),
        h('span', { class: c.ready && p >= 0.999 ? 'p done' : 'p' }, c.ready ? pctText(p) : 'în curând'),
      ),
    );
  });
  return h(
    'div',
    { class: 'home' },
    h(
      'section',
      {},
      h('h1', {}, 'Geometrie, pe înțeles'),
      h('p', {}, 'Fiecare regulă are un desen pe care îl poți trage cu degetul. Problemele primesc alte numere la fiecare încercare.'),
      list,
      h('p', { style: 'margin-top:1.5rem' }, h('a', { href: href.atelier() }, 'Atelierul de desen'), ': construiește singur o figură și măsoar-o.'),
    ),
    h(
      'aside',
      { class: 'side-note' },
      h('p', {}, 'Începe cu trapezul. Celelalte capitole apar pe rând.'),
      h('p', {}, 'Progresul se salvează doar pe telefonul tău. Nu ai nevoie de cont.'),
      h('p', { class: 'red' }, 'Fă întâi desenul, apoi calculul.'),
    ),
  );
}

export function chapterPage(c: Chapter): HTMLElement {
  const list = h('ol', { class: 'toc' });
  c.lessons.forEach((l, i) => {
    const p = lessonPct(c, l);
    const started = !!progress.getLesson(c.id, l.id).seen;
    list.appendChild(
      h(
        'li',
        {},
        h('span', { class: 'n' }, `${i}`),
        h('span', { class: 't' }, h('a', { href: href.lesson(c.id, l.id) }, l.title), h('span', { class: 'd' }, l.short)),
        h('span', { class: p >= 0.999 ? 'p done' : 'p' }, p > 0 ? pctText(p) : started ? 'început' : ''),
      ),
    );
  });
  const test = progress.getTest(c.id);
  const p = chapterPct(c);
  return h(
    'div',
    { class: 'home' },
    h(
      'section',
      {},
      h('header', { class: 'chapter-head' }, h('p', { class: 'crumbs' }, c.grade), h('h1', {}, c.title), h('p', {}, c.blurb), bar(p)),
      list,
      h(
        'div',
        { class: 'chapter-actions' },
        h('a', { class: 'btn btn-main', href: href.lesson(c.id, c.lessons[0].id) }, p > 0 ? 'Continuă' : 'Începe cu prima lecție'),
        h('a', { class: 'btn', href: href.test(c.id) }, test !== undefined ? `Testul capitolului (cel mai bun: ${Math.round(test * 100)}%)` : 'Testul capitolului'),
      ),
    ),
    h(
      'aside',
      { class: 'side-note' },
      h('p', {}, 'Lecțiile 1-4 merg la orice trapez.'),
      h('p', { class: 'red' }, 'Lecțiile 5-7 merg doar la trapezul isoscel. Verifică asta în enunț.'),
      h('p', {}, 'Lecția 0 e doar vocabularul. Dacă îl știi, sari peste ea.'),
    ),
  );
}

export function testPage(c: Chapter): HTMLElement {
  const gens = c.test ?? [];
  return h(
    'div',
    {},
    h(
      'header',
      { class: 'chapter-head' },
      h('p', { class: 'crumbs' }, h('a', { href: href.chapter(c.id) }, c.title), ' · test'),
      h('h1', {}, 'Testul capitolului'),
      h('p', {}, '10 întrebări din toate lecțiile, cu alte numere la fiecare încercare. Contează răspunsul dat din prima.'),
    ),
    h('div', { class: 'sec' }, renderQuiz(gens, { count: 10, onScore: (s) => progress.recordTest(c.id, s) })),
  );
}

export function notFoundPage(): HTMLElement {
  return h('div', { class: 'sec' }, h('h1', {}, 'Pagina asta nu există'), h('p', {}, h('a', { href: href.home() }, 'Înapoi la cuprins')));
}
