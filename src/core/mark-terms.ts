// Marchează în text prima apariție a unor expresii ca termeni apăsabili, fără să strice HTML-ul
// și fără să marcheze în interiorul altui buton.
import { g } from './glossary';

export type TermMark = [phrase: string, glossId: string];

const LETTER = /[a-zA-ZăâîșțĂÂÎȘȚ]/;

export function markTerms(html: string, marks: TermMark[]): string {
  // bucăți: etichete HTML și text, alternativ
  const parts = html.split(/(<[^>]+>)/);
  const done = new Set<string>();
  let inButton = 0;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.startsWith('<')) {
      if (/^<button[\s>]/.test(part)) inButton++;
      else if (part === '</button>') inButton--;
      continue;
    }
    if (inButton > 0 || !part) continue;
    // în bucata asta alegem potrivirile care nu se suprapun, în ordinea din listă
    const found: { at: number; len: number; id: string }[] = [];
    for (const [phrase, id] of marks) {
      if (done.has(id)) continue;
      let at = part.toLowerCase().indexOf(phrase.toLowerCase());
      // doar cuvinte întregi
      while (at >= 0 && (LETTER.test(part[at - 1] ?? ' ') || LETTER.test(part[at + phrase.length] ?? ' '))) at = part.toLowerCase().indexOf(phrase.toLowerCase(), at + 1);
      if (at < 0 || found.some((f) => at < f.at + f.len && f.at < at + phrase.length)) continue;
      found.push({ at, len: phrase.length, id });
      done.add(id);
    }
    found.sort((a, b) => b.at - a.at);
    let text = part;
    for (const f of found) text = text.slice(0, f.at) + g(f.id, text.slice(f.at, f.at + f.len)) + text.slice(f.at + f.len);
    parts[i] = text;
  }
  return parts.join('');
}
