// Paginile care nu sunt lecții: cuprinsul, pagina capitolului, testul capitolului, caietul de greșeli.
// Progresul apare ca note de margine scrise de mână (bife, cercuri), nu ca bare.
import { h, clear } from '../core/dom';
import { href, absolute } from '../core/router';
import { renderQuiz, renderQuestion } from '../core/quiz-ui';
import { makeRng, freshSeed } from '../core/rng';
import * as progress from '../core/progress';
import { mistakes, type MistakeEntry } from '../core/mistakes';
import { doneMark, circled } from '../core/marks';
import { centerBadge } from '../core/center';
import { findGen, lessonOfGen } from '../chapters/loader';
import { CATALOG, lessonTitle as titleOf, toLessonMeta, type ChapterMeta, type LessonMeta } from '../chapters/catalog';
import type { Chapter, LessonDef } from '../core/types';

const isMeta = (l: LessonDef | LessonMeta): l is LessonMeta => typeof l.proof === 'boolean';

function lessonPct(c: { id: string }, lesson: LessonDef | LessonMeta): number {
  const l = isMeta(lesson) ? lesson : toLessonMeta(lesson);
  return progress.lessonScore(progress.getLesson(c.id, l.id), l.exercises, l.proof, l.kind === 'intro' && !l.quiz);
}

/** Starea unei lecții, pentru nota de pe margine. */
export function lessonState(c: { id: string }, l: LessonDef | LessonMeta): 'gata' | 'de refăcut' | 'început' | '' {
  const p = progress.getLesson(c.id, l.id);
  const stuck = mistakes.byLesson(c.id, l.id).some((e) => e.box === 1);
  if (stuck || (p.quiz !== undefined && p.quiz < 0.5)) return 'de refăcut';
  if (lessonPct(c, l) >= 0.999) return 'gata';
  return p.seen ? 'început' : '';
}

export function chapterCounts(c: Chapter | ChapterMeta): { done: number; redo: number; total: number } {
  const st = (c.lessons as (LessonDef | LessonMeta)[]).map((l) => lessonState(c, l));
  return { done: st.filter((x) => x === 'gata').length, redo: st.filter((x) => x === 'de refăcut').length, total: c.lessons.length };
}

/** Nota de pe margine: bifă, „de refăcut” sau „început”, scrise de mână. */
function marginNote(state: string): HTMLElement {
  if (state === 'gata') return h('span', { class: 'p' }, doneMark());
  if (state === 'de refăcut') return h('span', { class: 'p hand-note red' }, 'de refăcut');
  if (state === 'început') return h('span', { class: 'p hand-note' }, 'început');
  return h('span', { class: 'p' });
}

/** Cuprinsul unei materii: capitolele ei, numerotate de la 1. */
function subjectToc(list: ChapterMeta[]): HTMLElement {
  const ol = h('ol', { class: 'toc' });
  fillToc(ol, list);
  return ol;
}

export function homePage(): HTMLElement {
  const geo = CATALOG.filter((c) => (c.subject ?? 'geometrie') === 'geometrie');
  const alg = CATALOG.filter((c) => c.subject === 'algebra');
  const due = mistakes.due().length;
  return h(
    'div',
    { class: 'home' },
    h(
      'section',
      {},
      centerBadge(),
      h('h1', {}, 'Matematică distractivă'),
      h('p', {}, 'Fiecare regulă are un desen pe care îl poți trage cu degetul. Problemele primesc alte numere la fiecare încercare.'),
      h('p', { class: 'hand-note' }, 'Conținuturile urmează programa școlară de matematică pentru clasele a V-a până la a VIII-a (OMEN nr. 3393/28.02.2017). Aplicația nu este un produs oficial.'),
      h('h2', { class: 'toc-head' }, 'Geometrie'),
      subjectToc(geo),
      h('h2', { class: 'toc-head' }, 'Algebră'),
      alg.length ? subjectToc(alg) : h('p', { class: 'hand-note' }, 'Clasa a VII-a: numerele reale, ecuațiile și sistemele, organizarea datelor. În lucru.'),
      h('p', { style: 'margin-top:1.5rem' }, h('a', { href: href.atelier() }, 'Atelierul de desen'), ': construiește singur o figură și vezi mărimile.'),
      h(
        'p',
        {},
        h('a', { href: href.greseli() }, 'Caietul de greșeli'),
        due ? `: ai ${due === 1 ? 'o problemă' : `${due} probleme`} de repetat azi.` : ': problemele greșite revin aici, cu alte numere.',
      ),
      h('p', {}, h('a', { href: href.dictionar() }, 'Dicționarul'), ': toți termenii din lecții, explicați pe înțeles.'),
    ),
    h(
      'aside',
      { class: 'side-note' },
      h('p', {}, 'Capitolele sunt în ordinea din programă. Poți începe cu oricare.'),
      h('p', {}, 'Cuvintele subliniate cu punctișoare se pot apăsa: îți explică ce înseamnă.'),
      h('p', {}, 'Progresul se salvează doar pe dispozitivul tău. Nu ai nevoie de cont.'),
      h('p', { class: 'red' }, 'Fă întâi desenul, apoi calculul.'),
    ),
  );
}

