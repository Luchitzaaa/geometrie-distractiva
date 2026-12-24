// Pagina unei lecții, asamblată din definiția ei. Același șablon pentru orice capitol.
import { h, rich, replaceInPlace } from './dom';
import { renderProof } from './stepper';
import { withReplay } from './choreo';
import { renderQuiz, renderExercise, practiceItem } from './quiz-ui';
import { renderExam, renderSchoolProof } from './exam-ui';
import { href } from './router';
import { makeRng, freshSeed } from './rng';
import { num, withUnit } from './format';
import * as progress from './progress';
import { mistakes } from './mistakes';
import type { Chapter, LessonDef, SectionKey, QuestionGen, LessonLink } from './types';
import { openExplain } from './explain';
import { aiHelp } from './ai-help';
import { hasAiHelp } from './flags';
import { mm } from '../math/mathml';
import { findMeta } from '../chapters/catalog';

const TITLES: Record<SectionKey, string> = {
  statement: 'Ce spune regula',
  explore: 'Încearcă pe desen',
  proof: 'Demonstrație',
  example: 'Problemă rezolvată',
  pitfalls: 'Greșeli frecvente',
  exercises: 'Exerciții',
  quiz: 'Verifică-te',
  life: 'Unde apare asta',
  links: 'Legături cu alte lecții',
};

const pitLabel = (text: string) => h('p', { class: 'pit-label' }, text);

/** Butonul mic „de ce?” lângă un pas de rezolvare: deschide regula folosită. */
export function whyButton(why: string, step: number): HTMLButtonElement {
  const b = h('button', { type: 'button', class: 'gl why-btn', 'aria-label': `De ce? Pasul ${step}` }, 'De ce?');
  b.addEventListener('click', () => openExplain({ title: 'De ce?', short: why }, b));
  return b;
}

