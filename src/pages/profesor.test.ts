// Etapa 3: fișe pe dificultăți, tabloul grupei, personalizarea centrului și datele de exemplu.
import { describe, it, expect } from 'vitest';
import { buildSheet, lessonPool, usedLevel } from './fisa';
import { summarize, distinctStudents } from './tablou';
import { demoFiles, DEMO_NOTE } from './demo';
import { parseProgressFile, type ProgressFile } from './progres-file';
import { parseCenter, safeLogo, saveCenter, localCenter, NAME_MAX } from '../core/center';
import { parseHash, href } from '../core/router';
import { chapters } from '../chapters/registry';

const file = (name: string | undefined, lessons: ProgressFile['progress']['lessons'], items: Record<string, unknown> = {}, exported = '2026-11-30T10:00:00Z'): ProgressFile => ({
  app: 'caiet-geometrie',
  v: 1,
  exported,
  name,
  progress: { v: 1, lessons, tests: {} },
  mistakes: { v: 1, items: items as ProgressFile['mistakes']['items'], learned: 0 },
});
const wrong = (lesson: string, what: string, box = 1, times = 1) => ({ chapter: 'trapez', lesson, gen: 'x', what, box, wrong: times });

describe('fișa pe dificultăți', () => {
  const text = (s: ReturnType<typeof buildSheet>) => JSON.stringify(s.items.map((i) => i.q.prompt));
  it('fiecare capitol dă o fișă plină, cu probleme care se scriu pe hârtie, la orice dificultate', () => {
    for (const c of chapters)
      for (const level of [undefined, 'usor', 'mediu', 'greu'] as const)
        for (const seed of [1, 99, 4821]) {
          const s = buildSheet(c, 12, seed, false, level);
          expect(s.items, `${c.id} ${level}`).toHaveLength(12);
          for (const i of s.items) expect(['numeric', 'expr', 'multi'], `${c.id} ${level}`).toContain(i.q.type);
          expect(text(s)).toBe(text(buildSheet(c, 12, seed, false, level)));
        }
  });
  it('dificultatea alege felul problemelor', () => {
    for (const c of chapters)
      for (const l of c.lessons) {
        const ids = (level: 'usor' | 'mediu' | 'greu') => lessonPool(l, level).map((g) => g.id);
        const multi = (l.practice?.multi ?? []).map((g) => g.id);
        const draw = (l.practice?.draw ?? []).map((g) => g.id);
        expect(ids('greu'), l.id).toEqual([...multi, ...draw]);
        for (const id of ids('usor')) expect([...multi, ...draw]).not.toContain(id);
        for (const g of l.exercises ?? []) expect(ids('mediu')).toContain(g.id);
      }
  });
  it('un capitol fără probleme grele le folosește pe cele medii și spune asta', () => {
    for (const c of chapters) {
      const hasHard = c.lessons.some((l) => lessonPool(l, 'greu').length);
      expect(usedLevel(c, 'greu')).toBe(hasHard ? 'greu' : 'mediu');
      expect(usedLevel(c, 'usor')).toBe('usor');
    }
  });
  it('linkul păstrează dificultatea; un link vechi, fără ea, rămâne amestecat', () => {
    const link = href.fisa('romb', 8, 55, true, 'greu');
    expect(link).toContain('&d=g');
    expect(parseHash(link)).toMatchObject({ name: 'fisa', level: 'greu', seed: 55, n: 8, en: true });
    expect(parseHash(href.fisa('romb', 8, 55, false))).toMatchObject({ level: undefined });
    expect(parseHash('#/fisa?c=trapez&d=altceva')).toMatchObject({ level: undefined });
    expect(parseHash('#/profesor')).toEqual({ name: 'profesor' });
  });
});

