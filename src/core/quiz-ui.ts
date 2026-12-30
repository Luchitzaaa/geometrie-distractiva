// Interfața pentru întrebări, exerciții cu indicii și mini-quiz.
import { h, rich, clear, nextId, replaceInPlace } from './dom';
import { expandShapes } from './shapes';
import { checkNumeric } from './quiz';
import { nudge, reducedMotion } from './motion';
import { haptic } from './haptics';
import { makeRng, freshSeed } from './rng';
import { s } from './svg';
import { withReplay } from './choreo';
import type { Question, NumericQuestion, ChoiceQuestion, FindErrorQuestion, MultiQuestion, QuestionGen, ExerciseGen, Exercise, ExprQuestion } from './types';
import { openDrawPad } from './drawpad';
import { checkExpr } from '../math/check';
import { mathInput } from '../math/keyboard';
import { aiBar, plainPrompt } from '../ai/exercise-ai';

export interface AnswerEvent {
  /** Corect din prima încercare. */
  firstTry: boolean;
  /** La prima greșeală: ce a greșit elevul (mesajul diagnosticului), pentru caietul de greșeli. */
  mistake?: string;
}

/** Bifa de creion lângă un răspuns bun: se trasează dintr-o mișcare, în ~0,4 s. */
function checkMark(): SVGSVGElement {
  const svg = s('svg', { viewBox: '0 0 24 20', class: 'tick', 'aria-hidden': 'true' });
  const p = s('path', { d: 'M3 11 C5 12.4 7 14 8.6 16.2 C11.5 11 15.8 6 21.5 2.2', pathLength: 1 });
  svg.appendChild(p);
  if (!reducedMotion()) {
    p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'backwards' });
  }
  return svg;
}

/** Sublinierea ondulată, cu roșu, a răspunsului greșit. Se trasează ca o corectură de profesor. */
function squiggle(): SVGSVGElement {
  const svg = s('svg', { viewBox: '0 0 120 8', preserveAspectRatio: 'none', class: 'squiggle', 'aria-hidden': 'true' });
  let d = 'M2 5';
  for (let x = 2; x < 116; x += 8) d += ` Q${x + 2} 1 ${x + 4} 4 T${x + 8} 4`;
  const p = s('path', { d, pathLength: 1 });
  svg.appendChild(p);
  if (!reducedMotion()) p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 380, easing: 'ease-out', fill: 'backwards' });
  return svg;
}

/** Problemă fără desen: un buton care deschide atelierul peste lecție, cu enunțul afișat sus. */
function drawFirstBox(prompt: string): HTMLElement {
  const d = document.createElement('div');
  d.innerHTML = expandShapes(prompt);
  const plain = d.textContent?.trim() ?? '';
  const b = h('button', { type: 'button', class: 'btn' }, 'Desenează în atelier');
  b.addEventListener('click', () => openDrawPad(plain));
  return h('div', { class: 'draw-first' }, h('p', { class: 'hand' }, 'Aici nu ai desenul. Fă-l tu în atelier (un pătrățel are 0,5 cm), apoi răspunde.'), b);
}

function mountFigure(holder: HTMLElement, q: Question): void {
  if (!q.figure) return;
  const fig = q.figure();
  holder.appendChild(h('div', { class: 'q-figure' }, withReplay(fig)));
}

export interface NumericOpts {
  /** O problemă la fel, cu alte numere: după 3 greșeli se arată rezolvată, ca model. */
  twin?: () => Question;
  /** Apelat la fiecare răspuns greșit, cu ce a scris elevul. */
  onWrongValue?: (value: string) => void;
}

/** Alte numere, dar nu aceleași: încearcă de câteva ori până iese un enunț diferit de cel de dinainte. */
export function freshQuestion<T extends { prompt: string }>(make: () => T, previous: string[]): T {
  let q = make();
  for (let i = 0; i < 12 && previous.includes(q.prompt); i++) q = make();
  previous.push(q.prompt);
  if (previous.length > 6) previous.shift();
  return q;
}

