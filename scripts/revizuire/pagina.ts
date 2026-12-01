// Documentul de revizuire pentru profesor, construit în browser direct din conținutul aplicației.
// Pornit de `npm run revizuire`; adresa ?c=<capitol> face un capitol, fără parametru face foaia de început.
import '../../src/styles/main.css';
import './revizuire.css';
import { chapters } from '../../src/chapters/registry';
import { h, rich } from '../../src/core/dom';
import { makeRng } from '../../src/core/rng';
import { num } from '../../src/core/format';
import { mm } from '../../src/math/mathml';
import { installExplain, setLessonTitles, closeExplain } from '../../src/core/explain';
import { findMeta, lessonTitle } from '../../src/chapters/catalog';
import type { Chapter, LessonDef, QuestionGen, Question, ExamGen, ExamProblem } from '../../src/core/types';
import { INTREBARI, SEMNE, type Semn } from './semne';

declare global {
  interface Window {
    revizuire: Promise<{ erori: string[]; lectii: number; probleme: number; semne: number; nealese: number }>;
  }
}

const SAMPLE = 5;
const erori: string[] = [];
let lessonsDone = 0;
let problemsDone = 0;
let marksDone = 0;
let unsampled = 0;

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const h3 = (text: string) => h('h3', {}, text);
const label = (text: string) => h('p', { class: 'rv-label' }, text);
const html = (tag: 'div' | 'p' | 'li' | 'span', content: string, cls?: string) => rich(tag, content, cls);

/** Locul în care scrie profesorul: bifă și rânduri. */
function comments(what: string): HTMLElement {
  return h(
    'div',
    { class: 'rv-comments' },
    h('p', {}, h('span', { class: 'rv-box' }), ` ${what} e în regulă `, h('span', { class: 'rv-box' }), ' de schimbat'),
    label('Observații:'),
    h('div', { class: 'rv-lines' }),
  );
}

function marks(list: Semn[] | undefined): Node[] {
  if (!list?.length) return [];
  marksDone += list.length;
  return [
    h(
      'div',
      { class: 'rv-unsure' },
      h('p', { class: 'rv-unsure-head' }, 'Nu sunt sigur — de verificat cu atenție'),
      h('ol', {}, ...list.map((s) => h('li', {}, s.text ? h('q', {}, s.text) : '', s.text ? ' ' : '', s.de))),
    ),
  ];
}

/** Desenele și scenele interactive, înghețate: copia lor, fără comenzi. */
function freeze(host: Element): Node[] {
  return [...host.querySelectorAll('svg.board, svg')]
    .filter((s) => !s.parentElement?.closest('svg') && s.getBoundingClientRect().width > 60)
    .map((s) => h('div', { class: 'rv-fig' }, s.cloneNode(true) as Element));
}

