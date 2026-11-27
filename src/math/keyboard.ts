// Câmpul pentru răspunsuri cu radicali: tastatură proprie pe ecran și previzualizarea formulei.
// Pe telefon tastatura sistemului nu se deschide (inputmode="none"); pe calculator se poate tasta normal.
import { h } from '../core/dom';
import { mm } from './mathml';
import { parse } from './parse';

type Key = { label: string; ins: string; aria: string } | { label: string; act: 'del' | 'left' | 'right'; aria: string };

const KEYS: Key[] = [
  { label: '7', ins: '7', aria: '7' },
  { label: '8', ins: '8', aria: '8' },
  { label: '9', ins: '9', aria: '9' },
  { label: '√', ins: '√', aria: 'radical' },
  { label: '⌫', act: 'del', aria: 'șterge' },
  { label: '4', ins: '4', aria: '4' },
  { label: '5', ins: '5', aria: '5' },
  { label: '6', ins: '6', aria: '6' },
  { label: '(', ins: '(', aria: 'paranteză deschisă' },
  { label: ')', ins: ')', aria: 'paranteză închisă' },
  { label: '1', ins: '1', aria: '1' },
  { label: '2', ins: '2', aria: '2' },
  { label: '3', ins: '3', aria: '3' },
  { label: '+', ins: '+', aria: 'plus' },
  { label: '−', ins: '-', aria: 'minus' },
  { label: '0', ins: '0', aria: '0' },
  { label: ',', ins: ',', aria: 'virgulă' },
  { label: 'x²', ins: '²', aria: 'la pătrat' },
  { label: '·', ins: '·', aria: 'înmulțit' },
  { label: 'a/b', ins: '/', aria: 'fracție' },
  { label: '←', act: 'left', aria: 'cursorul la stânga' },
  { label: '→', act: 'right', aria: 'cursorul la dreapta' },
  { label: '±', ins: '±', aria: 'plus sau minus' },
  { label: '|x|', ins: '|', aria: 'modul' },
  { label: ';', ins: ';', aria: 'punct și virgulă, între soluții' },
];

export function mathInput(id: string): { el: HTMLElement; input: HTMLInputElement; row: HTMLElement } {
  const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const input = h('input', { id, type: 'text', inputmode: touch ? 'none' : 'text', autocomplete: 'off', spellcheck: 'false', class: 'q-input math-input', 'aria-label': 'Răspunsul tău' });
  const preview = h('output', { class: 'math-preview', 'aria-live': 'off' });
  const pad = h('div', { class: 'math-pad', role: 'group', 'aria-label': 'tastatură matematică', hidden: true });

  const update = () => {
    const v = input.value.trim();
    if (!v) preview.replaceChildren();
    else {
      try {
        parse(v);
        preview.innerHTML = mm(v);
      } catch {
        preview.textContent = '…';
      }
    }
  };
  const press = (k: Key) => {
    const a = input.selectionStart ?? input.value.length;
    const b = input.selectionEnd ?? a;
    if ('ins' in k) input.setRangeText(k.ins, a, b, 'end');
    else if (k.act === 'del') input.setRangeText('', a === b ? Math.max(0, a - 1) : a, b, 'end');
    else {
      const p = Math.max(0, Math.min(input.value.length, a + (k.act === 'left' ? -1 : 1)));
      input.setSelectionRange(p, p);
    }
    // „input” anunță și restul paginii (șterge sublinierea roșie)
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  for (const k of KEYS) {
    const btn = h('button', { type: 'button', class: 'math-key', 'aria-label': k.aria }, k.label);
    // apăsarea pe tastă nu mută focusul de pe câmp
    btn.addEventListener('pointerdown', (e) => e.preventDefault());
    btn.addEventListener('click', () => {
      if (input.readOnly) return;
      press(k);
    });
    pad.appendChild(btn);
  }
  // rândul câmpului: aici se pune sublinierea roșie, deasupra tastaturii
  const row = h('span', { class: 'q-field math-line' }, input);
  const el = h('span', { class: 'math-field' }, row, preview, pad);
  input.addEventListener('input', update);
  // Tastatura nu se închide la pierderea focusului: dacă ar dispărea când apeși „Verifică”, butonul
  // s-ar muta sub deget. Se închide când treci la alt câmp sau când răspunsul e corect.
  el.addEventListener('focusin', () => {
    document.querySelectorAll<HTMLElement>('.math-pad').forEach((x) => (x.hidden = x !== pad));
    pad.hidden = input.readOnly;
  });
  return { el, input, row };
}