export function renderNumeric(q: NumericQuestion | ExprQuestion, onAnswer?: (e: AnswerEvent) => void, opts: NumericOpts = {}): HTMLElement {
  const id = nextId('q');
  const root = h('div', { class: q.type === 'expr' ? 'q q-numeric q-expr' : 'q q-numeric' });
  const promptEl = rich('div', q.prompt, 'q-prompt');
  promptEl.id = `${id}-prompt`;
  root.appendChild(promptEl);
  mountFigure(root, q);
  if (q.type === 'numeric' && q.drawFirst) root.appendChild(drawFirstBox(q.prompt));

  // la răspunsuri cu radicali, câmpul are tastatura lui
  const math = q.type === 'expr' ? mathInput(id) : null;
  const input = math?.input ?? h('input', {
    id,
    type: 'text',
    inputmode: 'decimal',
    autocomplete: 'off',
    spellcheck: 'false',
    class: 'q-input',
    'aria-label': 'Răspunsul tău',
  });
  input.setAttribute('aria-describedby', promptEl.id);
  const btn = h('button', { type: 'submit', class: 'btn' }, 'Verifică');
  const feedback = h('div', { class: 'q-feedback', role: 'status', 'aria-live': 'polite' });
  const solution = h('div', { class: 'q-solution', hidden: true });
  solution.appendChild(rich('div', q.explain));
  // După o greșeală: explicația ideii (fără rezultat), în două formulări. Rezolvarea apare doar după răspuns bun.
  const idea = h('div', { class: 'q-idea', hidden: true });
  let ideaShown = 0;
  const ideaBtn = h('button', { type: 'button', class: 'linkish q-idea-btn', hidden: true }, 'Explică-mi ideea');
  ideaBtn.addEventListener('click', () => {
    const list = q.idea;
    if (!list) return;
    const variants = list.filter(Boolean) as string[];
    clear(idea);
    idea.hidden = false;
    idea.appendChild(rich('div', variants[ideaShown % variants.length]));
    ideaShown++;
    if (variants.length > 1) ideaBtn.textContent = 'Explică-mi altfel';
  });
  const twinBox = h('div', { class: 'q-twin', hidden: true });

  // câmpul de răspuns, cu loc pentru sublinierea roșie de dedesubt
  const field = math?.row ?? h('span', { class: 'q-field' }, input);
  input.addEventListener('input', () => field.querySelector('.squiggle')?.remove());
  let attempts = 0;
  let solved = false;
  const form = h(
    'form',
    { class: 'q-answer' },
    h('label', { for: id, class: 'sr-only' }, 'Răspuns'),
    math?.el ?? field,
    q.type === 'numeric' && q.unit ? h('span', { class: 'q-unit' }, q.unit) : null,
    btn,
  );
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (solved) return;
    const v = q.type === 'expr' ? checkExpr(q, input.value) : checkNumeric(q, input.value);
    clear(feedback);
    feedback.className = 'q-feedback';
    // corect ca număr, dar scris neterminat: nu se numără ca greșeală, elevul mai lucrează la el
    if (v.status === 'empty' || v.status === 'invalid' || v.status === 'form') {
      feedback.textContent = v.msg;
      return;
    }
    attempts++;
    if (v.status === 'correct') {
      solved = true;
      input.readOnly = true;
      root.querySelector<HTMLElement>('.math-pad')?.setAttribute('hidden', '');
      btn.disabled = true;
      feedback.classList.add('ok');
      feedback.append(checkMark(), h('span', {}, attempts === 1 ? 'Corect.' : 'Acum e corect.'));
      haptic('success');
      solution.hidden = false;
      ideaBtn.hidden = true;
      // doar prima încercare se raportează: greșeala de dinainte a fost deja trimisă
      if (attempts === 1) onAnswer?.({ firstTry: true });
    } else {
      feedback.classList.add('bad');
      feedback.textContent = v.msg;
      field.querySelector('.squiggle')?.remove();
      field.appendChild(squiggle());
      nudge(field);
      haptic('error');
      if (q.idea) ideaBtn.hidden = false;
      if (attempts >= 3 && twinBox.hidden) showTwin();
      opts.onWrongValue?.(input.value);
      if (attempts === 1) onAnswer?.({ firstTry: false, mistake: v.msg });
    }
  });

  const showTwin = () => {
    const tq = opts.twin?.();
    if (!tq || (tq.type !== 'numeric' && tq.type !== 'expr')) {
      // fără problemă geamănă: după 3 greșeli nu-l lăsăm blocat, arătăm rezolvarea
      solution.hidden = false;
      return;
    }
    twinBox.hidden = false;
    twinBox.append(
      h('p', { class: 'hand' }, 'Uite o problemă la fel, rezolvată. Vezi cum se face, apoi mai încearcă la a ta.'),
      rich('div', tq.prompt, 'q-prompt'),
      rich('div', tq.explain, 'q-twin-sol'),
    );
  };

  root.append(form, feedback, ideaBtn, idea, twinBox, solution);
  return root;
}