/** Textul unei componente interactive, fără butoane, câmpuri și desene. */
function words(host: Element): Node[] {
  const copy = host.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('svg, button, input, select, textarea, [hidden]').forEach((x) => x.remove());
  // copia nu e afișată, deci despărțim noi rândurile și căsuțele, ca textele să nu se lipească
  copy.querySelectorAll('div, p, li, tr, td, th, dt, dd, span, label').forEach((x) => x.after(' '));
  const text = (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
  return text ? [h('p', { class: 'rv-live' }, text)] : [];
}

/** Apasă pe fiecare element al desenului și citește explicația care se deschide. */
async function popups(host: Element): Promise<Node[]> {
  const seen = new Set<string>();
  const out: Node[] = [];
  for (const el of host.querySelectorAll('.xp')) {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await frame();
    const panel = document.querySelector('.xp-panel:not([hidden])');
    if (!panel) continue;
    const part = (sel: string) => panel.querySelector(sel)?.innerHTML ?? '';
    const title = panel.querySelector('.xp-title')?.textContent ?? '';
    const item = h('div', { class: 'rv-term' }, h('p', {}, h('b', {}, title)));
    if (part('.xp-live')) item.appendChild(html('p', part('.xp-live'), 'rv-live'));
    item.appendChild(html('div', part('.xp-short')));
    for (const tab of panel.querySelectorAll<HTMLButtonElement>('.xp-tabs button')) {
      tab.click();
      item.append(label(tab.textContent ?? ''), html('div', panel.querySelector('.xp-body')?.innerHTML ?? ''));
    }
    const key = item.textContent ?? '';
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
    closeExplain();
    (panel as HTMLElement).hidden = true;
  }
  return out;
}

/** O problemă generată, cu răspunsul calculat de cod și tot ce i se spune elevului. */
function question(q: Question): Node[] {
  const out: Node[] = [html('div', q.prompt)];
  if (q.figure) out.push(h('div', { class: 'rv-fig' }, q.figure()));
  const hints = (q as { hints?: string[] }).hints;
  if (hints?.length) out.push(label('Indicii:'), h('ol', {}, ...hints.map((x) => html('li', x))));
  const wrong = (list: { value: string; msg: string }[]) =>
    list.length ? [label('Greșeli recunoscute (ce scrie elevul → ce i se spune):'), h('ul', {}, ...list.map((m) => html('li', `${m.value} → ${m.msg}`)))] : [];
  const options = (list: { text: string; correct?: boolean; why?: string }[]) =>
    h('ul', {}, ...list.map((o) => html('li', `${o.correct ? '<b>[corect]</b> ' : ''}${o.text}${o.why ? ` <span class="rv-why">— ${o.why}</span>` : ''}`)));
  const explain = (text: string) => out.push(label('Rezolvare:'), html('div', text));
  if (q.type === 'numeric') {
    out.push(html('p', `<b>Răspuns:</b> ${num(q.answer)}${q.unit === '°' ? '' : ' '}${q.unit}`));
    explain(q.explain);
    out.push(...wrong(q.mistakes.map((m) => ({ value: num(m.value), msg: m.msg }))));
  } else if (q.type === 'expr') {
    out.push(html('p', `<b>Răspuns:</b> ${mm(q.answer)}`));
    explain(q.explain);
    out.push(...wrong(q.mistakes.map((m) => ({ value: mm(m.expr), msg: m.msg }))));
  } else if (q.type === 'choice') {
    out.push(options(q.options));
    explain(q.explain);
  } else if (q.type === 'find-error') {
    out.push(h('ol', {}, ...q.steps.map((s, i) => html('li', `${s}${i === q.wrongIndex ? ' <b>[pasul greșit]</b>' : ''}`))), label('De ce e greșit:'), options(q.reasons));
    explain(q.explain);
  } else {
    for (const p of q.parts) {
      out.push(html('p', `<b>${p.label}</b> ${p.prompt} <b>Răspuns:</b> ${num(p.answer)} ${p.unit}`), html('div', p.explain), ...wrong(p.mistakes.map((m) => ({ value: num(m.value), msg: m.msg }))));
    }
  }
  return out;
}

function exam(p: ExamProblem): Node[] {
  const out: Node[] = [html('div', p.prompt)];
  if (p.figure) out.push(h('div', { class: 'rv-fig' }, p.figure()));
  for (const part of p.parts) out.push(html('p', `<b>${part.label}</b> ${part.task}`), h('ul', {}, ...part.barem.map((b) => html('li', `${b.text} <b>(${b.points} p)</b>`))));
  return out;
}

/** Cinci probleme din feluri cât mai diferite, mereu aceleași (numerele vin dintr-un seed fix). */
function sample(l: LessonDef): { kind: string; body: () => Node[] }[] {
  const p = l.practice ?? {};
  const groups: [string, (QuestionGen | ExamGen)[]][] = [
    ['quiz', l.quiz ?? []],
    ['exercițiu', l.exercises ?? []],
    ['în mai mulți pași', p.multi ?? []],
    ['găsește greșeala', p.findError ?? []],
    ['ca la Evaluarea Națională', p.exam ?? []],
    ['fără desen dat', p.draw ?? []],
  ];
  const picked: { kind: string; body: () => Node[] }[] = [];
  const total = groups.reduce((s, [, g]) => s + g.length, 0);
  for (let round = 0; picked.length < Math.min(SAMPLE, total); round++) {
    for (const [kind, gens] of groups) {
      const gen = gens[round];
      if (!gen || picked.length >= SAMPLE) continue;
      const seed = 4821 + picked.length * 97;
      picked.push({ kind, body: () => (kind === 'ca la Evaluarea Națională' ? exam((gen as ExamGen).make(makeRng(seed))) : question((gen as QuestionGen).make(makeRng(seed)) as Question)) });
    }
  }
  // generatoarele cu mai puțin de cinci pe lecție se repetă cu alte numere
  const all = groups.flatMap(([kind, g]) => g.map((gen) => ({ kind, gen })));
  for (let i = 0; picked.length < SAMPLE && all.length; i++) {
    const { kind, gen } = all[i % all.length];
    const seed = 9001 + i * 131;
    picked.push({ kind, body: () => (kind === 'ca la Evaluarea Națională' ? exam((gen as ExamGen).make(makeRng(seed))) : question((gen as QuestionGen).make(makeRng(seed)) as Question)) });
  }
  unsampled += Math.max(0, total - SAMPLE);
  return picked;
}

async function lesson(c: Chapter, l: LessonDef, n: number, work: HTMLElement): Promise<HTMLElement> {
  const key = `${c.id}/${l.id}`;
  const art = h('article', { class: 'rv-lesson' }, h('h2', {}, `${n}. ${l.title}`), l.scope ? h('p', { class: 'rv-live' }, l.scope) : '');
  const add = (title: string, ...nodes: Node[]) => art.append(h3(title), ...nodes);
  const stage = (): HTMLElement => {
    const host = h('div', {});
    work.replaceChildren(host);
    return host;
  };
  const note = (k: keyof NonNullable<LessonDef['margin']>) => (l.margin?.[k] ? [html('p', `Notă pe margine: ${l.margin[k]}`, 'rv-live')] : []);

  add('Regula', html('div', l.statement), ...(l.formula ? [html('div', l.formula, 'formula')] : []), ...note('statement'));

  if (l.explore) {
    const host = stage();
    l.explore.mount(host);
    await frame();
    await frame();
    const figs = freeze(host);
    const text = words(host);
    const pops = await popups(host);
    add('Desenul interactiv', ...(l.explore.title ? [h('p', {}, h('b', {}, l.explore.title))] : []), html('p', l.explore.intro), ...figs, ...text, ...(pops.length ? [label('Explicațiile care se deschid pe desen:'), ...pops] : []), ...note('explore'));
  }

  if (l.proof) {
    const { scene, steps } = l.proof.build(0);
    stage().appendChild(scene.svg);
    const list = h('ol', {});
    for (const s of steps) {
      await s.apply(scene, false);
      list.appendChild(html('li', `${s.text}${s.why ? `<br><span class="rv-why">De ce? ${s.why}</span>` : ''}`));
    }
    add(l.proof.title ? `${l.proof.title}, pas cu pas` : 'Demonstrația, pas cu pas', ...(l.proof.intro ? [html('p', l.proof.intro)] : []), list, h('div', { class: 'rv-fig' }, scene.svg.cloneNode(true) as Element), ...note('proof'));
  }
  for (const p of l.schoolProofs ?? []) {
    add(`Demonstrația ca în caiet: ${p.title}${p.tag ? ` (${p.tag})` : ''}`, html('p', `<b>Ipoteză:</b> ${p.ipoteza}`), html('p', `<b>Concluzie:</b> ${p.concluzie}`), h('ol', {}, ...p.pasi.map((x) => html('li', x))));
  }

  if (l.example) {
    const ex = l.example;
    add(
      'Problema rezolvată',
      html('div', ex.problem),
      ...(ex.figure ? [h('div', { class: 'rv-fig' }, ex.figure())] : []),
      h('ol', {}, ...ex.steps.map((s, i) => html('li', `${s}${ex.why?.[i] ? `<br><span class="rv-why">De ce? ${ex.why[i]}</span>` : ''}`))),
      html('p', ex.answer),
      ...note('example'),
    );
  }

  for (const extra of l.extra ?? []) {
    const host = stage();
    extra.mount(host);
    await frame();
    add(extra.title, ...freeze(host), ...words(host));
  }

  if (l.pitfalls?.length) {
    add('Greșeli frecvente', h('ul', {}, ...l.pitfalls.map((p) => h('li', {}, html('p', `<b>Scrie elevul:</b> ${p.wrong}`), html('p', `<b>De ce e greșit:</b> ${p.why}`), html('p', `<b>Corect:</b> ${p.right}`)))), ...note('pitfalls'));
  }

  if (l.life || l.lifeScene) {
    const nodes: Node[] = l.life ? [html('div', l.life)] : [];
    if (l.lifeScene) {
      const host = stage();
      l.lifeScene.mount(host);
      await frame();
      await frame();
      nodes.push(h('p', {}, h('b', {}, l.lifeScene.title)), html('p', l.lifeScene.intro), ...freeze(host), ...words(host));
    }
    add('Unde apare în viața reală', ...nodes, ...note('life'));
  }

  const links = [...(l.links?.needs ?? []).map((k) => ['folosește', k] as const), ...(l.links?.next ?? []).map((k) => ['pregătește', k] as const), ...(l.links?.related ?? []).map((k) => ['vezi și', k] as const)];
  if (links.length) add('Legături', h('ul', {}, ...links.map(([how, k]) => html('li', `${how}: ${findMeta(k.chapter)?.lessons.find((x) => x.id === k.lesson)?.title ?? k.lesson}${k.why}`))), ...note('links'));
  for (const k of ['exercises', 'quiz'] as const) art.append(...note(k));

  const problems = sample(l);
  if (problems.length) {
    add(`Eșantion: ${problems.length} probleme generate, cu răspunsuri`);
    problems.forEach((p, i) => {
      problemsDone++;
      art.appendChild(h('section', { class: 'rv-problem' }, h('p', {}, h('b', {}, `Problema ${i + 1}`), ` · ${p.kind}`), ...p.body()));
    });
  }

  // semnele „nu sunt sigur” trebuie să trimită la un text care chiar există în lecție
  const mine = SEMNE[key];
  const text = (art.textContent ?? '').replace(/\s+/g, ' ');
  for (const s of mine ?? []) if (s.text && !text.includes(s.text)) erori.push(`${key}: nu găsesc „${s.text}”`);
  const heading = art.querySelector('h2')!;
  heading.after(...marks(mine));
  art.appendChild(comments('lecția'));
  // butoanele din text („apasă ca să afli”) rămân text obișnuit
  art.querySelectorAll('button').forEach((b) => (b.closest('svg') ? b.remove() : b.replaceWith(...b.childNodes)));
  lessonsDone++;
  return art;
}

async function chapterDoc(c: Chapter, root: HTMLElement, work: HTMLElement): Promise<void> {
  document.title = `Revizuire · ${c.title}`;
  root.append(h('h1', {}, c.title), h('p', {}, `${c.subject === 'algebra' ? 'Algebră' : 'Geometrie'}, ${c.grade}. ${c.blurb}`));
  for (const n of c.notes ?? []) root.appendChild(html('p', `Notă pe pagina capitolului: ${n.text}`, 'rv-live'));
  root.append(...marks(SEMNE[c.id]));
  // aceeași numerotare ca în aplicație: dacă prima lecție e introductivă, ea are numărul 0
  const first = c.lessons[0].kind === 'intro' ? 0 : 1;
  for (const [i, l] of c.lessons.entries()) root.appendChild(await lesson(c, l, first + i, work));
  if (c.glossary?.length) {
    root.appendChild(h('h2', { class: 'rv-newpage' }, 'Dicționarul capitolului'));
    for (const e of c.glossary) {
      const item = h('div', { class: 'rv-term' }, h('p', {}, h('b', {}, e.title)), html('div', e.short));
      for (const [name, value] of [['Pe larg', e.long], ['De ce e adevărat', e.why], ['Nu am înțeles', e.alt]] as const) if (value) item.append(label(name), html('div', value));
      root.appendChild(item);
    }
    const text = (root.textContent ?? '').replace(/\s+/g, ' ');
    for (const s of SEMNE[`${c.id}#dictionar`] ?? []) if (s.text && !text.includes(s.text)) erori.push(`${c.id}#dictionar: nu găsesc „${s.text}”`);
    root.append(...marks(SEMNE[`${c.id}#dictionar`]), comments('dicționarul'));
  }
  root.querySelectorAll('button').forEach((b) => (b.closest('svg') ? b.remove() : b.replaceWith(...b.childNodes)));
}

/**
 * Problemele la care același număr greșit are două explicații: elevul o vede numai pe prima.
 * Pentru fiecare fel de problemă, un exemplu găsit în primele 200 de seturi de numere.
 */
function overlaps(): HTMLElement[] {
  const out: HTMLElement[] = [];
  const seen = new Set<QuestionGen>();
  for (const c of chapters)
    for (const l of c.lessons) {
      const p = l.practice ?? {};
      for (const gen of [...(l.quiz ?? []), ...(l.exercises ?? []), ...(p.multi ?? []), ...(p.draw ?? [])]) {
        if (seen.has(gen)) continue;
        seen.add(gen);
        for (let seed = 1; seed <= 200; seed++) {
          const q = gen.make(makeRng(seed)) as Question;
          const parts =
            q.type === 'numeric'
              ? [{ ask: q.prompt, unit: q.unit, answer: num(q.answer), list: q.mistakes.map((m) => [num(m.value), m.msg]) }]
              : q.type === 'multi'
                ? q.parts.map((x) => ({ ask: `${q.prompt} ${x.label} ${x.prompt}`, unit: x.unit, answer: num(x.answer), list: x.mistakes.map((m) => [num(m.value), m.msg]) }))
                : q.type === 'expr'
                  ? [{ ask: q.prompt, unit: '', answer: mm(q.answer), list: q.mistakes.map((m) => [mm(m.expr), m.msg]) }]
                  : [];
          const hit = parts
            .flatMap((x) => x.list.map(([value, msg], i) => ({ ...x, value, first: x.list.slice(0, i).find(([v, other]) => v === value && other !== msg)?.[1], second: msg })))
            .find((x) => x.first !== undefined);
          if (!hit) continue;
          out.push(
            h(
              'section',
              { class: 'rv-problem' },
              h('p', {}, h('b', {}, `${out.length + 1}. ${c.title} · ${l.title}`)),
              html('div', hit.ask),
              html('p', `Răspuns corect: ${hit.answer}${hit.unit === '°' ? '' : ' '}${hit.unit}. Elevul scrie: <b>${hit.value}</b>`),
              html('p', `<span class="rv-box"></span> 1 (apare acum): ${hit.first}`),
              html('p', `<span class="rv-box"></span> 2: ${hit.second}`),
            ),
          );
          break;
        }
      }
    }
  return out;
}

function startDoc(root: HTMLElement): void {
  document.title = 'Revizuire · citește întâi';
  const known = new Set(chapters.flatMap((c) => [c.id, `${c.id}#dictionar`, ...c.lessons.map((l) => `${c.id}/${l.id}`)]));
  for (const key of Object.keys(SEMNE)) if (!known.has(key)) erori.push(`semn pentru o lecție care nu există: ${key}`);
  const where = (key: string) => {
    const [id, l] = key.split('#')[0].split('/');
    const c = chapters.find((x) => x.id === id);
    return `${c?.title ?? id}${l ? ` · ${c?.lessons.find((x) => x.id === l)?.title ?? l}` : key.includes('#') ? ' · dicționar' : ''}`;
  };
  const count = chapters.reduce((s, c) => s + c.lessons.length, 0);
  const double = overlaps();
  root.append(
    h('h1', {}, 'Revizuirea conținutului'),
    h('p', {}, `Aplicația „Matematică distractivă”: ${chapters.length} capitole, ${count} lecții. Câte un fișier pentru fiecare capitol.`),
    h('h2', {}, 'Ce găsiți în fiecare lecție'),
    h(
      'ul',
      {},
      ...[
        'regula, desenul interactiv cu explicațiile lui, demonstrațiile, problema rezolvată, greșelile frecvente, exemplul din viața reală;',
        'cinci probleme generate de aplicație, cu răspunsurile calculate de cod și cu mesajele pentru greșeli;',
        'un chenar „Nu sunt sigur” unde e cazul, și loc de observații la sfârșit.',
      ].map((t) => h('li', {}, t)),
    ),
    h('h2', {}, 'Ce nu intră aici'),
    h('p', {}, 'Aplicația poate genera alte numere de oricâte ori și are mai multe feluri de probleme pe lecție decât cele cinci din eșantion. Desenele sunt arătate într-o singură poziție, iar textele care se schimbă când tragi de un colț apar numai pentru poziția de pornire.'),
    h('p', {}, 'Lipsa unui chenar „Nu sunt sigur” nu garantează că lecția e corectă: textele n-au fost verificate de un profesor și n-au fost comparate cu manualele.'),
    h('h2', {}, 'Întrebări de hotărât'),
    ...INTREBARI.map((q, i) => h('section', { class: 'rv-problem' }, h('p', {}, h('b', {}, `${i + 1}. ${q.titlu}`)), h('p', {}, q.ce), h('p', { class: 'rv-ask' }, q.intreb), h('div', { class: 'rv-lines rv-short' }))),
    h('h2', { class: 'rv-newpage' }, 'Toate locurile marcate „Nu sunt sigur”'),
    h('ol', {}, ...Object.entries(SEMNE).flatMap(([key, list]) => list.map((s) => h('li', {}, h('b', {}, where(key)), ': ', s.text ? h('q', {}, s.text) : '', s.text ? ' ' : '', s.de)))),
    ...(double.length
      ? [
          h('h2', { class: 'rv-newpage' }, 'Aceeași greșeală, două explicații'),
          h('p', {}, 'La problemele de mai jos, la unele numere, același răspuns greșit se poate obține din două greșeli diferite. Aplicația arată prima explicație. Bifați-o pe cea mai potrivită, sau scrieți una care să le cuprindă pe amândouă.'),
          ...double,
        ]
      : []),
    h('h2', {}, 'Verificat de'),
    h('p', {}, 'Numele: ______________________   Data: ______________'),
  );
}

installExplain();
setLessonTitles(lessonTitle);

window.revizuire = (async () => {
  const root = h('main', { class: 'rv' });
  // aici se montează componentele interactive cât le citim; nu apare în document
  const work = h('div', { class: 'rv-work' });
  document.body.replaceChildren(root, work);
  const id = new URLSearchParams(location.search).get('c');
  if (id) {
    const c = chapters.find((x) => x.id === id);
    if (!c) throw new Error(`capitol necunoscut: ${id}`);
    await chapterDoc(c, root, work);
  } else startDoc(root);
  work.remove();
  document.querySelectorAll('.xp-panel').forEach((x) => x.remove());
  await document.fonts.ready;
  return { erori, lectii: lessonsDone, probleme: problemsDone, semne: marksDone, nealese: unsampled };
})();