export function renderLesson(chapter: Chapter, lesson: LessonDef): HTMLElement {
  progress.markSeen(chapter.id, lesson.id);
  const idx = chapter.lessons.indexOf(lesson);
  const art = h('article', { class: `lesson lesson-${lesson.kind}` });

  const lessonNo = chapter.lessons[0].kind === 'intro' ? idx : idx + 1;
  art.appendChild(
    h(
      'header',
      { class: 'lesson-head' },
      h('p', { class: 'crumbs' }, h('a', { href: href.chapter(chapter.id) }, chapter.title), ` · ${lessonNo === 0 ? 'introducere' : `lecția ${lessonNo}`}`),
      h('h1', {}, lesson.title),
      lesson.scope ? h('p', { class: 'scope' }, lesson.scope) : null,
      lesson.badge ? h('p', { class: 'badge' }, lesson.badge) : null,
    ),
  );

  let n = 0;
  /**
   * O secțiune a lecției. Dacă `body` e o funcție, conținutul se construiește abia când secțiunea
   * ajunge aproape de ecran: la deschiderea lecției, telefonul lucrează doar pentru ce se vede.
   */
  const section = (key: SectionKey | null, title: string, body: Node[] | (() => Node[])): HTMLElement => {
    n++;
    const lazy = typeof body === 'function';
    const holder = lazy ? h('div', { class: 'lazy-body' }) : null;
    const sec = h(
      'section',
      { class: `sec sec-${key ?? 'extra'}`, id: key ?? `extra-${n}` },
      h('h2', {}, h('span', { class: 'sec-n' }, `${n}.`), ' ', title),
      ...(lazy ? [holder!] : body),
    );
    if (lazy) {
      const build = () => holder!.replaceWith(...(body as () => Node[])());
      if (typeof IntersectionObserver === 'undefined') build();
      else {
        const io = new IntersectionObserver(
          (entries) => {
            if (!entries.some((e) => e.isIntersecting)) return;
            io.disconnect();
            build();
          },
          { rootMargin: '700px 0px' },
        );
        io.observe(sec);
      }
    }
    const note = key ? lesson.margin?.[key] : undefined;
    if (note) sec.appendChild(rich('aside', note, 'note'));
    art.appendChild(sec);
    return sec;
  };

  // 1. Enunț
  const statementBody: Node[] = [rich('div', lesson.statement, 'statement')];
  if (lesson.formula) statementBody.push(rich('div', lesson.formula, 'formula'));
  // scurtătură pentru cine se blochează de la început
  const withAi = hasAiHelp(chapter.id, lesson.id);
  if (withAi) {
    const toAi = h('button', { type: 'button', class: 'linkish ai-jump' }, 'N-ai înțeles? Întreabă un AI');
    toAi.addEventListener('click', () => {
      const target = art.querySelector('#ai');
      if (target) jumpTo(target);
    });
    statementBody.push(toAi);
  }
  section('statement', lesson.kind === 'intro' ? 'Pe scurt' : TITLES.statement, statementBody);

  // 2. Desen interactiv
  if (lesson.explore) {
    const host = h('div', { class: 'explore' });
    const title = lesson.explore.title ?? (lesson.kind === 'intro' ? 'Trage de colțuri' : TITLES.explore);
    section('explore', title, [rich('p', lesson.explore.intro), host]);
    // desenul se construiește după primul cadru: textul de sus apare pe ecran fără să-l aștepte
    const mount = lesson.explore.mount;
    requestAnimationFrame(() => mount(host));
  }

  // 3. Demonstrație
  if (lesson.proof) {
    const proofDef = lesson.proof;
    section('proof', proofDef.title ?? TITLES.proof, () => {
    const host = h('div', {});
    // Desenul e pus imediat (pagina nu mai sare), dar animația pornește abia când ajunge pe ecran.
    const animated = renderProof(proofDef, { lazy: true, otherLabel: proofDef.otherLabel, onFinish: () => progress.markProof(chapter.id, lesson.id) });
    if (lesson.schoolProofs?.length || proofDef.academic?.length) {
      // Două feluri de a citi aceeași demonstrație: animată sau scrisă ca în caiet, completă (cu ipoteză, concluzie și toți pașii).
      const school = lesson.schoolProofs ?? [];
      const rigorous = proofDef.academic ?? [];
      // varianta riguroasă o înlocuiește pe cea scurtă; ce n-are pereche rămâne
      const complete = rigorous.length ? [...rigorous, ...school.slice(rigorous.length)] : school;
      const written = complete.length ? h('div', { class: 'school-proofs', hidden: true }, ...complete.map(renderSchoolProof)) : null;
      const tabs = h('div', { class: 'kind-switch', role: 'group', 'aria-label': 'cum vrei demonstrația' });
      const kinds: [string, HTMLElement][] = [['Animată', animated]];
      if (written) kinds.push(['Ca în caiet', written]);
      for (const [label, show] of kinds) {
        const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(show === animated) }, label);
        b.addEventListener('click', () => {
          for (const [, el] of kinds) el.hidden = el !== show;
          tabs.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        });
        tabs.appendChild(b);
      }
      host.append(tabs, animated, ...(written ? [written] : []));
    } else host.appendChild(animated);
    return [host];
    });
  }

  // 4. Exemplu rezolvat, plus oricâte altele generate din problemele lecției
  if (lesson.example) {
    const ex = lesson.example;
    const pool = [...(lesson.exercises ?? []), ...(lesson.quiz ?? [])] as QuestionGen[];
    section('example', TITLES.example, () => {
      const box = h('div', { class: 'example-box' });
      const original = (): Node[] => [
        rich('div', ex.problem, 'problem'),
        // schița se trasează singură când intră în ecran (vezi sketch)
        h('div', { class: 'example-fig' }, ex.figure ? withReplay(ex.figure()) : null),
        h('p', { class: 'sol-label' }, 'Rezolvare'),
        h(
          'ol',
          { class: 'solution' },
          ...ex.steps.map((s, i) => {
            const li = rich('li', s);
            const why = ex.why?.[i];
            if (why) li.append(' ', whyButton(why, i + 1));
            return li;
          }),
        ),
        rich('p', ex.answer, 'answer-line'),
      ];
      box.append(...original());
      const controls = h('div', { class: 'example-controls' });
      const more = h('button', { type: 'button', class: 'btn' }, 'Altă problemă rezolvată');
      const back = h('button', { type: 'button', class: 'linkish', hidden: true }, 'înapoi la problema din lecție');
      let count = 0;
      more.addEventListener('click', () => {
        const solved = solvedFrom(pool, freshSeed());
        if (!solved) return;
        count++;
        replaceInPlace(box, h('p', { class: 'hand-note' }, `Problema ${count + 1}, cu alte numere`), ...solved);
        back.hidden = false;
      });
      back.addEventListener('click', () => {
        count = 0;
        replaceInPlace(box, ...original());
        back.hidden = true;
      });
      if (solvedFrom(pool, 1)) controls.append(more, back);
      // butoanele stau deasupra problemei: când ea se schimbă (mai lungă sau mai scurtă), ele nu se mișcă
      return [controls, box];
    });
  }

  // Secțiuni speciale ale lecției
  for (const extra of lesson.extra ?? []) {
    section(null, extra.title, () => {
      const host = h('div', {});
      extra.mount(host);
      return [host];
    });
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
            pitLabel('ce scrie elevul'),
            h('p', { class: 'pit-wrong' }, rich('s', p.wrong)),
            pitLabel('ce e greșit'),
            rich('p', p.why, 'pit-why'),
            pitLabel('cum e corect'),
            rich('p', p.right, 'pit-right'),
          ),
        ),
      ),
    ]);
  }

  // 6. Exerciții cu indicii
  if (lesson.exercises?.length) {
    const gens = lesson.exercises;
    section('exercises', TITLES.exercises, () => {
      const box = h('div', { class: 'exercises' });
      gens.forEach((g, i) =>
        box.appendChild(
          renderExercise(g, i + 1, () => progress.markExercise(chapter.id, lesson.id, g.id), (what) => mistakes.record(chapter.id, lesson.id, g.id, what)),
        ),
      );
      return [h('p', { class: 'muted' }, 'Indiciile apar câte unul. Încearcă întâi fără ele.'), box];
    });
  }

  // Antrenament în plus
  const pr = lesson.practice;
  const practiceList = (gens: QuestionGen[] | undefined, title: string, note: string) => {
    if (!gens?.length) return;
    section(null, title, () => {
      const box = h('div', { class: 'practice' });
      gens.forEach((g, i) =>
        box.appendChild(
          practiceItem(g, i + 1, (first, what) => {
            progress.recordPractice(chapter.id, lesson.id, g.id, first);
            if (!first) mistakes.record(chapter.id, lesson.id, g.id, what ?? 'Greșit din prima.');
          }),
        ),
      );
      return [h('p', { class: 'muted' }, note), box];
    });
  };
  practiceList(pr?.findError, 'Găsește greșeala', 'Fiecare rezolvare are un singur pas greșit. Atinge-l, apoi spune de ce e greșit.');
  practiceList(pr?.multi, 'Probleme în mai mulți pași', 'Rezolvă punctele pe rând: fiecare folosește ce ai aflat înainte.');
  practiceList(pr?.draw, 'Fără desen dat', 'Desenul îl faci tu, în atelier. Abia apoi calculezi.');
  if (pr?.exam?.length) {
    const exams = pr.exam;
    section(null, 'Problemă cu barem', () => {
      const box = h('div', { class: 'practice' });
      exams.forEach((g, i) => box.appendChild(renderExam(g, i + 1, (got, total) => progress.recordExam(chapter.id, lesson.id, g.id, got / total))));
      return [box];
    });
  }

  // 7. Mini-quiz
  if (lesson.quiz?.length) {
    const quiz = lesson.quiz;
    section('quiz', TITLES.quiz, () => [
      renderQuiz(quiz, {
        onScore: (sc) => progress.recordQuiz(chapter.id, lesson.id, sc),
        onWrong: (g, what) => mistakes.record(chapter.id, lesson.id, g.id, what),
      }),
    ]);
  }

  // Ajutor din afara caietului: explicații și întrebări în plus, cu un asistent AI
  if (withAi) {
    const ai = section(null, 'Întreabă un AI', () => aiHelp(chapter, lesson));
    ai.id = 'ai';
    ai.classList.replace('sec-extra', 'sec-ai');
  }

  // 8. Unde apare asta: exemplul din viața reală și, unde are sens, o scenă interactivă
  const sc = lesson.lifeScene;
  if (lesson.life || sc) {
    section('life', TITLES.life, () => {
      const out: Node[] = [];
      if (lesson.life) out.push(rich('div', lesson.life, 'life-body'));
      if (sc) {
        const host = h('div', { class: 'life-scene' });
        sc.mount(host);
        out.push(h('h3', { class: 'life-scene-title' }, sc.title), rich('p', sc.intro), host);
      }
      return out;
    });
  }

  // 9. Legături cu alte lecții
  if (lesson.links && (lesson.links.needs?.length || lesson.links.next?.length || lesson.links.related?.length)) {
    const list = (title: string, items: LessonLink[] = []) =>
      items.length
        ? [
            h('p', { class: 'links-head' }, title),
            h(
              'ul',
              { class: 'links' },
              ...items.map((k) => {
                const c = findMeta(k.chapter);
                const l = c?.lessons.find((x) => x.id === k.lesson);
                if (!c || !l) return h('li', {}, k.why);
                return h('li', {}, h('a', { href: href.lesson(c.id, l.id) }, c.id === chapter.id ? l.title : `${c.title}: ${l.title}`), rich('span', ` ${k.why}`));
              }),
            ),
          ]
        : [];
    section('links', TITLES.links, [...list('Folosește:', lesson.links.needs), ...list('Îți trebuie mai departe la:', lesson.links.next), ...list('Vezi și:', lesson.links.related)]);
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

/**
 * Sare la o secțiune de mai jos. Pe drum apar secțiunile construite abia când se apropie de ecran și o
 * împing mai jos, așa că ne corectăm până ajunge sus (cel mult vreo secundă).
 */
function jumpTo(target: Element, tries = 8): void {
  target.scrollIntoView({ block: 'start', behavior: 'instant' });
  if (tries > 0)
    setTimeout(() => {
      if (Math.abs(target.getBoundingClientRect().top) > 4) jumpTo(target, tries - 1);
    }, 120);
}

/**
 * O problemă rezolvată nouă, din problemele lecției: enunțul, desenul, cum gândești (indiciile),
 * rezolvarea și răspunsul. Întoarce null dacă lecția n-are probleme numerice.
 */
function solvedFrom(pool: QuestionGen[], seed: number): Node[] | null {
  const rng = makeRng(seed);
  for (const g of rng.shuffle(pool)) {
    const q = g.make(makeRng(rng.int(1, 2 ** 31)));
    if (q.type === 'numeric') {
      const hints = (q as { hints?: string[] }).hints ?? [];
      const out: (Node | null)[] = [
        rich('div', q.prompt, 'problem'),
        h('div', { class: 'example-fig' }, q.figure ? withReplay(q.figure()) : null),
        hints.length ? h('p', { class: 'sol-label' }, 'Cum gândești') : null,
        hints.length ? h('ol', { class: 'solution' }, ...hints.map((s) => rich('li', s))) : null,
        h('p', { class: 'sol-label' }, 'Rezolvare'),
        rich('div', q.explain, 'solution'),
        rich('p', `Răspuns: <span class="mono">${withUnit(num(q.answer), q.unit)}</span>.`, 'answer-line'),
      ];
      return out.filter((x): x is Node => !!x);
    }
    if (q.type === 'expr') {
      const hints = (q as { hints?: string[] }).hints ?? [];
      const out: (Node | null)[] = [
        rich('div', q.prompt, 'problem'),
        hints.length ? h('p', { class: 'sol-label' }, 'Cum gândești') : null,
        hints.length ? h('ol', { class: 'solution' }, ...hints.map((s) => rich('li', s))) : null,
        h('p', { class: 'sol-label' }, 'Rezolvare'),
        rich('div', q.explain, 'solution'),
        rich('p', 'Răspuns: ' + mm(q.answer) + '.', 'answer-line'),
      ];
      return out.filter((x): x is Node => !!x);
    }
    if (q.type === 'multi') {
      return [
        rich('div', q.prompt, 'problem'),
        h('div', { class: 'example-fig' }, q.figure ? withReplay(q.figure()) : null),
        h('p', { class: 'sol-label' }, 'Rezolvare'),
        h('ol', { class: 'solution' }, ...q.parts.map((p) => rich('li', `<b>${p.label}</b> ${p.prompt} ${p.explain} <span class="mono">${withUnit(num(p.answer), p.unit)}</span>`))),
      ];
    }
  }
  return null;
}