export function renderChoice(q: ChoiceQuestion, rngSeed: number, onAnswer?: (e: AnswerEvent) => void): HTMLElement {
  const root = h('div', { class: 'q q-choice' });
  root.appendChild(rich('div', q.prompt, 'q-prompt'));
  mountFigure(root, q);
  const feedback = h('div', { class: 'q-feedback', role: 'status', 'aria-live': 'polite' });
  // după o greșeală: ideea fără rezultat, în două formulări, ca la întrebările cu număr
  const idea = h('div', { class: 'q-idea', hidden: true });
  let ideaShown = 0;
  const ideaBtn = h('button', { type: 'button', class: 'linkish q-idea-btn', hidden: true }, 'Explică-mi ideea');
  ideaBtn.addEventListener('click', () => {
    const variants = (q.idea ?? []).filter(Boolean) as string[];
    if (!variants.length) return;
    clear(idea);
    idea.hidden = false;
    idea.appendChild(rich('div', variants[ideaShown % variants.length]));
    ideaShown++;
    if (variants.length > 1) ideaBtn.textContent = 'Explică-mi altfel';
  });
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
        ideaBtn.hidden = true;
        idea.hidden = true;
        feedback.classList.add('ok');
        haptic('success');
        feedback.appendChild(rich('div', opt.why ? `${opt.why} ${q.explain}` : q.explain));
        if (first) onAnswer?.({ firstTry: true });
      } else {
        b.classList.add('is-wrong');
        b.setAttribute('aria-disabled', 'true');
        feedback.classList.add('bad');
        haptic('error');
        feedback.appendChild(rich('div', opt.why ?? 'Nu e asta. Mai încearcă.'));
        nudge(b);
        if (q.idea) ideaBtn.hidden = false;
        if (first) onAnswer?.({ firstTry: false, mistake: opt.why ?? `Răspunsul ales: „${opt.text}”.` });
      }
    });
    list.appendChild(b);
  });
  root.append(list, feedback, ideaBtn, idea);
  return root;
}

export function renderQuestion(q: Question, seed: number, onAnswer?: (e: AnswerEvent) => void, twin?: () => Question): HTMLElement {
  switch (q.type) {
    case 'numeric':
    case 'expr':
      return renderNumeric(q, onAnswer, { twin });
    case 'choice':
      return renderChoice(q, seed, onAnswer);
    case 'find-error':
      return renderFindError(q, seed, onAnswer);
    case 'multi':
      return renderMulti(q, onAnswer);
  }
}

/**
 * „Găsește greșeala”: elevul atinge pasul greșit, care se subliniază cu roșu, apoi alege de ce e greșit.
 * Din prima înseamnă: pasul bun la prima atingere și motivul bun la prima alegere.
 */
export function renderFindError(q: FindErrorQuestion, seed: number, onAnswer?: (e: AnswerEvent) => void): HTMLElement {
  const root = h('div', { class: 'q q-find' });
  root.appendChild(rich('div', q.prompt, 'q-prompt'));
  mountFigure(root, q);
  root.appendChild(h('p', { class: 'hand fe-hint' }, 'Atinge pasul greșit.'));
  const feedback = h('div', { class: 'q-feedback', role: 'status', 'aria-live': 'polite' });
  const list = h('ol', { class: 'fe-steps' });
  const reasonsBox = h('div', { class: 'fe-reasons', hidden: true });
  let missed = false;
  let found = false;
  q.steps.forEach((stepText, i) => {
    const b = h('button', { type: 'button', class: 'fe-step' }, rich('span', stepText));
    b.addEventListener('click', () => {
      if (found) return;
      clear(feedback);
      feedback.className = 'q-feedback';
      if (i === q.wrongIndex) {
        found = true;
        b.classList.add('is-wrong-step');
        b.appendChild(squiggle());
        list.querySelectorAll('button').forEach((x) => x.setAttribute('aria-disabled', 'true'));
        reasonsBox.hidden = false;
        haptic('select');
      } else {
        missed = true;
        feedback.classList.add('bad');
        feedback.textContent = 'Pasul acesta e corect. Caută mai departe.';
        haptic('error');
        nudge(b);
      }
    });
    list.appendChild(h('li', {}, b));
  });
  const reasonQ: ChoiceQuestion = { type: 'choice', prompt: '<p>De ce e greșit pasul acesta?</p>', options: q.reasons, explain: q.explain };
  reasonsBox.appendChild(
    renderChoice(reasonQ, seed, (e) =>
      onAnswer?.({ firstTry: e.firstTry && !missed, mistake: e.firstTry && !missed ? undefined : e.mistake ?? 'Nu ai găsit din prima pasul greșit.' }),
    ),
  );
  root.append(list, feedback, reasonsBox);
  return root;
}

