// Fiecare termen subliniat din lecții are intrare în Dicționar.
/// <reference types="vite/client" />
import { describe, it, expect } from 'vitest';
import { chapters } from '../../src/chapters/registry';
import { allGlossary, glossEntry } from '../../src/core/glossary';
import { makeRng } from '../../src/core/rng';
import type { ExamGen, QuestionGen } from '../../src/core/types';

const sources = Object.entries(import.meta.glob(['../../src/**/*.ts', '!../../src/**/*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>);

describe('termenii subliniați', () => {
  it('Dicționarul e încărcat', () => expect(allGlossary().length).toBeGreaterThan(100));

  it('în codul lecțiilor: g(…), simbolurile și listele de termeni trimit la intrări care există', () => {
    const missing: string[] = [];
    let found = 0;
    for (const [file, code] of sources) {
      const ids = [
        ...code.matchAll(/(?<![\w.])g\(\s*'([^']+)'/g),
        ...code.matchAll(/(?<![\w.])sym\(\s*'[^']*'\s*,\s*(?:'[^']*'|`[^`]*`)\s*,\s*'([^']+)'/g),
        ...code.matchAll(/data-g="([a-z0-9-]+)"/g),
      ].map((m) => m[1]);
      // listele „terms” din extras.ts: perechi [expresia din text, id-ul termenului]
      for (const block of code.matchAll(/terms:\s*\[([\s\S]*?)\n\s*\],/g)) ids.push(...[...block[1].matchAll(/\[\s*'(?:\\'|[^'])*'\s*,\s*'([^']+)'\s*\]/g)].map((m) => m[1]));
      for (const id of ids) {
        found++;
        if (!glossEntry(id)) missing.push(`${file.replace('../../src/', '')}: „${id}”`);
      }
    }
    expect(found).toBeGreaterThan(150);
    expect([...new Set(missing)]).toEqual([]);
  });

  it('în textele lecțiilor și ale problemelor generate (200 de seed-uri)', () => {
    const missing = new Set<string>();
    let found = 0;
    const scan = (where: string, text: string) => {
      for (const m of text.matchAll(/data-g=\\?"([^"\\]+)/g)) {
        found++;
        if (!glossEntry(m[1])) missing.add(`${where}: „${m[1]}”`);
      }
    };
    for (const c of chapters)
      for (const l of c.lessons) {
        const where = `${c.id}/${l.id}`;
        scan(where, JSON.stringify(l));
        const p = l.practice ?? {};
        const gens: (QuestionGen | ExamGen)[] = [...(l.quiz ?? []), ...(l.exercises ?? []), ...(p.findError ?? []), ...(p.multi ?? []), ...(p.draw ?? []), ...(p.exam ?? [])];
        for (const gen of gens) for (let seed = 1; seed <= 200; seed++) scan(where, JSON.stringify(gen.make(makeRng(seed))));
      }
    expect(found).toBeGreaterThan(150);
    expect([...missing]).toEqual([]);
  });
});
