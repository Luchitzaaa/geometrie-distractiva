// Probleme ca la Evaluarea Națională: elevul rezolvă pe caiet, apoi deschide baremul și își bifează singur pașii.
// Formatul urmează modelul oficial: la Subiectul al III-lea, a) are 2 puncte, b) are 3, câte 1 p pe pas.
import { h, rich, clear } from './dom';
import { makeRng, freshSeed } from './rng';
import { withReplay } from './choreo';
import type { ExamGen, SchoolProof } from './types';

export function renderExam(gen: ExamGen, n: number, onScore?: (points: number, total: number) => void): HTMLElement {
  const root = h('div', { class: 'exam' });
  const draw = () => {
    clear(root);
    const pb = gen.make(makeRng(freshSeed()));
    const total = pb.parts.reduce((s, p) => s + p.barem.reduce((t, b) => t + b.points, 0), 0);
    root.append(
      h('div', { class: 'ex-head' }, h('span', { class: 'ex-n' }, `${n}.`), h('span', { class: 'exam-pts' }, `${total} puncte`), h('button', { type: 'button', class: 'linkish ex-new', onclick: draw }, 'alte numere')),
      rich('div', pb.prompt, 'q-prompt'),
    );
    if (pb.figure) root.appendChild(h('div', { class: 'q-figure' }, withReplay(pb.figure())));
    // „a)” și „b)”, ca pe foaia de examen
    root.appendChild(h('ul', { class: 'exam-tasks' }, ...pb.parts.map((p) => h('li', {}, h('b', { class: 'part-label' }, p.label), ' ', rich('span', p.task)))));
    const sum = h('p', { class: 'exam-sum', 'aria-live': 'polite' });
    const barem = h('div', { class: 'exam-barem', hidden: true });
    const boxes: { el: HTMLInputElement; points: number }[] = [];
    for (const part of pb.parts) {
      const ul = h('ul', { class: 'barem' });
      for (const step of part.barem) {
        const cb = h('input', { type: 'checkbox' });
        boxes.push({ el: cb, points: step.points });
        ul.appendChild(h('li', {}, h('label', {}, cb, rich('span', step.text, 'barem-text'), h('span', { class: 'barem-p' }, `${step.points}p`))));
      }
      barem.append(h('p', { class: 'barem-part' }, part.label), ul);
    }
    const update = () => {
      const got = boxes.filter((b) => b.el.checked).reduce((s, b) => s + b.points, 0);
      sum.textContent = `Ai bifat ${got} din ${total} puncte.`;
      onScore?.(got, total);
    };
    boxes.forEach((b) => b.el.addEventListener('change', update));
    const open = h('button', { type: 'button', class: 'btn' }, 'Am rezolvat pe caiet. Arată baremul');
    open.addEventListener('click', () => {
      barem.hidden = false;
      open.hidden = true;
      update();
    });
    root.append(
      h('p', { class: 'muted' }, 'Rezolvă pe caiet, cu toate justificările. Apoi deschide baremul și bifează doar pașii pe care i-ai scris și tu. Orice rezolvare corectă e bună, chiar dacă e alta decât cea din barem.'),
      open,
      barem,
      sum,
    );
  };
  draw();
  return root;
}

/** Demonstrația în formatul de la școală: Ipoteză, Concluzie, Demonstrație. */
export function renderSchoolProof(p: SchoolProof): HTMLElement {
  return h(
    'div',
    { class: 'school-proof' },
    h('p', { class: 'sp-title' }, p.title, p.tag ? h('span', { class: 'sp-tag' }, p.tag) : null),
    h(
      'dl',
      { class: 'sp-hc' },
      h('dt', {}, 'Ipoteză'),
      rich('dd', p.ipoteza),
      h('dt', {}, 'Concluzie'),
      rich('dd', p.concluzie),
    ),
    h('p', { class: 'sp-dem' }, 'Demonstrație'),
    h('ol', { class: 'sp-steps' }, ...p.pasi.map((s) => rich('li', s))),
  );
}