/** Problemă în mai mulți pași: fiecare punct are câmpul lui; contează după ce ai răspuns la toate. */
export function renderMulti(q: MultiQuestion, onAnswer?: (e: AnswerEvent) => void): HTMLElement {
  const root = h('div', { class: 'q q-multi' });
  root.appendChild(rich('div', q.prompt, 'q-prompt'));
  mountFigure(root, q);
  if (q.drawFirst) root.appendChild(drawFirstBox(q.prompt));
  const firsts: (boolean | undefined)[] = q.parts.map(() => undefined);
  let firstMistake: string | undefined;
  q.parts.forEach((p, i) => {
    const part = renderNumeric(
      {
        type: 'numeric',
        prompt: `<p><b class="part-label">${p.label}</b> ${p.prompt}</p>`,
        answer: p.answer,
        unit: p.unit,
        tolerance: p.tolerance,
        mistakes: p.mistakes,
        explain: p.explain,
      },
      (e) => {
        if (firsts[i] !== undefined) return;
        firsts[i] = e.firstTry;
        if (!e.firstTry && !firstMistake) firstMistake = `${p.label} ${e.mistake ?? ''}`.trim();
        if (firsts.every((x) => x !== undefined)) onAnswer?.({ firstTry: firsts.every(Boolean), mistake: firstMistake });
      },
    );
    part.classList.add('q-part');
    root.appendChild(part);
  });
  return root;
}

