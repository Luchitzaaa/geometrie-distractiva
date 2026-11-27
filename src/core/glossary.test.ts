// La build (npm run build rulează testele în CI): fiecare termen marcat are explicație,
// „Pe scurt” are cel mult 40 de cuvinte și niciun link din lecții nu duce nicăieri.
import { describe, it, expect } from 'vitest';
import { chapters, findChapter } from '../chapters/registry';
import { allGlossary, glossEntry, wordCount, SHORT_MAX_WORDS, g, sym } from './glossary';
import { parseHash } from './router';
import { makeRng } from './rng';
import { matches, fold } from '../pages/dictionar';

/** Tot textul unei lecții, inclusiv problemele generate pe câteva seed-uri. */
function lessonText(l: (typeof chapters)[number]['lessons'][number]): string {
  const gens = [...(l.quiz ?? []), ...(l.exercises ?? []), ...(l.practice?.findError ?? []), ...(l.practice?.multi ?? []), ...(l.practice?.draw ?? []), ...(l.practice?.exam ?? [])];
  const generated = gens.flatMap((gen) => [1, 2, 3].map((s) => JSON.stringify(gen.make(makeRng(s)))));
  return [JSON.stringify(l), ...generated].join('\n');
}

describe('glosarul', () => {
  const all = allGlossary();

  it('are termeni, fiecare cu „Pe scurt” de cel mult 40 de cuvinte', () => {
    expect(all.length).toBeGreaterThan(0);
    for (const e of all) {
      expect(e.title.trim(), e.id).not.toBe('');
      expect(wordCount(e.short), `${e.id}: „Pe scurt” are ${wordCount(e.short)} cuvinte`).toBeLessThanOrEqual(SHORT_MAX_WORDS);
      expect(wordCount(e.short), e.id).toBeGreaterThan(3);
    }
  });

  it('„Nu am înțeles” nu repetă explicația scurtă', () => {
    for (const e of all) if (e.alt) expect(fold(e.alt), e.id).not.toBe(fold(e.short));
  });

  it('textele folosesc diacriticele corecte și fără linii lungi', () => {
    for (const e of all) {
      const t = JSON.stringify(e);
      expect(/[şţŞŢ]/.test(t), `${e.id}: ş/ţ cu sedilă`).toBe(false);
      expect(/[—–]/.test(t), `${e.id}: linie lungă`).toBe(false);
    }
  });

  it('legăturile „apare în” duc la lecții care există', () => {
    for (const e of all)
      for (const s of e.see ?? []) {
        const c = findChapter(s.chapter);
        expect(c?.lessons.some((l) => l.id === s.lesson), `${e.id} → ${s.chapter}/${s.lesson}`).toBe(true);
      }
  });
});

describe('textele lecțiilor', () => {
  for (const c of chapters) {
    for (const l of c.lessons) {
      it(`${c.id}/${l.id}: termenii marcați au explicație, linkurile duc undeva`, () => {
        const text = lessonText(l);
        for (const m of text.matchAll(/data-g=\\?"([^"\\]+)\\?"/g)) expect(glossEntry(m[1]), `termenul „${m[1]}” lipsește din glosar`).toBeTruthy();
        for (const m of text.matchAll(/href=\\?"(#\/[^"\\]*)\\?"/g)) {
          const r = parseHash(m[1]);
          expect(r.name, m[1]).not.toBe('notfound');
          if (r.name === 'chapter' || r.name === 'lesson' || r.name === 'test') {
            const ch = findChapter(r.chapter);
            expect(ch, m[1]).toBeTruthy();
            if (r.name === 'lesson') expect(ch?.lessons.some((x) => x.id === r.lesson), m[1]).toBe(true);
          }
        }
      });
    }
  }
});

describe('„de ce am făcut asta?” și legăturile', () => {
  for (const c of chapters) {
    for (const l of c.lessons) {
      it(`${c.id}/${l.id}`, () => {
        // pașii demonstrațiilor au nevoie de DOM; îi verifică testul din browser (explain.spec.ts)
        const whys = (l.example?.why ?? []).filter((x): x is string => !!x);
        for (const w of whys) expect(wordCount(w), `${l.id}: „${w.slice(0, 40)}…” are ${wordCount(w)} cuvinte`).toBeLessThanOrEqual(SHORT_MAX_WORDS);
        for (const k of [...(l.links?.needs ?? []), ...(l.links?.next ?? [])]) {
          const ch = findChapter(k.chapter);
          expect(ch?.lessons.some((x) => x.id === k.lesson), `${l.id} → ${k.chapter}/${k.lesson}`).toBe(true);
          expect(k.chapter === c.id && k.lesson === l.id, `${l.id} trimite la el însuși`).toBe(false);
        }
      });
    }
  }
});

describe('ajutoarele pentru texte și Dicționarul', () => {
  it('g() și sym() fac butoane cu atributele potrivite', () => {
    expect(g('baza-mare', 'baza mare')).toBe('<button type="button" class="gl" data-g="baza-mare">baza mare</button>');
    expect(sym('B', 'B', 'baza-mare')).toContain('data-sym="B"');
    expect(sym('B', 'B', 'baza-mare')).toContain('data-g="baza-mare"');
  });

  it('căutarea merge și fără diacritice', () => {
    const e = glossEntry('baza-mica')!;
    expect(matches(e, 'baza mica')).toBe(true);
    expect(matches(e, 'BAZĂ')).toBe(true);
    expect(matches(e, 'pătrat')).toBe(false);
  });
});
