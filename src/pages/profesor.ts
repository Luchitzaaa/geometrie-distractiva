// Pagina profesorului: fișele de lucru, tabloul grupei și personalizarea pentru centru.
import { h, clear } from '../core/dom';
import { cuNumar } from '../core/format';
import { href } from '../core/router';
import { doneMark } from '../core/marks';
import { parseProgressFile, type ProgressFile } from './progres-file';
import { summarize, type Summary } from './tablou';
import { demoFiles, DEMO_NOTE } from './demo';
import { currentCenter, localCenter, saveCenter, isEmpty, NAME_MAX, type Center } from '../core/center';

const percent = (v: number) => `${Math.round(v * 100)}%`;
const students = (n: number) => (n === 1 ? '1 elev' : cuNumar(n, 'elevi'));
const times = (n: number) => (n === 1 ? 'o dată' : `de ${cuNumar(n, 'ori')}`);

function table(head: string[], rows: (Node | string)[][], numeric: number[]): HTMLElement {
  const cell = (tag: 'td' | 'th', v: Node | string, i: number) => h(tag, numeric.includes(i) ? { class: 'num' } : {}, v);
  return h(
    'div',
    { class: 'table-wrap' },
    h('table', { class: 'report-table' }, h('thead', {}, h('tr', {}, ...head.map((x, i) => cell('th', x, i)))), h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((v, i) => cell('td', v, i)))))),
  );
}

/** Rezumatul grupei, ca pagină. */
export function summaryView(s: Summary): HTMLElement {
  const box = h('div', { class: 'class-report' });
  box.appendChild(h('p', { class: 'hand-note' }, `Grupa: ${students(s.students.length)}.`));
  for (const n of s.notes) box.appendChild(h('p', { class: 'muted' }, n));

  box.append(h('h3', {}, 'Unde se greșește cel mai des'));
  box.appendChild(
    s.hardest.length
      ? table(['Lecția', 'Elevi de refăcut', 'Elevi cu greșeli', 'Greșeli în total'], s.hardest.map((r) => [h('a', { href: href.lesson(r.chapter, r.lesson) }, r.title), String(r.redo), String(r.withMistakes), String(r.wrong)]), [1, 2, 3])
      : h('p', {}, 'Nicio greșeală în fișierele deschise.'),
  );

  box.append(h('h3', {}, 'Greșeli care se repetă în grupă'));
  box.appendChild(
    s.recurring.length
      ? h(
          'ul',
          { class: 'report-mistakes' },
          ...s.recurring.map((r) => h('li', {}, h('span', { class: 'box-what' }, r.what), h('span', { class: 'box-when' }, ` · ${r.title} · la ${students(r.students.length)} (${r.students.join(', ')}), ${times(r.wrong)} în total`))),
        )
      : h('p', {}, 'Nicio greșeală nu apare la mai mulți elevi.'),
  );

  box.append(h('h3', {}, 'Elevii'));
  box.appendChild(
    table(
      ['Elevul', 'Lecții gata', 'Începute', 'Greșeli în caiet', 'Salvat'],
      s.students.map((x) => {
        const d = new Date(x.saved);
        return [x.label, String(x.done), String(x.started), String(x.mistakes), isNaN(+d) ? '' : d.toLocaleDateString('ro-RO')];
      }),
      [1, 2, 3],
    ),
  );

  for (const c of s.chapters) {
    box.append(h('h3', {}, c.title));
    box.appendChild(
      table(
        ['Lecția', 'Au deschis', 'Gata', 'Verifică-te (medie)', 'De refăcut'],
        c.rows.map((r) => [r.title, String(r.seen), r.done === s.students.length ? doneMark() : String(r.done), r.quiz === undefined ? '–' : percent(r.quiz), r.redo ? h('span', { class: 'hand-note red' }, String(r.redo)) : '']),
        [1, 2, 3, 4],
      ),
    );
  }
  return box;
}

