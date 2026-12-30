import './styles/main.css';
import { onRoute, type Route } from './core/router';
import { clear, h } from './core/dom';
import { renderLesson } from './core/lesson-page';
import { eraseStudentData } from './core/local-data';
import { findChapter, loadAll, loadChapter, loadGlossaries } from './chapters/loader';
import { lessonTitle } from './chapters/catalog';
import { homePage, chapterPage, testPage, notFoundPage, mistakesPage } from './pages/pages';
import { atelierPage, openAtelierDialog } from './atelier/atelier';
import { fisaPage } from './pages/fisa';
import { progresPage } from './pages/progres';
import { registerDrawPad } from './core/drawpad';
import { dictionarPage } from './pages/dictionar';
import { installExplain, setLessonTitles } from './core/explain';
import { installShapeLinks } from './core/shapes';
import { haptic, hapticMode, hapticsEnabled, setHapticsEnabled } from './core/haptics';

// problemele fără desen deschid atelierul peste lecție
registerDrawPad(openAtelierDialog);
// „apasă ca să afli”: termenii din texte și elementele din desene
installExplain();
installShapeLinks();
setLessonTitles(lessonTitle);
const APP = 'Matematică distractivă';
import { reducedMotion } from './core/motion';

const app = document.getElementById('app')!;

type Page = { el: HTMLElement; title: string; nav: string };

/** Aduce doar codul de care are nevoie pagina: un capitol, toate capitolele sau doar glosarul. */
async function needs(r: Route): Promise<void> {
  if (r.name === 'chapter' || r.name === 'lesson' || r.name === 'test') await loadChapter(r.chapter);
  else if (r.name === 'profesor') teacher = await import('./pages/profesor');
  else if (r.name === 'confidentialitate' || r.name === 'despre') legal = await import('./pages/legal');
  else if (r.name === 'fisa' || r.name === 'progres' || r.name === 'greseli') await loadAll();
  else if (r.name === 'dictionar') await loadGlossaries();
}

/** Pagina profesorului e folosită rar: codul ei se descarcă doar când e deschisă. */
let teacher: typeof import('./pages/profesor') | undefined;
let legal: typeof import('./pages/legal') | undefined;

/** Când codul paginii nu se poate descărca (fără internet, sau o versiune nouă pe server). */
function offlinePage(): Page {
  const retry = h('button', { type: 'button', class: 'btn' }, 'Încearcă din nou');
  retry.addEventListener('click', () => location.reload());
  return { el: h('div', { class: 'sec' }, h('h1', {}, 'Pagina nu s-a putut încărca'), h('p', {}, 'Verifică legătura la internet și încearcă din nou.'), retry), title: APP, nav: '' };
}

function page(r: Route): Page {
  switch (r.name) {
    case 'home':
      return { el: homePage(), title: APP, nav: 'home' };
    case 'dictionar':
      return { el: dictionarPage(), title: `Dicționar · ${APP}`, nav: 'dictionar' };
    case 'atelier':
      // Atelierul are doar ~7 KB comprimat: îl încărcăm direct, ca pagina să nu sară când apare.
      return { el: atelierPage(), title: `Atelier · ${APP}`, nav: 'atelier' };
    case 'fisa':
      return { el: fisaPage(r), title: `Fișă de lucru · ${APP}`, nav: '' };
    case 'profesor':
      return { el: teacher!.profesorPage(), title: `Pentru profesor · ${APP}`, nav: '' };
    case 'confidentialitate':
      return { el: legal!.privacyPage(), title: `Confidențialitate · ${APP}`, nav: '' };
    case 'despre':
      return { el: legal!.aboutPage(), title: `Despre | Termeni și condiții · ${APP}`, nav: '' };
    case 'progres':
      return { el: progresPage(), title: `Progresul · ${APP}`, nav: '' };
    case 'greseli':
      return { el: mistakesPage(), title: `Caietul de greșeli · ${APP}`, nav: 'greseli' };
    case 'chapter': {
      const c = findChapter(r.chapter);
      if (!c?.ready) break;
      return { el: chapterPage(c), title: `${c.title} · ${APP}`, nav: '' };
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
      return { el: testPage(c, r.seed), title: `Test · ${c.title}`, nav: '' };
    }
  }
  return { el: notFoundPage(), title: `Nu există · ${APP}`, nav: '' };
}