function fillToc(list: HTMLElement, items: ChapterMeta[]): void {
  items.forEach((c, i) => {
    let note: HTMLElement;
    if (!c.ready) note = h('span', { class: 'p' }, 'în curând');
    else {
      const k = chapterCounts(c);
      note =
        k.done === k.total
          ? h('span', { class: 'p' }, doneMark())
          : h('span', { class: 'p hand-note' }, k.done || k.redo ? `${k.done} din ${k.total}` : '');
    }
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
        note,
      ),
    );
  });
}

export function chapterPage(c: Chapter): HTMLElement {
  const list = h('ol', { class: 'toc' });
  // un capitol cu lecție introductivă numerotează de la 0, altfel de la 1
  const first = c.lessons[0]?.kind === 'intro' ? 0 : 1;
  c.lessons.forEach((l, i) => {
    const st = lessonState(c, l);
    list.appendChild(
      h(
        'li',
        { class: st === 'de refăcut' ? 'redo' : '' },
        st === 'de refăcut' ? circled(`${i + first}`) : h('span', { class: 'n' }, `${i + first}`),
        h('span', { class: 't' }, h('a', { href: href.lesson(c.id, l.id) }, l.title), h('span', { class: 'd' }, l.short), l.badge ? h('span', { class: 'badge' }, l.badge) : null),
        marginNote(st),
      ),
    );
  });
  const test = progress.getTest(c.id);
  const k = chapterCounts(c);
  const summary = k.done || k.redo ? `${k.done} din ${k.total} lecții gata${k.redo ? `, ${k.redo} de refăcut` : ''}` : '';
  return h(
    'div',
    { class: 'home' },
    h(
      'section',
      {},
      h('header', { class: 'chapter-head' }, h('p', { class: 'crumbs' }, c.grade), h('h1', {}, c.title), h('p', {}, c.blurb), summary ? h('p', { class: 'hand-note chapter-sum' }, summary) : null),
      list,
      h(
        'div',
        { class: 'chapter-actions' },
        h('a', { class: 'btn btn-main', href: href.lesson(c.id, c.lessons[0].id) }, k.done || k.redo ? 'Continuă' : 'Începe cu prima lecție'),
        h('a', { class: 'btn', href: href.test(c.id) }, test !== undefined ? `Testul capitolului (cel mai bun: ${Math.round(test * 100)}%)` : 'Testul capitolului'),
      ),
    ),
    h(
      'aside',
      { class: 'side-note' },
      ...(c.notes ?? []).map((n) => h('p', { class: n.red ? 'red' : '' }, n.text)),
      h('p', {}, 'Lecțiile încercuite cu roșu au probleme greșite de repetat.'),
    ),
  );
}

export function testPage(c: Chapter, seed?: number): HTMLElement {
  const gens = c.test ?? [];
  // un test cu seed: același pentru toată grupa (profesorul trimite linkul)
  const shared = seed ?? freshSeed();
  const copy = shareLinkButton(href.test(c.id, shared), 'Copiază linkul testului (aceleași întrebări pentru toți)');
  return h(
    'div',
    {},
    h(
      'header',
      { class: 'chapter-head' },
      h('p', { class: 'crumbs' }, h('a', { href: href.chapter(c.id) }, c.title), ' · test'),
      h('h1', {}, 'Testul capitolului'),
      h('p', {}, '10 întrebări din toate lecțiile, cu alte numere la fiecare încercare. Contează răspunsul dat din prima.'),
      seed ? h('p', { class: 'hand-note' }, `Test primit prin link (nr. ${seed}): toată grupa are aceleași întrebări.`) : null,
      h('p', {}, copy),
    ),
    h(
      'div',
      { class: 'sec' },
      renderQuiz(gens, {
        count: 10,
        seed: shared,
        onScore: (s) => progress.recordTest(c.id, s),
        onWrong: (g, what) => {
          const lesson = lessonOfGen(c.id, g.id);
          if (lesson) mistakes.record(c.id, lesson, g.id, what);
        },
      }),
    ),
  );
}

// ——— Caietul de greșeli ———

const BOX_LABEL = ['Cutia 1', 'Cutia 2', 'Cutia 3'];
const BOX_NOTE = ['se repetă azi', 'revine după o zi', 'revine după trei zile'];

function whenText(e: MistakeEntry): string {
  const days = Math.ceil((e.due - Date.now()) / (24 * 60 * 60 * 1000));
  return days <= 0 ? 'azi' : days === 1 ? 'mâine' : `peste ${days} zile`;
}

function lessonTitle(e: MistakeEntry): string {
  return titleOf(e.chapter, e.lesson) ?? e.lesson;
}

