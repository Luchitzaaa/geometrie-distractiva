// Demonstrația animată, pas cu pas. Fiecare pas se poate relua; „pe alt trapez” refă totul pe altă figură.
import { h, rich, clear } from './dom';
import { whenVisible, animate, reducedMotion } from './motion';
import { introFigure, prepareIntro } from './choreo';
import type { ProofDef } from './types';
import { openExplain } from './explain';

export function renderProof(
  def: ProofDef,
  opts: { onFinish?: () => void; otherLabel?: string; lazy?: boolean } = {},
): HTMLElement {
  const root = h('div', { class: 'proof' });
  const stage = h('div', { class: 'proof-stage' });
  const textBox = h('div', { class: 'proof-text', 'aria-live': 'polite' });
  const counter = h('span', { class: 'proof-count' });
  const prev = h('button', { type: 'button', class: 'btn btn-quiet' }, '← Pasul anterior');
  const next = h('button', { type: 'button', class: 'btn btn-main' }, 'Pasul următor →');
  const other = h('button', { type: 'button', class: 'linkish' }, opts.otherLabel ?? 'pe alt trapez');
  const again = h('button', { type: 'button', class: 'linkish replay' }, 'reia pasul');
  const restart = h('button', { type: 'button', class: 'linkish' }, 'de la capăt');

  let variant = 0;
  let index = 0;
  let total = 1;
  let token = 0;

  /**
   * Refacem scena de la zero: pașii dinainte se aplică instant, pasul curent animat.
   * La primul pas, trapezul însuși se trasează întâi cu pixul.
   */
  const go = async (i: number, animated: boolean, waitForScreen = false, dir = 0) => {
    const my = ++token;
    // textul vechi iese într-o parte, cel nou intră din cealaltă (≈300 ms în total)
    const slide = dir !== 0 && !reducedMotion() && textBox.firstChild !== null;
    if (slide) {
      await animate(textBox, [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: `translateX(${dir > 0 ? -28 : 28}px)` }], { duration: 140 });
      if (my !== token) return;
    }
    const { scene, steps } = def.build(variant);
    total = steps.length;
    index = Math.max(0, Math.min(i, total - 1));
    clear(stage);
    stage.appendChild(scene.svg);
    if (waitForScreen) prepareIntro(scene.svg);
    for (let k = 0; k < index; k++) await steps[k].apply(scene, false);
    if (my !== token) return;
    clear(textBox);
    const para = rich('p', steps[index].text);
    para.prepend(h('span', { class: 'pf-n' }, `${index + 1}. `));
    const why = steps[index].why;
    if (why) {
      // „De ce?”: regula din spatele pasului, la cerere
      const b = h('button', { type: 'button', class: 'gl why-btn', 'aria-label': `De ce? Pasul ${index + 1}` }, 'De ce?');
      b.addEventListener('click', () => openExplain({ title: 'De ce?', short: why }, b));
      para.append(' ', b);
    }
    textBox.appendChild(para);
    const because = steps[index].because;
    if (because) textBox.appendChild(rich('p', because, 'proof-because'));
    if (slide) void animate(textBox, [{ opacity: 0, transform: `translateX(${dir > 0 ? 28 : -28}px)` }, { opacity: 1, transform: 'translateX(0)' }], { duration: 160 });
    counter.textContent = `pasul ${index + 1} din ${total}`;
    prev.disabled = index === 0;
    next.disabled = index === total - 1;
    next.textContent = index === total - 1 ? 'Gata' : 'Pasul următor →';
    if (waitForScreen) return;
    if (animated && index === 0) {
      await introFigure(scene.svg).done;
      if (my !== token) return;
    }
    await steps[index].apply(scene, animated);
    if (my !== token) return;
    const focus = steps[index].focus;
    if (focus) scene.emph(focus);
    if (index === total - 1) opts.onFinish?.();
  };

  next.addEventListener('click', () => go(index + 1, true, false, 1));
  prev.addEventListener('click', () => go(index - 1, false, false, -1));
  again.addEventListener('click', () => go(index, true));
  restart.addEventListener('click', () => go(0, true));
  other.addEventListener('click', () => {
    variant++;
    go(index, true);
  });

  if (def.intro) root.appendChild(rich('p', def.intro, 'proof-intro'));
  if (def.hypothesis || def.conclusion) {
    root.appendChild(
      h('dl', { class: 'sp-hc proof-hc' }, h('dt', {}, 'Ipoteză'), rich('dd', def.hypothesis ?? ''), h('dt', {}, 'Concluzie'), rich('dd', def.conclusion ?? '')),
    );
  }
  root.append(
    stage,
    textBox,
    h('div', { class: 'proof-controls' }, prev, counter, next),
    h('div', { class: 'proof-extra' }, again, h('span', { class: 'sep' }, '·'), other, h('span', { class: 'sep' }, '·'), restart),
  );
  if (opts.lazy) {
    // Desenul își ocupă locul de la început (pagina nu sare), dar se trasează abia când ajunge pe ecran.
    go(0, false, true);
    whenVisible(root, () => go(index, true), 0.3);
  } else go(0, true);
  return root;
}
