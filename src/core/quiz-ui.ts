// Interfața pentru întrebări, exerciții cu indicii și mini-quiz.
import { h, rich, clear, nextId } from './dom';
import { checkNumeric } from './quiz';
import { nudge, reducedMotion } from './motion';
import { makeRng, freshSeed } from './rng';
import { s } from './svg';
import type { Question, NumericQuestion, ChoiceQuestion, QuestionGen, ExerciseGen, Exercise } from './types';

export interface AnswerEvent {
  /** Corect din prima încercare. */
  firstTry: boolean;
}

/** Bifa trasă de mână lângă un răspuns bun. Micro-animație de ~300ms. */
function checkMark(): SVGSVGElement {
  const svg = s('svg', { viewBox: '0 0 24 20', class: 'tick', 'aria-hidden': 'true' });
  const p = s('path', { d: 'M3 11 L9 16 L21 3', pathLength: 1 });
  svg.appendChild(p);
  if (!reducedMotion()) {
    p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 320,
      easing: 'ease-out',
      fill: 'backwards',
    });
  }
  return svg;
}

function mountFigure(holder: HTMLElement, q: Question): void {
  if (!q.figure) return;
  const fig = q.figure();
  holder.appendChild(h('div', { class: 'q-figure' }, fig));
}

export function renderNumeric(q: NumericQuestion, onAnswer?: (e: AnswerEvent) => void): HTMLElement {
  const id = nextId('q');
  const root = h('div', { class: 'q q-numeric' });
  root.appendChild(rich('div', q.prompt, 'q-prompt'));
  mountFigure(root, q);

  const input = h('input', {
    id,
    type: 'text',
    inputmode: 'decimal',
    autocomplete: 'off',
    spellcheck: 'false',
    class: 'q-input',
    'aria-label': 'Răspunsul tău',
  });
  const btn = h('button', { type: 'submit', class: 'btn' }, 'Verifică');
  const feedback = h('div', { class: 'q-feedback', role: 'status', 'aria-live': 'polite' });
  const solution = h('div', { class: 'q-solution', hidden: true });
  solution.appendChild(rich('div', q.explain));
  const showSol = h('button', { type: 'button', class: 'linkish', hidden: true }, 'Arată rezolvarea');
  showSol.addEventListener('click', () => {
    solution.hidden = false;
    showSol.hidden = true;
  });

  let attempts = 0;
  let solved = false;
  const form = h(
    'form',
    { class: 'q-answer' },
    h('label', { for: id, class: 'sr-only' }, 'Răspuns'),
    input,
    q.unit ? h('span', { class: 'q-unit' }, q.unit) : null,
    btn,
  );
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (solved) return;
    const v = checkNumeric(q, input.value);
    clear(feedback);
    feedback.className = 'q-feedback';
    if (v.status === 'empty' || v.status === 'invalid') {
      feedback.textContent = v.msg;
      return;
    }
    attempts++;
    if (v.status === 'correct') {
      solved = true;
      input.readOnly = true;
      btn.disabled = true;
      feedback.classList.add('ok');
      feedback.append(checkMark(), h('span', {}, attempts === 1 ? 'Corect.' : 'Corect, acum da.'));
      solution.hidden = false;
      showSol.hidden = true;
      onAnswer?.({ firstTry: attempts === 1 });
    } else {
      feedback.classList.add('bad');
      feedback.textContent = v.msg;
      nudge(input);
      // După o greșeală, rezolvarea devine disponibilă, dar nu se arată singură.
      showSol.hidden = !solution.hidden;
      if (attempts === 1) onAnswer?.({ firstTry: false });
    }
  });

  root.append(form, feedback, showSol, solution);
  return root;
}

export function renderChoice(q: ChoiceQuestion, rngSeed: number, onAnswer?: (e: AnswerEvent) => void): HTMLElement {
  const root = h('div', { class: 'q q-choice' });
  root.appendChild(rich('div', q.prompt, 'q-prompt'));
  mountFigure(root, q);
  const feedback = h('div', { class: 'q-feedback', role: 'status', 'aria-live': 'polite' });
  const list = h('div', { class: 'q-options', role: 'group' });
  const options = makeRng(rngSeed).shuffle(q.options);
  let answered = false;
  let done = false;
  options.forEach((opt) => {
    const b = h('button', { type: 'button', class: 'q-opt' }, rich('span', opt.text));
    b.addEventListener('click', () => {
      if (done) return;
      clear(feedback);
      feedback.className = 'q-feedback';
      const first = !answered;
      answered = true;
      if (opt.correct) {
        done = true;
        b.classList.add('is-right');
        b.appendChild(checkMark());
        list.querySelectorAll('button').forEach((x) => x.setAttribute('aria-disabled', 'true'));
        feedback.classList.add('ok');
        feedback.appendChild(rich('div', opt.why ? `${opt.why} ${q.explain}` : q.explain));
        if (first) onAnswer?.({ firstTry: true });
      } else {
        b.classList.add('is-wrong');
        b.setAttribute('aria-disabled', 'true');
        feedback.classList.add('bad');
        feedback.appendChild(rich('div', opt.why ?? 'Nu e asta. Mai încearcă.'));
        nudge(b);
        if (first) onAnswer?.({ firstTry: false });
      }
    });
    list.appendChild(b);
  });
  root.append(list, feedback);
  return root;
}

