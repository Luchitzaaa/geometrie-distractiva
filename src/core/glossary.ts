// Glosarul: toate explicațiile „apasă ca să afli”, scrise dinainte, fără server și fără AI.
// Fiecare capitol (sau materie) își adaugă termenii cu addGlossary; textele stau în fișierele capitolului.

/** O explicație, în patru straturi. Doar „Pe scurt” e obligatoriu. */
export interface Explanation {
  /** Ce se explică: un termen, un simbol, un punct din desen, un pas. */
  title: string;
  /** Cel mult 40 de cuvinte, fără cuvinte neexplicate. */
  short: string;
  /** Pe larg, cu un exemplu cu numere. */
  long?: string;
  /** De ce e adevărat (doar unde se poate justifica la nivel de clasa a VII-a). */
  why?: string;
  /** „Nu am înțeles”: altă comparație, nu aceeași frază reformulată. */
  alt?: string;
  /** Valoarea de acum din desen, de exemplu „Acum are 2,5 cm”. */
  live?: string;
  /** Lecțiile unde apare termenul. */
  see?: { chapter: string; lesson: string }[];
}

export interface GlossEntry extends Explanation {
  id: string;
  /** Alte forme sub care se caută în Dicționar (de exemplu „baze” pentru „bază”). */
  aliases?: string[];
}

const entries = new Map<string, GlossEntry>();

export function addGlossary(list: GlossEntry[]): void {
  for (const e of list) {
    if (entries.has(e.id)) throw new Error(`Termenul „${e.id}” e definit de două ori în glosar`);
    entries.set(e.id, e);
  }
}

export const glossEntry = (id: string): GlossEntry | undefined => entries.get(id);
export const allGlossary = (): GlossEntry[] => [...entries.values()].sort((a, b) => a.title.localeCompare(b.title, 'ro'));

/** Limita pentru „Pe scurt”. */
export const SHORT_MAX_WORDS = 40;
export const wordCount = (html: string): number => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * Un termen apăsabil, de pus direct în textele lecțiilor (care sunt HTML):
 * `g('baza-mare', 'baza mare')`. Apăsat, deschide explicația din glosar.
 */
export const g = (id: string, text: string): string => `<button type="button" class="gl" data-g="${esc(id)}">${text}</button>`;

/**
 * Un simbol dintr-o formulă, legat de desen: apăsat, se aprinde și pe desen elementul cu același `data-sym`.
 * Dacă are și o intrare în glosar, se deschide și explicația.
 */
export const sym = (s: string, text = s, glossId?: string): string =>
  `<button type="button" class="gl sym" data-sym="${esc(s)}"${glossId ? ` data-g="${esc(glossId)}"` : ''}>${text}</button>`;
