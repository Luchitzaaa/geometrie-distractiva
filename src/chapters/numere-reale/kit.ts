// Piese comune lecțiilor despre numere reale: cursoare, axa numerelor, scene de demonstrație și ajutoare pentru întrebări.
import type { ChoiceOption, ChoiceQuestion, ExprQuestion, Mistake, NumericQuestion, ProofDef } from '../../core/types';
import { board, type Board } from '../../core/board';
import { Scene } from '../../core/scene';
import { h, rich } from '../../core/dom';
import { s, line, polygon, text } from '../../core/svg';
import { pt } from '../../core/geometry';
import { num } from '../../core/format';
import { whenVisible } from '../../core/motion';
import { introFigure, prepareIntro, replayButton } from '../../core/choreo';
import { mm } from '../../math/mathml';
import { explainable } from '../../core/explain';

export { mm, num };
export const calc = (x: string) => ` <span class="calc">${mm(x)}</span> `;

// ——— întrebări ———

export const expr = (prompt: string, of: string, answer: string, explain: string, mistakes: [string, string][] = [], form: ExprQuestion['form'] = 'simplest'): ExprQuestion => ({
  type: 'expr',
  prompt,
  of,
  answer,
  form,
  explain,
  mistakes: mistakes.map(([e, msg]) => ({ expr: e, msg })),
});

export const number = (prompt: string, answer: number, explain: string, mistakes: [number, string][] = [], unit = ''): NumericQuestion => ({
  type: 'numeric',
  prompt,
  answer,
  unit,
  explain,
  // o greșeală care ar da chiar răspunsul corect nu se păstrează
  mistakes: mistakes.filter(([v]) => Math.abs(v - answer) > 0.011).map(([value, msg]): Mistake => ({ value, msg })),
});

export const choice = (prompt: string, good: string, bad: [string, string][], explain: string): ChoiceQuestion => ({
  type: 'choice',
  prompt,
  options: [{ text: good, correct: true }, ...bad.map(([t, why]): ChoiceOption => ({ text: t, why }))],
  explain,
});

// ——— desene ———

export function slider(label: string, min: number, max: number, value: number, onInput: (v: number) => void, fmt: (v: number) => string = num, step = 1): HTMLElement {
  const out = h('output', { class: 'mono' }, fmt(value));
  const inp = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(value), 'aria-label': label });
  inp.addEventListener('input', () => {
    const v = Number(inp.value);
    out.textContent = fmt(v);
    onInput(v);
  });
  return h('label', { class: 'slider-row scene-slider' }, h('span', { class: 'hand' }, label), inp, out);
}

/** Un vizual: desenul, explicația vie de sub el, cursoarele și butonul „reia”. */
export function visual(host: HTMLElement, opts: { h?: number; label: string; controls: HTMLElement[]; hint: string; grid?: boolean; render: (bd: Board, info: HTMLElement) => void }): () => void {
  const bd = board(400, opts.h ?? 200, { label: opts.label, cls: 'trap-fig', grid: opts.grid });
  const info = h('div', { class: 'check', 'aria-live': 'polite' });
  const draw = () => {
    for (const l of ['fill', 'aux', 'main', 'marks', 'labels'] as const) bd.layer(l).replaceChildren();
    opts.render(bd, info);
  };
  const play = () => introFigure(bd.svg);
  host.append(h('figure', { class: 'figure' }, h('div', { class: 'fig-wrap' }, bd.svg), h('figcaption', {}, info)), ...opts.controls, h('p', { class: 'hint-hand fig-foot' }, h('span', {}, opts.hint), replayButton(play)));
  draw();
  prepareIntro(bd.svg);
  whenVisible(host, play);
  return draw;
}

/** Axa numerelor de la `min` la `max`, pe linia `y`. Întoarce funcția care dă poziția unui număr. */
export function axis(bd: Board, min: number, max: number, y: number, opts: { every?: number; x0?: number; x1?: number; decimals?: number } = {}): (v: number) => number {
  const x0 = opts.x0 ?? 20;
  const x1 = opts.x1 ?? 380;
  const X = (v: number) => x0 + ((v - min) / (max - min)) * (x1 - x0);
  bd.layer('main').appendChild(line(pt(x0 - 8, y), pt(x1 + 8, y), 'ink-line'));
  const every = opts.every ?? 1;
  const count = Math.round((max - min) / every);
  for (let i = 0; i <= count; i++) {
    const v = min + i * every;
    bd.layer('marks').appendChild(line(pt(X(v), y - 5), pt(X(v), y + 5), 'ink-line'));
    bd.layer('labels').appendChild(text(pt(X(v), y + 22), num(v, opts.decimals ?? 2), 'lbl val small'));
  }
  return X;
}

/** Un punct pe axă, cu eticheta lui deasupra. */
export function axisPoint(bd: Board, x: number, y: number, label: string, cls = 'lbl val em', up = 12): void {
  bd.layer('marks').appendChild(s('circle', { cx: x, cy: y, r: 5, class: 'pt' }));
  bd.layer('labels').appendChild(text(pt(x, y - up), label, cls));
  const hit = s('circle', { cx: x, cy: y, r: 14, class: 'hitdot' });
  bd.layer('labels').appendChild(hit);
  explainable(hit, `punctul ${label}`, () => ({
    title: 'un punct pe axa numerelor',
    live: label,
    short: 'Locul numărului pe axă. Cu cât punctul e mai la dreapta, cu atât numărul e mai mare.',
    long: 'Distanța dintre două puncte de pe axă este modulul diferenței numerelor. De exemplu, între −2 și 3 sunt 5 unități.',
  }));
}

/** Un pătrat desenat de la colțul din stânga-jos; apăsat, amintește legătura dintre arie și latură. */
export function square(bd: Board, x: number, y: number, side: number): void {
  const el = polygon([pt(x, y), pt(x + side, y), pt(x + side, y - side), pt(x, y - side)], 'trap');
  bd.layer('main').appendChild(el);
  explainable(el, 'pătratul', () => ({
    title: 'pătratul',
    short: 'Aria lui este latura înmulțită cu latura. Invers, latura este radicalul ariei.',
    long: 'Un pătrat cu latura 7 are aria 49. Dacă știi doar aria, 49, latura este radical din 49, adică 7.',
  }));
}

// ——— demonstrații scrise rând cu rând ———

export interface Line {
  /** Rândul de calcul care apare pe foaie (text simplu, cu √ și ²). */
  show: string;
  text: string;
  why: string;
}

/** O demonstrație „pe foaie”: la fiecare pas se scrie încă un rând de calcul. */
export function linesProof(intro: string, variants: Line[][], label = 'demonstrație pe pași'): ProofDef {
  return {
    intro,
    otherLabel: 'cu alte numere',
    build(variant) {
      const lines = variants[variant % variants.length];
      const gap = Math.min(52, 240 / lines.length);
      const sc = new Scene(400, 270, label);
      lines.forEach((l, i) => sc.add(`l${i}`, text(pt(200, 36 + i * gap), l.show, i === lines.length - 1 ? 'lbl hand-lbl em write math-row' : 'lbl hand-lbl write math-row'), 'labels'));
      return { scene: sc, steps: lines.map((l, i) => ({ text: l.text, why: l.why, apply: (s, a) => s.show([`l${i}`], a) })) };
    },
  };
}

export const note = (html: string) => rich('p', html);
