// Secțiunea „Întreabă un AI” de la fiecare lecție: „n-am înțeles” și întrebări în plus pe patru niveluri.
import { h } from './dom';
import { ASSISTANTS, LEVELS, explainPrompt, quizPrompt, fitForLink, type LessonInfo, type Level } from './ai-prompt';
import type { Chapter, LessonDef } from './types';

const SUPER: Record<string, string> = { '2': '²', '3': '³' };

/** HTML-ul unei lecții (cu formule MathML și tabele) ca text pe care îl poate citi oricine. */
export function plainText(html: string): string {
  const box = document.createElement('div');
  box.innerHTML = html;
  const walk = (node: Node): string => {
    if (node.nodeType === 3) return node.textContent ?? '';
    if (!(node instanceof Element)) return '';
    const parts = [...node.childNodes].map(walk);
    const kids = [...node.children].map(walk);
    const wrap = (t: string) => (/^[\wăâîșțπ]+$/i.test(t) ? t : `(${t})`);
    switch (node.localName) {
      case 'msup':
        return `${kids[0]}${SUPER[kids[1]] ?? `^${kids[1]}`}`;
      case 'msqrt': {
        const inside = parts.join('');
        return `√${wrap(inside)}`;
      }
      case 'mfrac':
        return `${wrap(kids[0])}/${wrap(kids[1])}`;
      case 'mo': {
        const op = parts.join('');
        if (op === '⁢') return ''; // înmulțirea nevăzută
        // un semn de la începutul unei expresii (−√a) stă lipit; între doi termeni primește spații
        const sign = (op === '−' || op === '±') && !node.previousElementSibling;
        return !sign && /^[=≠≈<>≤≥+−·:±]$/.test(op) ? ` ${op} ` : op;
      }
      case 'br':
        return '\n';
      case 'p':
      case 'tr':
      case 'li':
      case 'div':
      case 'table':
        return `\n${parts.join('')}\n`;
      case 'td':
      case 'th':
        return `${parts.join('')} `;
      default:
        return parts.join('');
    }
  };
  return walk(box)
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

export function aiHelp(chapter: Chapter, lesson: LessonDef): Node[] {
  const info: LessonInfo = {
    grade: chapter.grade,
    chapter: chapter.title,
    lesson: lesson.title,
    content: plainText(`${lesson.statement}${lesson.formula ? `<p>${lesson.formula}</p>` : ''}`),
  };

  /** Butoanele pentru un fel de întrebare, plus textul la vedere. `refresh` îl rescrie. */
  const panel = (build: (i: LessonInfo) => string) => {
    const status = h('p', { class: 'ai-status', role: 'status', 'aria-live': 'polite' });
    const preview = h('textarea', { class: 'ai-text', readonly: true, rows: '8', 'aria-label': 'textul întrebării' });
    const copy = (done: string) => {
      const fail = 'Nu s-a putut copia singur. Deschide „Vezi textul” și copiază-l de acolo.';
      if (!navigator.clipboard) return void (status.textContent = fail);
      navigator.clipboard.writeText(preview.value).then(
        () => (status.textContent = done),
        () => (status.textContent = fail),
      );
    };
    const links = ASSISTANTS.map((a) => {
      const link = h('a', { class: 'btn ai-open', target: '_blank', rel: 'noopener noreferrer' }, `Deschide ${a.name}`);
      link.addEventListener('click', () => copy(`Am copiat întrebarea. Dacă în ${a.name} căsuța e goală, lipește-o acolo și apasă trimite.`));
      return { link, url: a.url };
    });
    const copyBtn = h('button', { type: 'button', class: 'linkish' }, 'doar copiază întrebarea');
    copyBtn.addEventListener('click', () => copy('Am copiat întrebarea. O poți lipi în orice asistent.'));
    const refresh = () => {
      preview.value = build(info);
      const short = fitForLink(info, build);
      for (const l of links) l.link.setAttribute('href', l.url(short));
      status.textContent = '';
    };
    refresh();
    return {
      refresh,
      nodes: [h('div', { class: 'ai-actions' }, ...links.map((l) => l.link), copyBtn), status, h('details', { class: 'ai-details' }, h('summary', {}, 'Vezi textul'), preview)],
    };
  };

  const unclear = h('input', { type: 'text', class: 'q-input ai-unclear', maxlength: '160', autocomplete: 'off', id: 'ai-unclear' });
  const explain = panel((i) => explainPrompt(i, unclear.value));
  unclear.addEventListener('input', explain.refresh);

  let level: Level = 'mic';
  const quiz = panel((i) => quizPrompt(i, level));
  const chips = h('div', { class: 'kind-switch', role: 'group', 'aria-label': 'cât de grele să fie întrebările' });
  for (const l of LEVELS) {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(l.id === level) }, l.label);
    b.addEventListener('click', () => {
      level = l.id;
      chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      quiz.refresh();
    });
    chips.appendChild(b);
  }

  return [
    h(
      'p',
      { class: 'ai-warning' },
      'Butoanele deschid un site din afara caietului, cu întrebarea scrisă deja; îți trebuie internet. Întâi cere voie unui părinte: ChatGPT se folosește de la 13 ani, cu acordul lui până la 18 ani, iar Claude numai de la 18 ani, deci îl deschide un adult. Nu scrie numele tău sau alte date despre tine. Un AI poate greși: compară cu lecția.',
    ),
    h('div', { class: 'ai-block ai-explain' }, h('h3', {}, 'N-ai înțeles ceva?'), h('label', { for: 'ai-unclear' }, 'Ce anume? (poți lăsa gol)'), unclear, ...explain.nodes),
    h('div', { class: 'ai-block ai-quiz' }, h('h3', {}, 'Mai vrei întrebări?'), h('p', {}, 'Alege cât de grele să fie.'), chips, ...quiz.nodes),
  ];
}