/** Mini-quiz: câte o întrebare din fiecare generator, cu alte numere la fiecare încercare. */
export function renderQuiz(
  gens: QuestionGen[],
  opts: { onScore?: (score: number) => void; count?: number; onWrong?: (gen: QuestionGen, what: string) => void; seed?: number } = {},
): HTMLElement {
  const root = h('div', { class: 'quiz' });
  // Cu seed din link, prima rundă e aceeași pentru toți elevii; „încă o dată” aduce numere noi.
  let given = opts.seed;
  const run = () => {
    clear(root);
    const seed = given ?? freshSeed();
    given = undefined;
    const rng = makeRng(seed);
    const chosen = opts.count && opts.count < gens.length ? rng.shuffle(gens).slice(0, opts.count) : gens;
    const results: (boolean | undefined)[] = chosen.map(() => undefined);
    const status = h('p', { class: 'quiz-status', 'aria-live': 'polite' });
    const ol = h('ol', { class: 'quiz-list' });
    const summary = h('div', { class: 'quiz-summary', hidden: true });
    const updateStatus = () => {
      const answered = results.filter((r) => r !== undefined).length;
      status.textContent = `Ai răspuns la ${answered} din ${chosen.length}`;
      if (answered === chosen.length) {
        const good = results.filter(Boolean).length;
        const score = good / chosen.length;
        clear(summary);
        summary.hidden = false;
        summary.append(
          h('p', {}, `Din prima: ${good} din ${chosen.length}. `, verdictLine(score)),
          h('button', { type: 'button', class: 'btn', onclick: again }, 'Încă o dată, cu alte numere'),
        );
        haptic('complete');
        opts.onScore?.(score);
      }
    };
    chosen.forEach((g, i) => {
      const q = g.make(makeRng(rng.int(1, 2 ** 31)));
      const li = h('li', { class: 'quiz-item' });
      li.appendChild(
        renderQuestion(
          q,
          rng.int(1, 2 ** 31),
          (e) => {
            if (results[i] === undefined) {
              results[i] = e.firstTry;
              if (!e.firstTry) opts.onWrong?.(g, e.mistake ?? 'Greșit din prima.');
            }
            updateStatus();
          },
          () => g.make(makeRng(freshSeed())),
        ),
      );
      ol.appendChild(li);
    });
    updateStatus();
    root.append(status, ol, summary);
  };
  const again = () => {
    run();
    root.scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  run();
  return root;
}

function verdictLine(score: number): string {
  if (score === 1) return 'Le știi. Poți trece mai departe.';
  if (score >= 0.75) return 'Bine. Uită-te încă o dată la ce ai greșit.';
  if (score >= 0.5) return 'Ai răspuns corect la cel puțin jumătate dintre întrebări. Recitește greșelile frecvente.';
  return 'Încă nu. Reia exemplul rezolvat, apoi încearcă din nou.';
}

/** Un exercițiu cu indicii care se deblochează pe rând. */
export function renderExercise(gen: ExerciseGen, n: number, onSolved?: () => void, onWrong?: (what: string) => void): HTMLElement {
  const root = h('div', { class: 'exercise' });
  const seen: string[] = [];
  const draw = () => {
    const ex: Exercise = freshQuestion(() => gen.make(makeRng(freshSeed())), seen);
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
    const helpBox = h('div', { class: 'help-layers', 'aria-live': 'polite' });
    const helpBtn = h('button', { type: 'button', class: 'btn btn-quiet help-btn' }, 'Tot nu înțeleg');
    helpBtn.hidden = !ex.help;
    let presses = 0;
    let layer = 0;
    let ai: ReturnType<typeof aiBar> = null;
    let q = renderNumeric(
      ex,
      (e) => {
        if (!e.firstTry) onWrong?.(e.mistake ?? 'Greșit din prima.');
      },
      { twin: () => gen.make(makeRng(freshSeed())) as Question, onWrongValue: (v) => ai?.noteWrong(v) },
    );
    // Exercițiul se consideră rezolvat când răspunsul e bun, indiferent de încercări.
    q.querySelector('form')?.addEventListener('submit', () => {
      queueMicrotask(() => {
        if (q.querySelector('.q-feedback.ok')) onSolved?.();
      });
    });
    // „Tot nu înțeleg”: 1) cuvintele, 2) comparația, 3) pașii. Pașii (stratul 3) se deschid doar după două apăsări
    // sau după ce elevul a încercat măcar o dată să răspundă, ca să nu fie rezolvarea la un clic distanță.
    helpBtn.addEventListener('click', () => {
      const help = ex.help;
      if (!help) return;
      presses++;
      const tried = !!q.querySelector('.q-feedback.bad, .q-feedback.ok');
      const next = layer + 1;
      if (next === 3 && presses < 3 && !tried) return;
      if (next > 3) return;
      layer = next;
      if (layer === 1) helpBox.appendChild(h('div', { class: 'help-layer' }, h('p', { class: 'hand' }, 'Ce spune enunțul'), rich('p', help.words)));
      if (layer === 2) helpBox.appendChild(h('div', { class: 'help-layer' }, h('p', { class: 'hand' }, 'Ca în viața de zi cu zi'), rich('p', help.life)));
      if (layer === 3) {
        const ol = h('ol', { class: 'help-steps' });
        help.steps.forEach((st) => ol.appendChild(rich('li', st)));
        helpBox.appendChild(h('div', { class: 'help-layer' }, h('p', { class: 'hand' }, 'Pas cu pas'), ol));
      }
      helpBtn.textContent = layer === 3 ? 'Asta e tot' : layer === 2 ? 'Arată pașii' : 'Încă o explicație';
      helpBtn.disabled = layer === 3;
      haptic('select');
    });
    const actions = h('div', { class: 'ex-actions' }, hintBtn, helpBtn);
    // Funcțiile AI (oprite implicit): problemă nouă verificată cu cod și explicarea greșelii.
    ai = aiBar({
      tip: gen.id,
      prompt: () => plainPrompt(ex.prompt),
      correct: () => String(ex.answer),
      show: (nq) => {
        const nxt = renderNumeric(nq);
        q.replaceWith(nxt);
        q = nxt;
        for (const el of [hintsBox, actions, helpBox]) el.hidden = true;
      },
    });
    replaceInPlace(root, head, q, hintsBox, actions, helpBox, ...(ai ? [ai.el] : []));
  };
  draw();
  return root;
}

/** O problemă de antrenament, cu buton „alte numere”. Raportează dacă a ieșit din prima. */
export function practiceItem(gen: QuestionGen, n: number, onFirst?: (firstTry: boolean, mistake?: string) => void): HTMLElement {
  const root = h('div', { class: 'exercise' });
  const seen: string[] = [];
  const draw = () => {
    const seed = freshSeed();
    const q = freshQuestion(() => gen.make(makeRng(freshSeed())), seen);
    replaceInPlace(
      root,
      h('div', { class: 'ex-head' }, h('span', { class: 'ex-n' }, `${n}.`), h('button', { type: 'button', class: 'linkish ex-new', onclick: draw }, 'alte numere')),
      renderQuestion(q, seed + 1, (e) => onFirst?.(e.firstTry, e.mistake), () => gen.make(makeRng(freshSeed()))),
    );
  };
  draw();
  return root;
}