export function renderQuestion(q: Question, seed: number, onAnswer?: (e: AnswerEvent) => void): HTMLElement {
  return q.type === 'numeric' ? renderNumeric(q, onAnswer) : renderChoice(q, seed, onAnswer);
}

/** Mini-quiz: câte o întrebare din fiecare generator, cu alte numere la fiecare încercare. */
export function renderQuiz(gens: QuestionGen[], opts: { onScore?: (score: number) => void; count?: number } = {}): HTMLElement {
  const root = h('div', { class: 'quiz' });
  const run = () => {
    clear(root);
    const seed = freshSeed();
    const rng = makeRng(seed);
    const chosen = opts.count && opts.count < gens.length ? rng.shuffle(gens).slice(0, opts.count) : gens;
    const results: (boolean | undefined)[] = chosen.map(() => undefined);
    const status = h('p', { class: 'quiz-status', 'aria-live': 'polite' });
    const ol = h('ol', { class: 'quiz-list' });
    const summary = h('div', { class: 'quiz-summary', hidden: true });
    const updateStatus = () => {
      const answered = results.filter((r) => r !== undefined).length;
      status.textContent = `${answered} din ${chosen.length} răspunse`;
      if (answered === chosen.length) {
        const good = results.filter(Boolean).length;
        const score = good / chosen.length;
        clear(summary);
        summary.hidden = false;
        summary.append(
          h('p', {}, `Din prima: ${good} din ${chosen.length}. `, verdictLine(score)),
          h('button', { type: 'button', class: 'btn', onclick: run }, 'Încă o dată, cu alte numere'),
        );
        opts.onScore?.(score);
      }
    };
    chosen.forEach((g, i) => {
      const q = g.make(makeRng(rng.int(1, 2 ** 31)));
      const li = h('li', { class: 'quiz-item' });
      li.appendChild(
        renderQuestion(q, rng.int(1, 2 ** 31), (e) => {
          if (results[i] === undefined) results[i] = e.firstTry;
          updateStatus();
        }),
      );
      ol.appendChild(li);
    });
    updateStatus();
    root.append(status, ol, summary);
  };
  run();
  return root;
}

function verdictLine(score: number): string {
  if (score === 1) return 'Le știi. Poți trece mai departe.';
  if (score >= 0.75) return 'Bine. Uită-te încă o dată la ce ai greșit.';
  if (score >= 0.5) return 'Pe jumătate. Recitește partea cu greșeli frecvente.';
  return 'Încă nu. Reia exemplul rezolvat, apoi încearcă din nou.';
}

/** Un exercițiu cu indicii care se deblochează pe rând. */
export function renderExercise(gen: ExerciseGen, n: number, onSolved?: () => void): HTMLElement {
  const root = h('div', { class: 'exercise' });
  const draw = () => {
    clear(root);
    const ex: Exercise = gen.make(makeRng(freshSeed()));
    const head = h(
      'div',
      { class: 'ex-head' },
      h('span', { class: 'ex-n' }, `${n}.`),
      h('button', { type: 'button', class: 'linkish ex-new', onclick: draw }, 'alte numere'),
    );
    const hintsBox = h('ol', { class: 'hints' });
    let shown = 0;
    const hintBtn = h('button', { type: 'button', class: 'btn btn-quiet' });
    const refresh = () => {
      hintBtn.textContent =
        shown === 0 ? `Vreau un indiciu (${ex.hints.length})` : `Încă un indiciu (${shown} din ${ex.hints.length})`;
      hintBtn.hidden = shown >= ex.hints.length;
    };
    hintBtn.addEventListener('click', () => {
      if (shown >= ex.hints.length) return;
      const li = rich('li', ex.hints[shown]);
      hintsBox.appendChild(li);
      shown++;
      refresh();
    });
    refresh();
    const q = renderNumeric(ex, () => undefined);
    // Exercițiul se consideră rezolvat când răspunsul e bun, indiferent de încercări.
    q.querySelector('form')?.addEventListener('submit', () => {
      queueMicrotask(() => {
        if (q.querySelector('.q-feedback.ok')) onSolved?.();
      });
    });
    root.append(head, q, hintsBox, hintBtn);
  };
  draw();
  return root;
}
