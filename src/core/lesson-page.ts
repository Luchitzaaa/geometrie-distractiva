// Pagina unei lecții, asamblată din definiția ei. Același șablon pentru orice capitol.
import { h, rich } from './dom';
import { renderProof } from './stepper';
import { withReplay } from './choreo';
import { renderQuiz, renderExercise, practiceItem } from './quiz-ui';
import { renderExam, renderSchoolProof } from './exam-ui';
import { href } from './router';
import * as progress from './progress';
import { mistakes } from './mistakes';
import type { Chapter, LessonDef, SectionKey, QuestionGen } from './types';

const TITLES: Record<SectionKey, string> = {
  statement: 'Ce spune regula',
  explore: 'Încearcă pe orice trapez',
  proof: 'De ce e adevărat',
  example: 'Problemă rezolvată',
  pitfalls: 'Greșeli frecvente',
  exercises: 'Exerciții',
  quiz: 'Verifică-te',
};

export function renderLesson(chapter: Chapter, lesson: LessonDef): HTMLElement {
  progress.markSeen(chapter.id, lesson.id);
  const idx = chapter.lessons.indexOf(lesson);
  const art = h('article', { class: `lesson lesson-${lesson.kind}` });

  art.appendChild(
    h(
      'header',
      { class: 'lesson-head' },
      h('p', { class: 'crumbs' }, h('a', { href: href.chapter(chapter.id) }, chapter.title), ` · lecția ${idx}`),
      h('h1', {}, lesson.title),
      lesson.scope ? h('p', { class: 'scope' }, lesson.scope) : null,
    ),
  );

  let n = 0;
  const section = (key: SectionKey | null, title: string, body: Node[]): HTMLElement => {
    n++;
    const sec = h(
      'section',
      { class: `sec sec-${key ?? 'extra'}`, id: key ?? `extra-${n}` },
      h('h2', {}, h('span', { class: 'sec-n' }, `${n}.`), ' ', title),
      ...body,
    );
    const note = key ? lesson.margin?.[key] : undefined;
    if (note) sec.appendChild(rich('aside', note, 'note'));
    art.appendChild(sec);
    return sec;
  };

  // 1. Enunț
  const statementBody: Node[] = [rich('div', lesson.statement, 'statement')];
  if (lesson.formula) statementBody.push(rich('div', lesson.formula, 'formula'));
  section('statement', lesson.kind === 'intro' ? 'Pe scurt' : TITLES.statement, statementBody);

  // 2. Desen interactiv
  if (lesson.explore) {
    const host = h('div', { class: 'explore' });
    const title = lesson.explore.title ?? (lesson.kind === 'intro' ? 'Trage de colțuri' : TITLES.explore);
    section('explore', title, [rich('p', lesson.explore.intro), host]);
    lesson.explore.mount(host);
  }

  // 3. Demonstrație
  if (lesson.proof) {
    const host = h('div', {});
    // Desenul e pus imediat (pagina nu mai sare), dar animația pornește abia când ajunge pe ecran.
    const animated = renderProof(lesson.proof, { lazy: true, onFinish: () => progress.markProof(chapter.id, lesson.id) });
    if (lesson.schoolProofs?.length) {
      // Două feluri de a citi aceeași demonstrație: animată sau scrisă ca în caiet.
      const written = h('div', { class: 'school-proofs', hidden: true }, ...lesson.schoolProofs.map(renderSchoolProof));
      const tabs = h('div', { class: 'kind-switch', role: 'group', 'aria-label': 'cum vrei demonstrația' });
      for (const [label, show] of [['Animată', animated], ['Ca în caiet', written]] as const) {
        const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(show === animated) }, label);
        b.addEventListener('click', () => {
          animated.hidden = show !== animated;
          written.hidden = show !== written;
          tabs.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        });
        tabs.appendChild(b);
      }
      host.append(tabs, animated, written);
    } else host.appendChild(animated);
    section('proof', TITLES.proof, [host]);
  }

  // 4. Exemplu rezolvat
  if (lesson.example) {
    const ex = lesson.example;
    const fig = h('div', { class: 'example-fig' });
    const steps = h('ol', { class: 'solution' }, ...ex.steps.map((s) => rich('li', s)));
    section('example', TITLES.example, [
      rich('div', ex.problem, 'problem'),
      fig,
      h('p', { class: 'sol-label' }, 'Rezolvare'),
      steps,
      rich('p', ex.answer, 'answer-line'),
    ]);
    // schița se trasează singură când intră în ecran (vezi sketch)
    if (ex.figure) fig.appendChild(withReplay(ex.figure()));
  }

  // Secțiuni speciale ale lecției
  for (const extra of lesson.extra ?? []) {
    const host = h('div', {});
    section(null, extra.title, [host]);
    extra.mount(host);
  }

  // 5. Greșeli frecvente
  if (lesson.pitfalls?.length) {
    section('pitfalls', TITLES.pitfalls, [
      h(
        'ul',
        { class: 'pitfalls' },
        ...lesson.pitfalls.map((p) =>
          h(
            'li',
            {},
            h('p', { class: 'pit-wrong' }, rich('s', p.wrong)),
            rich('p', p.right, 'pit-right'),
            rich('p', p.why, 'pit-why'),
          ),
        ),
      ),
    ]);
  }

  // 6. Exerciții cu indicii
  if (lesson.exercises?.length) {
    const box = h('div', { class: 'exercises' });
    lesson.exercises.forEach((g, i) =>
      box.appendChild(
        renderExercise(g, i + 1, () => progress.markExercise(chapter.id, lesson.id, g.id), (what) => mistakes.record(chapter.id, lesson.id, g.id, what)),
      ),
    );
    section('exercises', TITLES.exercises, [
      h('p', { class: 'muted' }, 'Indiciile apar câte unul. Încearcă întâi fără ele.'),
      box,
    ]);
  }

  // Antrenament în plus
  const pr = lesson.practice;
  const practiceList = (gens: QuestionGen[] | undefined, title: string, note: string) => {
    if (!gens?.length) return;
    const box = h('div', { class: 'practice' });
    gens.forEach((g, i) =>
      box.appendChild(
        practiceItem(g, i + 1, (first, what) => {
          progress.recordPractice(chapter.id, lesson.id, g.id, first);
          if (!first) mistakes.record(chapter.id, lesson.id, g.id, what ?? 'Greșit din prima.');
        }),
      ),
    );
    section(null, title, [h('p', { class: 'muted' }, note), box]);
  };
  practiceList(pr?.findError, 'Găsește greșeala', 'Fiecare rezolvare are un singur pas greșit. Atinge-l, apoi spune de ce e greșit.');
  practiceList(pr?.multi, 'Probleme în mai mulți pași', 'Rezolvă punctele pe rând: fiecare folosește ce ai aflat înainte.');
  practiceList(pr?.draw, 'Fără desen dat', 'Desenul îl faci tu, în atelier. Abia apoi calculezi.');
  if (pr?.exam?.length) {
    const box = h('div', { class: 'practice' });
    pr.exam.forEach((g, i) => box.appendChild(renderExam(g, i + 1, (got, total) => progress.recordExam(chapter.id, lesson.id, g.id, got / total))));
    section(null, 'Ca la Evaluarea Națională', [box]);
  }

  // 7. Mini-quiz
  if (lesson.quiz?.length) {
    section('quiz', TITLES.quiz, [
      renderQuiz(lesson.quiz, {
        onScore: (sc) => progress.recordQuiz(chapter.id, lesson.id, sc),
        onWrong: (g, what) => mistakes.record(chapter.id, lesson.id, g.id, what),
      }),
    ]);
  }

  // Navigare între lecții
  const prev = chapter.lessons[idx - 1];
  const next = chapter.lessons[idx + 1];
  art.appendChild(
    h(
      'nav',
      { class: 'pager' },
      prev ? h('a', { href: href.lesson(chapter.id, prev.id), class: 'pager-prev' }, `← ${prev.title}`) : h('span', {}),
      next
        ? h('a', { href: href.lesson(chapter.id, next.id), class: 'pager-next' }, `${next.title} →`)
        : h('a', { href: href.test(chapter.id), class: 'pager-next' }, 'Testul capitolului →'),
    ),
  );
  return art;
}
