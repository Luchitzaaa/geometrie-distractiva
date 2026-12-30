// Progresul ca fișier: elevul îl salvează și i-l trimite profesorului; profesorul îl deschide
// și vede progresul fără cont și fără să-și piardă datele lui. Tot de aici se mută progresul pe alt telefon.
import { STUDENT_KEYS } from '../core/local-data';
import { h, clear } from '../core/dom';
import { lessonScore } from '../core/progress';
import { doneMark } from '../core/marks';
import { cuNumar } from '../core/format';
import { chapters } from '../chapters/loader';
import { parseProgressFile, type ProgressFile } from './progres-file';

export { parseProgressFile, type ProgressFile };

const KEY_PROGRESS = STUDENT_KEYS.progress;
const KEY_MISTAKES = STUDENT_KEYS.mistakes;

const read = <T>(key: string, empty: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : empty;
  } catch {
    return empty;
  }
};

export function exportData(name?: string): ProgressFile {
  return {
    app: 'caiet-geometrie',
    v: 1,
    exported: new Date().toISOString(),
    name: name?.trim() || undefined,
    progress: read(KEY_PROGRESS, { v: 1, lessons: {}, tests: {} }),
    mistakes: read(KEY_MISTAKES, { v: 1, items: {}, learned: 0 }),
  };
}

/** Raportul pentru profesor: lecțiile, cu bife și greșeli, calculat din fișier, nu din browserul lui. */
export function reportView(f: ProgressFile): HTMLElement {
  const box = h('div', { class: 'report' });
  const when = f.exported ? new Date(f.exported) : null;
  box.appendChild(
    h('p', { class: 'hand-note' }, `${f.name ? f.name + ', ' : ''}salvat ${when && !isNaN(+when) ? when.toLocaleDateString('ro-RO') : ''}`.trim()),
  );
  const items = Object.values(f.mistakes.items);
  for (const c of chapters.filter((x) => x.ready)) {
    const rows = c.lessons.map((l) => {
      const p = f.progress.lessons[`${c.id}/${l.id}`] ?? {};
      const score = lessonScore(p, l.exercises?.length ?? 0, !!l.proof, l.kind === 'intro' && !l.quiz?.length);
      const errs = items.filter((e) => e.chapter === c.id && e.lesson === l.id);
      const state = errs.some((e) => e.box === 1) ? 'de refăcut' : score >= 0.999 ? 'gata' : p.seen ? 'început' : '';
      return h(
        'tr',
        {},
        h('td', {}, l.title),
        h('td', { class: 'num' }, p.quiz !== undefined ? `${Math.round(p.quiz * 100)}%` : '–'),
        h('td', { class: 'num' }, `${Object.keys(p.ex ?? {}).length}/${l.exercises?.length ?? 0}`),
        h('td', { class: 'num' }, errs.length ? String(errs.length) : ''),
        h('td', {}, state === 'gata' ? doneMark() : h('span', { class: `hand-note ${state === 'de refăcut' ? 'red' : ''}` }, state)),
      );
    });
    const test = f.progress.tests[c.id];
    box.append(
      h('h2', {}, c.title, test !== undefined ? h('span', { class: 'muted' }, ` · testul capitolului: ${Math.round(test * 100)}%`) : null),
      h(
        'div',
        { class: 'table-wrap' },
        h(
          'table',
          { class: 'report-table' },
          h('thead', {}, h('tr', {}, h('th', {}, 'Lecția'), h('th', {}, 'Verifică-te'), h('th', {}, 'Exerciții'), h('th', {}, 'Greșeli'), h('th', {}, ''))),
          h('tbody', {}, ...rows),
        ),
      ),
    );
  }
  if (items.length) {
    box.append(
      h('h2', {}, 'Ce greșește'),
      h('ul', { class: 'report-mistakes' }, ...items.sort((a, b) => b.wrong - a.wrong).map((e) => h('li', {}, h('span', { class: 'box-what' }, e.what), h('span', { class: 'box-when' }, ` · cutia ${e.box}, greșită ${e.wrong === 1 ? 'o dată' : `de ${cuNumar(e.wrong, 'ori')}`}`)))),
    );
  }
  return box;
}

export function progresPage(): HTMLElement {
  const name = h('input', { type: 'text', class: 'text-in', maxlength: '60', placeholder: 'de exemplu: Ana, grupa de joi', 'aria-label': 'numele tău, opțional' });
  const save = h('button', { type: 'button', class: 'btn btn-main' }, 'Salvează progresul ca fișier');
  save.addEventListener('click', () => {
    const data = exportData((name as HTMLInputElement).value);
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progres-caiet-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });

  const file = h('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'fișierul de progres' });
  const out = h('div', { class: 'report-out', 'aria-live': 'polite' });
  file.addEventListener('change', async () => {
    clear(out);
    const f = (file as HTMLInputElement).files?.[0];
    if (!f) return;
    const parsed = parseProgressFile(await f.text());
    if (typeof parsed === 'string') {
      out.appendChild(h('p', { class: 'q-feedback bad' }, parsed));
      return;
    }
    const use = h('button', { type: 'button', class: 'btn btn-quiet' }, 'Folosește acest progres pe acest dispozitiv');
    use.addEventListener('click', () => {
      if (!confirm('Progresul din fișier îl înlocuiește pe cel de pe acest dispozitiv. Continui?')) return;
      try {
        localStorage.setItem(KEY_PROGRESS, JSON.stringify(parsed.progress));
        localStorage.setItem(KEY_MISTAKES, JSON.stringify(parsed.mistakes));
        location.hash = '#/';
        location.reload();
      } catch {
        out.appendChild(h('p', { class: 'q-feedback bad' }, 'Nu s-a putut salva pe acest dispozitiv.'));
      }
    });
    out.append(reportView(parsed), h('p', { class: 'muted' }, 'Ce vezi mai sus e doar citit din fișier. Progresul tău de pe acest dispozitiv rămâne neatins.'), use);
  });

  return h(
    'div',
    { class: 'progres' },
    h('header', { class: 'chapter-head' }, h('h1', {}, 'Progresul, ca fișier'), h('p', {}, 'Fără cont: progresul stă pe telefon. Dacă vrei să i-l arăți profesorului sau să-l muți pe alt telefon, salvează-l ca fișier.')),
    h('section', { class: 'sec' }, h('h2', {}, 'Pentru elev'), h('label', { class: 'field' }, 'Numele tău (opțional, apare doar în fișier)', name), save),
    h('section', { class: 'sec' }, h('h2', {}, 'Pentru profesor'), h('p', {}, 'Deschide fișierul primit de la elev. Vezi lecțiile terminate, rezultatele de la „Verifică-te” și greșelile lui, fără să-ți schimbi datele.'), h('p', {}, 'Muți progresul pe alt telefon? Deschide aici fișierul, apoi apasă butonul de sub raport.'), h('p', {}, 'Pentru mai mulți elevi odată, folosește ', h('a', { href: '#/profesor' }, 'tabloul grupei'), '.'), file, out),
  );
}