function dashboard(): HTMLElement {
  const out = h('div', { class: 'report-out', 'aria-live': 'polite' });
  const input = h('input', { type: 'file', accept: '.json,application/json', multiple: true, 'aria-label': 'fișierele de progres ale elevilor' });
  // fișierele deschise până acum, doar în memorie: se pierd la reîncărcarea paginii
  let files: ProgressFile[] = [];
  let demo = false;
  const refused: string[] = [];

  const draw = () => {
    clear(out);
    for (const r of refused) out.appendChild(h('p', { class: 'q-feedback bad' }, r));
    if (!files.length) return;
    if (demo) out.appendChild(h('p', { class: 'demo-banner' }, DEMO_NOTE));
    out.append(
      h(
        'div',
        { class: 'at-row no-print' },
        h('button', { type: 'button', class: 'btn', onclick: () => window.print() }, 'Printează rezumatul'),
        h('button', { type: 'button', class: 'linkish', onclick: () => ((files = []), (demo = false), (refused.length = 0), draw()) }, demo ? 'închide exemplul' : 'golește tabloul'),
      ),
      summaryView(summarize(files)),
    );
  };

  input.addEventListener('change', async () => {
    const chosen = [...((input as HTMLInputElement).files ?? [])];
    if (demo) files = [];
    demo = false;
    refused.length = 0;
    for (const f of chosen) {
      // un fișier de progres are câțiva KB
      const parsed = f.size > 1_000_000 ? 'Fișierul e prea mare ca să fie un fișier de progres.' : parseProgressFile(await f.text());
      if (typeof parsed === 'string') refused.push(`${f.name}: ${parsed}`);
      else files.push(parsed);
    }
    (input as HTMLInputElement).value = '';
    draw();
  });
  const example = h('button', { type: 'button', class: 'linkish' }, 'Vezi un exemplu cu date inventate');
  example.addEventListener('click', () => {
    files = demoFiles();
    demo = true;
    refused.length = 0;
    draw();
  });

  return h(
    'section',
    { class: 'sec', id: 'tablou' },
    h('h2', { class: 'no-print' }, 'Tabloul grupei'),
    h('p', { class: 'no-print' }, 'Fiecare elev își salvează progresul ca fișier (linkul e jos, pe orice pagină) și ți-l trimite. Deschide aici unul sau mai multe fișiere. Sunt citite doar în browserul tău: nu se salvează și nu se trimit nicăieri.'),
    h('div', { class: 'no-print' }, input, h('p', {}, example)),
    out,
  );
}

/** Micșorează imaginea aleasă, ca să încapă în memoria browserului și să arate bine la print. */
async function shrink(file: File, max = 240): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    // un SVG fără mărime declarată are 0 pe 0: îi dăm un pătrat
    const [w, h0] = img.naturalWidth && img.naturalHeight ? [img.naturalWidth, img.naturalHeight] : [max, max];
    const k = Math.min(1, max / Math.max(w, h0));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * k));
    canvas.height = Math.max(1, Math.round(h0 * k));
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}

function centerForm(): HTMLElement {
  let value: Center = localCenter();
  const status = h('p', { class: 'ai-status', role: 'status', 'aria-live': 'polite' });
  const preview = h('div', { class: 'center-badge center-preview' });
  const name = h('input', { type: 'text', class: 'text-in', maxlength: String(NAME_MAX), 'aria-label': 'numele centrului', placeholder: 'numele centrului' });
  const logo = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/svg+xml', 'aria-label': 'sigla centrului' });
  const show = (c: Center) => {
    clear(preview);
    if (c.logo) preview.appendChild(h('img', { src: c.logo, alt: 'sigla aleasă' }));
    preview.appendChild(h('span', {}, c.name || (c.logo ? '' : 'Niciun nume și nicio siglă.')));
  };
  const save = (said: string) => {
    status.textContent = saveCenter(value) ? said : 'Nu s-a putut salva pe acest dispozitiv.';
    void currentCenter().then(show);
  };
  (name as HTMLInputElement).value = value.name;
  name.addEventListener('change', () => {
    value = { ...value, name: (name as HTMLInputElement).value.trim() };
    save('Am salvat numele.');
  });
  logo.addEventListener('change', async () => {
    const f = (logo as HTMLInputElement).files?.[0];
    if (!f) return;
    try {
      if (f.size > 4_000_000) throw new Error('prea mare');
      value = { ...value, logo: await shrink(f) };
      save('Am salvat sigla.');
    } catch {
      status.textContent = 'Imaginea nu a putut fi citită. Alege un fișier PNG, JPG, WebP sau SVG de cel mult 4 MB.';
    }
  });
  const remove = h('button', { type: 'button', class: 'linkish' }, 'șterge numele și sigla de pe acest dispozitiv');
  remove.addEventListener('click', () => {
    value = { name: '', logo: '' };
    (name as HTMLInputElement).value = '';
    (logo as HTMLInputElement).value = '';
    save('Am șters.');
  });
  void currentCenter().then((c) => show(isEmpty(value) ? c : value));

  return h(
    'section',
    { class: 'sec no-print', id: 'centru' },
    h('h2', {}, 'Centrul tău'),
    h('p', {}, 'Numele și sigla apar pe pagina de start și pe fișele printate. Ce alegi aici rămâne doar pe acest dispozitiv. Ca să le vadă toți elevii, cine publică aplicația le scrie în fișierul centru.json.'),
    h('label', { class: 'field' }, 'Numele', name),
    h('label', { class: 'field' }, 'Sigla', logo),
    preview,
    status,
    h('p', {}, remove),
  );
}

export function profesorPage(): HTMLElement {
  return h(
    'div',
    { class: 'progres profesor' },
    h('header', { class: 'chapter-head no-print' }, h('h1', {}, 'Pentru profesor'), h('p', {}, 'Fără conturi. Tot ce faci aici rămâne în browserul tău.')),
    h(
      'section',
      { class: 'sec no-print' },
      h('h2', {}, 'Fișe de lucru'),
      h('p', {}, 'Alegi capitolul, numărul de probleme și dificultatea. Primești o fișă A4, cu baremul pe o pagină separată, și un link care le dă elevilor exact aceleași probleme.'),
      h('p', {}, h('a', { class: 'btn btn-main', href: '#/fisa' }, 'Fă o fișă')),
    ),
    dashboard(),
    centerForm(),
  );
}