export function mistakesPage(): HTMLElement {
  const root = h('div', { class: 'greseli' });
  const draw = () => {
    clear(root);
    const all = mistakes.all();
    const due = mistakes.due();
    root.appendChild(
      h(
        'header',
        { class: 'chapter-head' },
        h('h1', {}, 'Caietul de greșeli'),
        h('p', {}, 'Aici ajunge fiecare problemă greșită din prima. Revine cu alte numere: dacă o rezolvi, urcă o cutie; dacă o greșești, se întoarce în cutia 1. Din cutia 3, rezolvată încă o dată, iese din caiet.'),
      ),
    );
    if (!all.length) {
      root.appendChild(
        h('p', { class: 'side-note' }, mistakes.learned ? `Caietul e gol. Ai scos din el ${mistakes.learned} ${mistakes.learned === 1 ? 'problemă' : 'probleme'}.` : 'Deocamdată n-ai nicio greșeală aici.'),
      );
      return;
    }
    const start = h('button', { type: 'button', class: 'btn btn-main' }, due.length ? `Repetă acum (${due.length})` : 'Nimic de repetat azi');
    start.toggleAttribute('disabled', !due.length);
    start.addEventListener('click', () => session(due));
    root.appendChild(h('div', { class: 'chapter-actions' }, start));

    const boxes = h('div', { class: 'leitner' });
    for (const b of [1, 2, 3] as const) {
      const items = all.filter((e) => e.box === b);
      boxes.appendChild(
        h(
          'section',
          { class: 'box' },
          h('p', { class: 'box-title' }, BOX_LABEL[b - 1], h('span', { class: 'box-note' }, ` · ${BOX_NOTE[b - 1]}`)),
          items.length
            ? h(
                'ul',
                {},
                ...items.map((e) =>
                  h('li', {}, h('span', { class: 'box-lesson' }, lessonTitle(e)), h('span', { class: 'box-what' }, e.what), h('span', { class: 'box-when' }, `${whenText(e)} · greșită de ${e.wrong} ${e.wrong === 1 ? 'dată' : 'ori'}`)),
                ),
              )
            : h('p', { class: 'muted' }, 'gol'),
        ),
      );
    }
    root.appendChild(boxes);
    if (mistakes.learned) root.appendChild(h('p', { class: 'hand-note' }, `Scoase din caiet până acum: ${mistakes.learned}.`));
  };

  /** O sesiune scurtă: problemele de azi, pe rând, cu alte numere. */
  const session = (items: MistakeEntry[]) => {
    clear(root);
    let i = 0;
    let good = 0;
    const box = h('div', { class: 'session' });
    const counter = h('p', { class: 'quiz-status' });
    const next = h('button', { type: 'button', class: 'btn btn-main', hidden: true }, 'Următoarea');
    const show = () => {
      clear(box);
      next.hidden = true;
      if (i >= items.length) {
        counter.textContent = '';
        box.append(
          h('p', {}, `Gata. Din prima: ${good} din ${items.length}.`),
          h('button', { type: 'button', class: 'btn', onclick: draw }, 'Înapoi la caiet'),
        );
        return;
      }
      const e = items[i];
      counter.textContent = `${i + 1} din ${items.length}`;
      const gen = findGen(e.chapter, e.lesson, e.gen);
      if (!gen) {
        // generatorul nu mai există (de ex. după o actualizare): scoatem intrarea
        mistakes.review(e.key, true);
        i++;
        show();
        return;
      }
      const seed = freshSeed();
      box.append(
        h('p', { class: 'hand-note' }, `${lessonTitle(e)}. Data trecută: ${e.what}`),
        renderQuestion(gen.make(makeRng(seed)), seed + 1, (ev) => {
          mistakes.review(e.key, ev.firstTry, ev.mistake);
          if (ev.firstTry) good++;
          next.hidden = false;
          next.textContent = i + 1 < items.length ? 'Următoarea' : 'Termină';
        }),
      );
    };
    next.addEventListener('click', () => {
      i++;
      show();
    });
    root.append(h('header', { class: 'chapter-head' }, h('h1', {}, 'Repetare'), counter), box, h('div', { class: 'chapter-actions' }, next));
    show();
  };

  draw();
  return root;
}

/** Buton care copiază un link complet; dacă clipboardul nu merge, arată linkul ca să fie copiat de mână. */
export function shareLinkButton(hashHref: string, label: string): HTMLElement {
  const box = h('span', { class: 'share-link' });
  const b = h('button', { type: 'button', class: 'linkish' }, label);
  const out = h('span', { class: 'share-out', 'aria-live': 'polite' });
  b.addEventListener('click', async () => {
    const url = absolute(hashHref);
    try {
      await navigator.clipboard.writeText(url);
      out.textContent = ' copiat.';
    } catch {
      out.textContent = ' ' + url;
    }
  });
  box.append(b, out);
  return box;
}

export function notFoundPage(): HTMLElement {
  return h('div', { class: 'sec' }, h('h1', {}, 'Pagina asta nu există'), h('p', {}, h('a', { href: href.home() }, 'Înapoi la cuprins')));
}