describe('tabloul grupei', () => {
  const ana = file('Ana', { 'trapez/linia-mijlocie': { seen: true, proof: true, ex: { a: true, b: true, c: true }, quiz: 1 } });
  const dan = file('Dan', { 'trapez/linia-mijlocie': { seen: true, quiz: 0.25 }, 'trapez/aria-si-perimetrul': { seen: true } }, { a: wrong('linia-mijlocie', 'A uitat să împartă la 2.', 1, 3) });
  const ema = file('Ema', { 'trapez/linia-mijlocie': { seen: true, quiz: 0.75 } }, { a: wrong('linia-mijlocie', 'A uitat să împartă la 2.', 2, 1) });
  const s = summarize([ana, dan, ema]);

  it('numără pe lecție cine a deschis, cine a terminat și cine are de refăcut', () => {
    const row = s.chapters[0].rows.find((r) => r.lesson === 'linia-mijlocie')!;
    expect(row).toMatchObject({ seen: 3, done: 1, redo: 1, withMistakes: 2, wrong: 4 });
    expect(row.quiz).toBeCloseTo((1 + 0.25 + 0.75) / 3, 9);
    expect(s.students.map((x) => [x.label, x.done, x.mistakes])).toEqual([['Ana', 1, 0], ['Dan', 0, 1], ['Ema', 0, 1]]);
  });
  it('pune întâi lecția cea mai grea și adună greșeala repetată la mai mulți elevi', () => {
    expect(s.hardest[0].lesson).toBe('linia-mijlocie');
    expect(s.recurring).toHaveLength(1);
    expect(s.recurring[0]).toMatchObject({ students: ['Dan', 'Ema'], wrong: 4 });
  });
  it('arată doar lecțiile atinse de cineva', () => {
    expect(s.chapters.map((c) => c.id)).toEqual(['trapez']);
    expect(s.chapters[0].rows.map((r) => r.lesson)).toEqual(['linia-mijlocie', 'aria-si-perimetrul']);
  });
  it('păstrează fișierul cel mai nou al aceluiași elev și îi numerotează pe cei fără nume', () => {
    const old = file('Ana', {}, {}, '2026-01-01T00:00:00Z');
    const { list, notes } = distinctStudents([ana, old, file(undefined, {}), file(' ', {})]);
    expect(list.map((x) => x.label)).toEqual(['Ana', 'Fără nume 1', 'Fără nume 2']);
    expect(list[0].file).toBe(ana);
    expect(notes).toHaveLength(2);
  });
  it('nu se strică la un fișier modificat de mână', () => {
    const odd = parseProgressFile(JSON.stringify({ app: 'caiet-geometrie', v: 1, progress: { v: 1, lessons: { 'trapez/linia-mijlocie': 7, 'nu/exista': { seen: true } } }, mistakes: { v: 1, items: { a: null, b: { chapter: 3 }, c: { chapter: 'trapez', lesson: 'linia-mijlocie', wrong: 'multe' } } } }));
    if (typeof odd === 'string') throw new Error(odd);
    const r = summarize([odd, file('Ion', { 'trapez/linia-mijlocie': { quiz: 40 as number } })]);
    const row = r.chapters[0].rows[0];
    expect(row.quiz).toBe(1);
    expect(row.wrong).toBe(1);
    expect(JSON.stringify(r)).not.toMatch(/NaN|undefined%/);
  });
});

describe('datele de exemplu', () => {
  const files = demoFiles();
  it('sunt aceleași de fiecare dată și spun limpede că sunt inventate', () => {
    expect(JSON.stringify(demoFiles())).toBe(JSON.stringify(files));
    expect(DEMO_NOTE).toContain('inventate');
    for (const f of files) expect(f.name).toMatch(/^Elev demo \d$/);
  });
  it('sunt fișiere valide și umplu toate părțile tabloului', () => {
    for (const f of files) expect(typeof parseProgressFile(JSON.stringify(f))).toBe('object');
    const s = summarize(files);
    expect(s.students).toHaveLength(6);
    expect(s.chapters.length).toBe(3);
    expect(s.hardest.length).toBeGreaterThan(2);
    expect(s.recurring.length).toBeGreaterThan(0);
  });
});

describe('centrul', () => {
  it('citește numele și sigla și din cheile românești ale fișierului', () => {
    expect(parseCenter({ nume: '  Centrul Pi  ', sigla: 'sigla.png' })).toEqual({ name: 'Centrul Pi', logo: 'sigla.png' });
    expect(parseCenter(null)).toEqual({ name: '', logo: '' });
    expect(parseCenter({ name: 'x'.repeat(500) }).name).toHaveLength(NAME_MAX);
  });
  it('nu acceptă o siglă de pe alt site sau altceva decât o imagine', () => {
    for (const bad of ['https://alt.site/x.png', '//alt.site/x.png', '/x.png', 'javascript:alert(1)', 'data:text/html;base64,AAAA', 'data:image/svg+xml;base64,AAAA', '../x.png', 5]) expect(safeLogo(bad), String(bad)).toBe('');
    for (const good of ['sigla.png', './img/sigla.webp', 'data:image/png;base64,iVBORw0KGgo=']) expect(safeLogo(good)).toBe(good);
  });
  it('fără stocare în browser nu se rupe nimic', () => {
    expect(localCenter()).toEqual({ name: '', logo: '' });
    expect(saveCenter({ name: 'x', logo: '' })).toBe(false);
  });
});
