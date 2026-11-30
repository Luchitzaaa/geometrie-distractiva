// Progresul ca fișier: elevul îl salvează și i-l trimite profesorului; profesorul îl deschide
// și vede progresul fără cont și fără să-și piardă datele lui. Tot de aici se mută progresul pe alt telefon.
import { h, clear } from '../core/dom';
import { lessonScore, type LessonProgress } from '../core/progress';
import { doneMark } from '../core/marks';
import { chapters } from '../chapters/registry';
import type { MistakeEntry } from '../core/mistakes';

const KEY_PROGRESS = 'caiet-geometrie.v1';
const KEY_MISTAKES = 'caiet-geometrie.greseli.v1';

export interface ProgressFile {
  app: 'caiet-geometrie';
  v: 1;
  exported: string;
  name?: string;
  progress: { v: 1; lessons: Record<string, LessonProgress>; tests: Record<string, number> };
  mistakes: { v: 1; items: Record<string, MistakeEntry>; learned: number };
}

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

/** Verifică un fișier primit. Întoarce datele sau motivul pentru care nu e bun. */
export function parseProgressFile(text: string): ProgressFile | string {
  let d: unknown;
  try {
    d = JSON.parse(text);
  } catch {
    return 'Fișierul nu e un fișier de progres (nu se poate citi).';
  }
  const f = d as Partial<ProgressFile>;
  if (f?.app !== 'caiet-geometrie' || f.v !== 1) return 'Fișierul nu vine din această aplicație.';
  if (!f.progress || typeof f.progress.lessons !== 'object') return 'Fișierul nu are progresul pe lecții.';
  return {
    app: 'caiet-geometrie',
    v: 1,
    exported: String(f.exported ?? ''),
    name: typeof f.name === 'string' ? f.name.slice(0, 60) : undefined,
    progress: { v: 1, lessons: f.progress.lessons, tests: f.progress.tests ?? {} },
    mistakes: f.mistakes && typeof f.mistakes.items === 'object' ? { v: 1, items: f.mistakes.items, learned: Number(f.mistakes.learned) || 0 } : { v: 1, items: {}, learned: 0 },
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
          h('thead', {}, h('tr', {}, h('th', {}, 'Lecția'), h('th', {}, 'Quiz'), h('th', {}, 'Exerciții'), h('th', {}, 'Greșeli'), h('th', {}, ''))),
          h('tbody', {}, ...rows),
        ),
      ),
    );
  }
  if (items.length) {
    box.append(
      h('h2', {}, 'Ce greșește'),
      h('ul', { class: 'report-mistakes' }, ...items.sort((a, b) => b.wrong - a.wrong).map((e) => h('li', {}, h('span', { class: 'box-what' }, e.what), h('span', { class: 'box-when' }, ` · cutia ${e.box}, greșită de ${e.wrong} ${e.wrong === 1 ? 'dată' : 'ori'}`)))),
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
    const use = h('button', { type: 'button', class: 'btn btn-quiet' }, 'Folosește acest progres pe dispozitivul ăsta');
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
    h('section', { class: 'sec' }, h('h2', {}, 'Pentru profesor'), h('p', {}, 'Deschide fișierul primit de la elev. Vezi lecțiile terminate, quiz-urile și greșelile lui, fără să-ți schimbi datele.'), file, out),
  );
}
