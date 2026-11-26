import './styles/main.css';
import { onRoute, type Route } from './core/router';
import { clear, h } from './core/dom';
import { renderLesson } from './core/lesson-page';
import { resetAll } from './core/progress';
import { findChapter } from './chapters/registry';
import { homePage, chapterPage, testPage, notFoundPage } from './pages/pages';

const app = document.getElementById('app')!;

function page(r: Route): { el: HTMLElement; title: string; nav: string } {
  switch (r.name) {
    case 'home':
      return { el: homePage(), title: 'Caiet de geometrie', nav: 'home' };
    case 'atelier':
      // Atelierul se încarcă separat, ca lecțiile să pornească repede pe telefon.
      {
        const host = h('div', { class: 'atelier-host' }, h('p', { class: 'muted' }, 'Se pregătește atelierul…'));
        import('./atelier/atelier').then((m) => {
          clear(host);
          host.appendChild(m.atelierPage());
        });
        return { el: host, title: 'Atelier · Caiet de geometrie', nav: 'atelier' };
      }
    case 'chapter': {
      const c = findChapter(r.chapter);
      if (!c?.ready) break;
      return { el: chapterPage(c), title: `${c.title} · Caiet de geometrie`, nav: '' };
    }
    case 'lesson': {
      const c = findChapter(r.chapter);
      const l = c?.lessons.find((x) => x.id === r.lesson);
      if (!c || !l) break;
      return { el: renderLesson(c, l), title: `${l.title} · ${c.title}`, nav: '' };
    }
    case 'test': {
      const c = findChapter(r.chapter);
      if (!c?.ready) break;
      return { el: testPage(c), title: `Test · ${c.title}`, nav: '' };
    }
  }
  return { el: notFoundPage(), title: 'Nu există · Caiet de geometrie', nav: '' };
}

function footer(): HTMLElement {
  const btn = h('button', { type: 'button', class: 'linkish' }, 'șterge progresul');
  btn.addEventListener('click', () => {
    if (confirm('Ștergi tot progresul salvat pe acest dispozitiv?')) {
      resetAll();
      location.reload();
    }
  });
  return h('footer', { class: 'footer' }, 'Progresul se păstrează doar în acest browser. ', btn);
}

onRoute((r) => {
  const p = page(r);
  clear(app);
  app.append(p.el, footer());
  document.title = p.title;
  document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((a) => {
    if (a.dataset.nav === p.nav) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
});
