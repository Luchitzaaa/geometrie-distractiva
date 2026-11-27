// Demonstrația animată, pas cu pas. Fiecare pas se poate relua; „Alt trapez” refă totul pe altă figură.
import { h, rich, clear } from './dom';
import { whenVisible } from './motion';
import type { ProofDef } from './types';

export function renderProof(
  def: ProofDef,
  opts: { onFinish?: () => void; otherLabel?: string; lazy?: boolean } = {},
): HTMLElement {
  const root = h('div', { class: 'proof' });
  const stage = h('div', { class: 'proof-stage' });
  const textBox = h('div', { class: 'proof-text', 'aria-live': 'polite' });
  const counter = h('span', { class: 'proof-count' });
  const prev = h('button', { type: 'button', class: 'btn btn-quiet' }, '← Înapoi');
  const next = h('button', { type: 'button', class: 'btn btn-main' }, 'Pasul următor →');
  const other = h('button', { type: 'button', class: 'linkish' }, opts.otherLabel ?? 'pe alt trapez');
  const restart = h('button', { type: 'button', class: 'linkish' }, 'de la capăt');

  let variant = 0;
  let index = 0;
  let total = 1;
  let token = 0;

  const go = async (i: number, animated: boolean) => {
    const my = ++token;
    const { scene, steps } = def.build(variant);
    total = steps.length;
    index = Math.max(0, Math.min(i, total - 1));
    clear(stage);
    stage.appendChild(scene.svg);
    for (let k = 0; k < index; k++) await steps[k].apply(scene, false);
    if (my !== token) return;
    clear(textBox);
    textBox.appendChild(rich('p', steps[index].text));
    counter.textContent = `pasul ${index + 1} din ${total}`;
    prev.disabled = index === 0;
    next.disabled = index === total - 1;
    next.textContent = index === total - 1 ? 'Gata' : 'Pasul următor →';
    await steps[index].apply(scene, animated);
    if (index === total - 1) opts.onFinish?.();
  };

  next.addEventListener('click', () => go(index + 1, true));
  prev.addEventListener('click', () => go(index - 1, false));
  restart.addEventListener('click', () => go(0, true));
  other.addEventListener('click', () => {
    variant++;
    go(index, true);
  });

  if (def.intro) root.appendChild(rich('p', def.intro, 'proof-intro'));
  root.append(
    stage,
    textBox,
    h('div', { class: 'proof-controls' }, prev, counter, next),
    h('div', { class: 'proof-extra' }, other, h('span', { class: 'sep' }, '·'), restart),
  );
  if (opts.lazy) {
    // primul pas apare static, iar animația lui pornește când demonstrația intră în ecran
    go(0, false);
    whenVisible(root, () => go(index, true), 0.3);
  } else go(0, true);
  return root;
}
