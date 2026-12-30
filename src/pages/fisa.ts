// Fișa de lucru pentru centrul de meditații: N probleme dintr-un capitol, cu numere alese după seed,
// și baremul pe o pagină separată. Același link (același seed) dă exact aceeași fișă.
import { h, rich } from '../core/dom';
import { makeRng, freshSeed } from '../core/rng';
import { href, type SheetLevel } from '../core/router';
import { centerBadge } from '../core/center';
import { chapters, findChapter } from '../chapters/loader';
import { shareLinkButton } from './pages';
import type { Chapter, Question, ExamProblem, QuestionGen, LessonDef } from '../core/types';
import { num, withUnit } from '../core/format';
import { mm } from '../math/mathml';
import { aiExplainAvailable, requestProblem, AiError } from '../ai/client';
import { SHEET_NOTE, type AiSheet } from '../ai/sheet-types';

/** Problemele care merg pe hârtie: exerciții numerice, probleme în pași, probleme fără desen. */
export function paperPool(c: Chapter): QuestionGen[] {
  return c.lessons.flatMap((l) => [...(l.exercises ?? []), ...(l.practice?.multi ?? []), ...(l.practice?.draw ?? [])]);
}

export interface Sheet {
  items: { n: number; q: Question }[];
  exam?: { n: number; p: ExamProblem };
}

/** Merge pe hârtie: are un răspuns de scris, nu variante de apăsat. */
const onPaper = (g: QuestionGen): boolean => ['numeric', 'expr', 'multi'].includes(g.make(makeRng(1)).type);

/**
 * Problemele unei lecții pentru o dificultate. Dificultatea e felul problemei, nu o notă dată de cineva:
 * ușor = aplicare directă (exerciții și întrebări din quiz), mediu = exerciții și probleme în mai mulți
 * pași, greu = probleme în mai mulți pași și fără desen dat. Fără dificultate, fișa e cea de dinainte.
 */
export function lessonPool(l: LessonDef, level?: SheetLevel): QuestionGen[] {
  const ex = l.exercises ?? [];
  const multi = l.practice?.multi ?? [];
  const draw = l.practice?.draw ?? [];
  if (level === 'usor') return [...ex, ...(l.quiz ?? []).filter(onPaper)];
  if (level === 'mediu') return [...ex, ...multi];
  if (level === 'greu') return [...multi, ...draw];
  return [...ex, ...multi, ...draw] as QuestionGen[];
}

/** Dificultatea folosită de fapt: un capitol fără probleme grele le primește pe cele medii. */
export function usedLevel(c: Chapter, level?: SheetLevel): SheetLevel | undefined {
  return level === 'greu' && !c.lessons.some((l) => lessonPool(l, 'greu').length) ? 'mediu' : level;
}

/** Construiește fișa: același capitol, N, seed și dificultate dau mereu aceleași probleme, cu aceleași numere. */
export function buildSheet(c: Chapter, n: number, seed: number, withExam: boolean, level?: SheetLevel): Sheet {
  const rng = makeRng(seed);
  // Pe rând din lecții diferite, ca fișa să acopere capitolul, nu doar lecția cu cele mai multe probleme.
  const byLesson = rng
    .shuffle(c.lessons)
    .map((l) => rng.shuffle(lessonPool(l, usedLevel(c, level))))
    .filter((list) => list.length);
  const picked: QuestionGen[] = [];
  for (let round = 0; picked.length < n; round++) {
    for (const list of byLesson) {
      if (picked.length >= n) break;
      picked.push(list[round % list.length]);
    }
  }
  const items = picked.map((g, i) => ({ n: i + 1, q: g.make(makeRng(rng.int(1, 2 ** 31))) }));
  const exams = c.lessons.flatMap((l) => l.practice?.exam ?? []);
  const exam = withExam && exams.length ? { n: n + 1, p: rng.pick(exams).make(makeRng(rng.int(1, 2 ** 31))) } : undefined;
  return { items, exam };
}