// Instalarea ca aplicație: browserul ne anunță când se poate; până atunci nu arătăm nimic.
type InstallEvent = Event & { prompt: () => Promise<unknown> };
let install: InstallEvent | undefined;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  install = e as InstallEvent;
  document.querySelectorAll<HTMLElement>('.install').forEach((x) => (x.hidden = false));
});

function installButton(): HTMLElement {
  const b = h('button', { type: 'button', class: 'linkish' }, 'instalează aplicația pe acest dispozitiv');
  const box = h('span', { class: 'install', hidden: !install }, ' · ', b);
  b.addEventListener('click', () => {
    void install?.prompt();
    install = undefined;
    box.hidden = true;
  });
  return box;
}

/** „vibrații: pornite/oprite” + „testează”. Pe un telefon fără vibrații spune clar asta, ca să nu pară stricat. */
function hapticToggle(): Node {
  const mode = hapticMode();
  if (mode === 'none') {
    const touch = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0;
    return touch ? h('span', { 'data-haptics-unavailable': '' }, ' · vibrațiile nu merg pe acest telefon') : document.createDocumentFragment();
  }
  const b = h('button', { type: 'button', class: 'linkish', 'data-haptics': '' });
  const paint = (): void => {
    b.textContent = hapticsEnabled() ? 'vibrații: pornite' : 'vibrații: oprite';
  };
  b.addEventListener('click', () => {
    setHapticsEnabled(!hapticsEnabled());
    paint();
    haptic('tap');
  });
  const test = h('button', { type: 'button', class: 'linkish', 'data-haptics-test': '' }, 'testează');
  test.addEventListener('click', () => haptic('complete'));
  paint();
  return h('span', {}, ' · ', b, ' (', test, ')');
}

function footer(): HTMLElement {
  const btn = h('button', { type: 'button', class: 'linkish' }, 'șterge progresul');
  btn.addEventListener('click', () => {
    if (confirm('Ștergi de pe acest dispozitiv progresul, caietul de greșeli și desenul din atelier?')) {
      eraseStudentData();
      location.reload();
    }
  });
  return h(
    'footer',
    { class: 'footer' },
    'Progresul se păstrează doar în acest browser. ',
    h('a', { href: '#/progres' }, 'salvează-l ca fișier'),
    ' · ',
    h('a', { href: '#/profesor' }, 'pentru profesori'),
    ' · ',
    h('a', { href: '#/confidentialitate' }, 'confidențialitate'),
    ' · ',
    h('a', { href: '#/despre' }, 'despre | termeni și condiții'),
    ' · ',
    btn,
    hapticToggle(),
    installButton(),
  );
}

// Trecerea între pagini: cea veche se estompează (90 ms), cea nouă apare ușor ridicată (150 ms).
let routeToken = 0;
let firstRoute = true;
onRoute(async (r) => {
  const my = ++routeToken;
  let p: Page;
  try {
    await needs(r);
    p = page(r);
  } catch (error) {
    console.error(error);
    p = offlinePage();
  }
  // între timp elevul a plecat în altă parte
  if (my !== routeToken) return;
  const swap = () => {
    clear(app);
    app.append(p.el, footer());
    document.title = p.title;
    document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((a) => {
      if (a.dataset.nav === p.nav) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  };
  if (firstRoute || reducedMotion()) {
    firstRoute = false;
    swap();
    return;
  }
  await app.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: 'ease-in' }).finished.catch(() => undefined);
  if (my !== routeToken) return;
  swap();
  // atelierul e fixed pe tot ecranul: un transform pe #app l-ar muta din loc cât ține animația
  // (ajunge să fie pomenit în animație, chiar și cu „none”)
  const fixed = p.el.classList.contains('atelier');
  app.animate([{ opacity: 0, ...(fixed ? {} : { transform: 'translateY(6px)' }) }, { opacity: 1, ...(fixed ? {} : { transform: 'none' }) }], { duration: 150, easing: 'ease-out' });
});

// Aplicație instalabilă, care merge și offline (doar în build-ul publicat, nu în dezvoltare
// și nu în fișierul unic de trimis, care oricum are totul în el).
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  });
}
