// Butoanele AI de sub un exercițiu: „Problemă nouă”, „Explică-mi greșeala”, „Încă una la fel”.
// Apar doar când ENABLE_AI_HELP e pornit, adresa Worker-ului e setată și tipul are solver.
import { h } from '../core/dom';
import { aiAvailable, aiExplainAvailable, newProblem, explainMistake, AiError, AI_NOTE } from './client';
import type { NumericQuestion } from '../core/types';

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[{}]/g, (c) => (c === '{' ? '&#123;' : '&#125;'));

/** Enunțul fără marcajele de formatare ({pt:A} → A), ca text simplu pentru AI. */
export const plainPrompt = (html: string): string => {
  const d = document.createElement('div');
  d.innerHTML = html;
  return (d.textContent ?? '').replace(/\{[a-z]+:([^}]*)\}/g, '$1').replace(/\s+/g, ' ').trim();
};

export interface AiBarOpts {
  tip: string;
  /** Enunțul exercițiului curent (textul simplu) și răspunsul lui corect. */
  prompt: () => string;
  correct: () => string;
  /** Arată o problemă nouă, verificată, în locul celei curente. */
  show: (q: NumericQuestion) => void;
}

export interface AiBar {
  el: HTMLElement;
  /** Apelat când elevul a greșit; păstrează ultimul răspuns greșit. */
  noteWrong(value: string): void;
}

export function aiBar(o: AiBarOpts): AiBar | null {
  const canProblem = aiAvailable(o.tip);
  if (!canProblem && !aiExplainAvailable()) return null;
  const el = h('div', { class: 'ai-bar', 'aria-live': 'polite' });
  const out = h('div', { class: 'ai-out' });
  const seen: string[] = [];
  let wrong = '';

  const run = async (btn: HTMLButtonElement, label: string, job: () => Promise<void>) => {
    btn.disabled = true;
    btn.textContent = 'Se gândește…';
    out.replaceChildren(h('p', { class: 'muted' }, 'Se gândește…'));
    try {
      await job();
    } catch (e) {
      out.replaceChildren(h('p', { class: 'muted' }, e instanceof AiError ? e.message : 'Ajutorul AI nu merge acum.'));
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  };

  const fresh = async (): Promise<void> => {
    const v = await newProblem(o.tip, o.prompt(), seen);
    if (!v) {
      out.replaceChildren(h('p', { class: 'muted' }, 'Nu am găsit acum o problemă potrivită. Apasă „Alte numere”.'));
      return;
    }
    seen.push(v.enunt);
    wrong = '';
    explainBtn.hidden = true;
    againBtn.hidden = true;
    o.show({
      type: 'numeric',
      prompt: `<p>${esc(v.enunt)}</p>`,
      answer: v.answer,
      unit: v.unit,
      mistakes: [],
      explain: `Răspuns: ${v.answer} ${v.unit}.`,
      drawFirst: true,
    });
    out.replaceChildren(h('p', { class: 'muted ai-note' }, `${AI_NOTE} Răspunsul l-a calculat aplicația.`));
  };

  const newBtn = h('button', { type: 'button', class: 'btn btn-quiet ai-new' }, 'Problemă nouă') as HTMLButtonElement;
  newBtn.addEventListener('click', () => void run(newBtn, 'Problemă nouă', fresh));
  newBtn.hidden = !canProblem;

  const explainBtn = h('button', { type: 'button', class: 'btn btn-quiet ai-explain' }, 'Explică-mi greșeala') as HTMLButtonElement;
  explainBtn.hidden = true;
  explainBtn.addEventListener('click', () =>
    void run(explainBtn, 'Explică-mi greșeala', async () => {
      const t = await explainMistake(o.tip, o.prompt(), wrong, o.correct());
      if (!t) {
        out.replaceChildren(h('p', { class: 'muted' }, 'Nu am putut explica acum. Încearcă indiciile.'));
        return;
      }
      out.replaceChildren(h('p', {}, t), h('p', { class: 'muted ai-note' }, AI_NOTE));
      againBtn.hidden = !canProblem;
    }),
  );

  const againBtn = h('button', { type: 'button', class: 'btn btn-quiet ai-again' }, 'Încă una la fel, alte numere') as HTMLButtonElement;
  againBtn.hidden = true;
  againBtn.addEventListener('click', () => void run(againBtn, 'Încă una la fel, alte numere', fresh));

  el.append(h('div', { class: 'ex-actions' }, newBtn, explainBtn, againBtn), out);
  return {
    el,
    noteWrong(value: string) {
      wrong = value;
      if (aiExplainAvailable()) explainBtn.hidden = false;
    },
  };
}