function answerOf(q: Question): string {
  if (q.type === 'expr') return mm(q.answer);
  if (q.type === 'numeric') return withUnit(num(q.answer), q.unit);
  if (q.type === 'multi') return q.parts.map((p) => `${p.label} ${withUnit(num(p.answer), p.unit)}`).join('; ');
  return '';
}

function problemBlock(n: number, q: Question): HTMLElement {
  const box = h('section', { class: 'sheet-item' }, h('p', { class: 'sheet-n' }, `${n}.`));
  box.appendChild(rich('div', q.prompt, 'sheet-prompt'));
  if (q.type === 'multi') box.appendChild(h('ul', { class: 'sheet-parts' }, ...q.parts.map((p) => h('li', {}, h('b', { class: 'part-label' }, p.label), ' ', p.prompt))));
  if (q.figure) box.appendChild(h('div', { class: 'sheet-fig' }, q.figure()));
  if ((q.type === 'numeric' || q.type === 'multi') && q.drawFirst) box.appendChild(h('p', { class: 'hand-note' }, 'Fă desenul singur, pe pătrățele.'));
  box.appendChild(h('div', { class: 'sheet-work', 'aria-hidden': 'true' }));
  return box;
}

export function fisaPage(opts: { chapter?: string; n?: number; seed?: number; en?: boolean; level?: SheetLevel }): HTMLElement {
  const ready = chapters.filter((c) => c.ready);
  const c = findChapter(opts.chapter ?? '') ?? ready[0];
  const n = opts.n ?? 6;
  const seed = opts.seed ?? freshSeed();
  const en = opts.en ?? true;
  const level = opts.level;
  const go = (patch: Partial<{ c: string; n: number; seed: number; en: boolean; level: SheetLevel | '' }>) => {
    const next = patch.level === undefined ? level : patch.level || undefined;
    location.hash = href.fisa(patch.c ?? c.id, patch.n ?? n, patch.seed ?? seed, patch.en ?? en, next);
  };

  // controalele (nu apar la print)
  const chSel = h('select', { 'aria-label': 'capitolul' }, ...ready.map((x) => h('option', { value: x.id, selected: x === c }, x.title)));
  chSel.addEventListener('change', () => go({ c: chSel.value }));
  const nSel = h('select', { 'aria-label': 'câte probleme' }, ...[...new Set([4, 6, 8, 10, 12, n])].sort((x, y) => x - y).map((k) => h('option', { value: String(k), selected: k === n }, `${k} probleme`)));
  nSel.addEventListener('change', () => go({ n: Number(nSel.value) }));
  const levels: [SheetLevel | '', string][] = [['', 'dificultate amestecată'], ['usor', 'ușoară'], ['mediu', 'medie'], ['greu', 'grea']];
  const dSel = h('select', { 'aria-label': 'dificultatea' }, ...levels.map(([v, t]) => h('option', { value: v, selected: v === (level ?? '') }, t)));
  dSel.addEventListener('change', () => go({ level: dSel.value as SheetLevel | '' }));
  const enBox = h('input', { type: 'checkbox', checked: en });
  enBox.addEventListener('change', () => go({ en: enBox.checked }));
  const controls = h(
    'div',
    { class: 'sheet-controls no-print' },
    h('p', {}, 'Alege capitolul și numărul de probleme. Fiecare fișă are alte numere; linkul de mai jos dă exact fișa asta.'),
    h('div', { class: 'at-row' }, chSel, nSel, dSel, h('label', { class: 'chk' }, enBox, ' plus o problemă cu barem')),
    h(
      'div',
      { class: 'at-row' },
      h('button', { type: 'button', class: 'btn', onclick: () => go({ seed: freshSeed() }) }, 'Altă fișă'),
      h('button', { type: 'button', class: 'btn btn-main', onclick: () => window.print() }, 'Printează'),
    ),
    h('p', { class: 'muted' }, 'Ușoară: aplicare directă. Medie: exerciții și probleme în mai mulți pași. Grea: probleme în mai mulți pași și fără desen dat.'),
    opts.chapter && !findChapter(opts.chapter) ? h('p', { class: 'hand-note red' }, `Capitolul „${opts.chapter}” nu există. Fișa de mai jos e pentru ${c.title}.`) : null,
    usedLevel(c, level) !== level ? h('p', { class: 'hand-note red' }, 'Capitolul acesta nu are încă probleme grele: fișa le folosește pe cele medii.') : null,
    h('p', {}, shareLinkButton(href.fisa(c.id, n, seed, en, level), 'Copiază linkul fișei')),
  );

  const sheet = buildSheet(c, n, seed, en, level);
  const page = h('article', { class: 'sheet' });
  page.append(
    h(
      'header',
      { class: 'sheet-head' },
      centerBadge(),
      h('p', { class: 'sheet-meta' }, h('span', {}, 'Nume: ______________________'), h('span', {}, `Fișa nr. ${seed}`)),
      h('h1', {}, `Fișă de lucru: ${c.title}`),
      h('p', { class: 'muted' }, 'Scrie rezolvarea completă, cu desen și justificări. Un pătrățel are 0,5 cm.'),
    ),
  );
  for (const it of sheet.items) page.appendChild(problemBlock(it.n, it.q));
  if (sheet.exam) {
    const p = sheet.exam.p;
    const total = p.parts.reduce((s, x) => s + x.barem.reduce((t, b) => t + b.points, 0), 0);
    page.appendChild(
      h(
        'section',
        { class: 'sheet-item' },
        h('p', { class: 'sheet-n' }, `${sheet.exam.n}.`, h('span', { class: 'exam-pts' }, ` (${total}p)`)),
        rich('div', p.prompt, 'sheet-prompt'),
        p.figure ? h('div', { class: 'sheet-fig' }, p.figure()) : null,
        h('ul', { class: 'sheet-parts' }, ...p.parts.map((x) => h('li', {}, h('b', { class: 'part-label' }, x.label), ' ', rich('span', x.task)))),
        h('div', { class: 'sheet-work', 'aria-hidden': 'true' }),
      ),
    );
  }

  // baremul, pe pagină nouă
  const barem = h('article', { class: 'sheet sheet-barem' });
  barem.appendChild(h('header', { class: 'sheet-head' }, centerBadge(), h('p', { class: 'sheet-meta' }, h('span', {}, `Barem · fișa nr. ${seed}`)), h('h1', {}, 'Răspunsuri și rezolvări')));
  for (const it of sheet.items) {
    const q = it.q;
    const sol = q.type === 'multi' ? q.parts.map((p) => `<p><b>${p.label}</b> ${p.explain}</p>`).join('') : q.type === 'numeric' || q.type === 'expr' ? q.explain : '';
    barem.appendChild(h('section', { class: 'barem-item' }, h('p', { class: 'sheet-n' }, `${it.n}.`, rich('span', ` ${answerOf(q)}`, 'barem-answer')), rich('div', sol, 'barem-sol')));
  }
  if (sheet.exam) {
    const p = sheet.exam.p;
    barem.appendChild(
      h(
        'section',
        { class: 'barem-item' },
        h('p', { class: 'sheet-n' }, `${sheet.exam.n}.`),
        ...p.parts.map((x) => h('div', {}, h('p', { class: 'barem-part' }, x.label), h('ul', { class: 'barem-list' }, ...x.barem.map((b) => h('li', {}, rich('span', b.text), h('span', { class: 'barem-p' }, ` ${b.points}p`)))))),
      ),
    );
  }

  // Fișă cu AI (oprită implicit): probleme noi, verificate cu solvere și cu verificări de formulare.
  const aiBox = h('div', { class: 'ai-sheet', 'aria-live': 'polite' });
  if (aiExplainAvailable()) {
    const aiBtn = h('button', { type: 'button', class: 'btn' }, 'Fișă cu AI') as HTMLButtonElement;
    aiBtn.addEventListener('click', async () => {
      aiBtn.disabled = true;
      aiBox.replaceChildren(h('p', { class: 'muted no-print' }, 'Se generează fișa. Fiecare problemă e verificată, așa că poate dura puțin…'));
      try {
        const { buildAiSheet } = await import('../ai/sheet');
        const ai = await buildAiSheet(c, n, seed, (tip, example) => requestProblem(tip, example), level);
        page.hidden = true;
        barem.hidden = true;
        aiBox.replaceChildren(...renderAiSheet(c, seed, ai));
      } catch (e) {
        aiBox.replaceChildren(h('p', { class: 'hand-note red no-print' }, e instanceof AiError ? e.message : 'Fișa cu AI nu merge acum. Folosește fișa obișnuită.'));
      } finally {
        aiBtn.disabled = false;
      }
    });
    controls.appendChild(h('p', { class: 'no-print' }, aiBtn, ' ', h('span', { class: 'muted' }, 'Se scade din limita zilnică de cereri AI.')));
  }

  const root = h('div', { class: 'fisa' }, controls, page, barem, aiBox);
  return root;
}


