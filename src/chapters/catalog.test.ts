// Cuprinsul scris separat trebuie să spună exact ce spun capitolele. Cu `npm run catalog` se rescrie.
/// <reference types="vite/client" />
import { describe, it, expect } from 'vitest';
// @ts-ignore rulează doar în Node, sub vitest; proiectul nu are tipurile Node
import { writeFileSync } from 'node:fs';
import { chapters } from './registry';
import { CATALOG, toMeta } from './catalog';
import { LOADABLE } from './loader';
import { GLOSSARIES } from './glossaries';

// ordinea din registry.ts este ordinea din cuprins
const wanted = chapters.map(toMeta);

if (import.meta.env.MODE === 'catalog') {
  writeFileSync(
    new URL('./catalog-data.ts', import.meta.url),
    `// Fișier scris automat cu \`npm run catalog\`. Nu îl modifica de mână.\nimport type { ChapterMeta } from './catalog';\n\nexport const CATALOG_DATA: ChapterMeta[] = ${JSON.stringify(wanted, null, 1)};\n`,
  );
}

describe('cuprinsul', () => {
  it.skipIf(import.meta.env.MODE === 'catalog')('se potrivește cu capitolele (altfel: npm run catalog)', () => {
    expect(CATALOG).toEqual(wanted);
  });
  it('fiecare capitol se poate încărca la cerere', () => {
    expect([...LOADABLE].sort()).toEqual(chapters.map((c) => c.id).sort());
  });
  it('glosarele tuturor capitolelor intră în glosarul comun', () => {
    for (const c of chapters) if (c.glossary) expect(GLOSSARIES, c.id).toContain(c.glossary);
  });
});