/** Fișa generată cu AI: enunțurile, baremul și raportul (raportul nu se tipărește). */
function renderAiSheet(c: Chapter, seed: number, ai: AiSheet): HTMLElement[] {
  const sheet = h('article', { class: 'sheet' });
  sheet.append(
    h(
      'header',
      { class: 'sheet-head' },
      centerBadge(),
      h('p', { class: 'sheet-meta' }, h('span', {}, 'Nume: ______________________'), h('span', {}, `Fișa nr. ${seed}`)),
      h('h1', {}, `Fișă de lucru: ${c.title}`),
      h('p', { class: 'muted' }, 'Scrie rezolvarea completă, cu desen și justificări. Un pătrățel are 0,5 cm.'),
    ),
  );
  for (const it of ai.items) {
    sheet.append(h('section', { class: 'sheet-item' }, h('p', { class: 'sheet-n' }, `${it.n}.`), h('div', { class: 'sheet-prompt' }, h('p', {}, it.enunt)), h('p', { class: 'hand-note' }, 'Fă desenul singur, pe pătrățele.'), h('div', { class: 'sheet-work', 'aria-hidden': 'true' })));
  }
  sheet.append(h('p', { class: 'sheet-note' }, SHEET_NOTE));
  const barem = h('article', { class: 'sheet sheet-barem' });
  barem.append(h('header', { class: 'sheet-head' }, centerBadge(), h('p', { class: 'sheet-meta' }, h('span', {}, `Barem · fișa nr. ${seed}`)), h('h1', {}, 'Răspunsuri')));
  for (const it of ai.items) barem.append(h('section', { class: 'barem-item' }, h('p', { class: 'sheet-n' }, `${it.n}.`, h('span', { class: 'barem-answer' }, ` ${withUnit(num(it.answer), it.unit)}`))));
  barem.append(h('p', { class: 'sheet-note' }, SHEET_NOTE));
  const reasons = new Map<string, number>();
  for (const r of ai.rejected) reasons.set(r.reason, (reasons.get(r.reason) ?? 0) + 1);
  const report = h(
    'div',
    { class: 'ai-report no-print' },
    h('p', {}, h('b', {}, `Raport: ${ai.items.length} probleme acceptate, ${ai.rejected.length} respinse.`)),
    reasons.size ? h('ul', {}, ...[...reasons].map(([why, k]) => h('li', {}, `${k} × ${why}`))) : null,
    ai.noSolver ? h('p', { class: 'muted' }, `${ai.noSolver} tipuri de exerciții din capitol nu se pot verifica automat și nu au intrat în fișă.`) : null,
    !ai.items.length ? h('p', { class: 'hand-note red' }, 'Nicio problemă nu a trecut verificarea. Folosește fișa obișnuită.') : null,
  );
  return [report, sheet, barem];
}
