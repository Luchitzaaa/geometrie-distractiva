// Dicționarul: ordine alfabetică, fiecare termen cu legătură spre o lecție în care chiar apare.
import { test, expect } from '@playwright/test';
import { scrollThrough } from './helpers';

/** Litere mici, fără diacritice, spații simple. */
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');

/** Termenul apare în text, și în forme flexionate („catete” pentru „catetă”). */
function mentions(text: string, names: string[]): boolean {
  return names.some((name) => {
    const words = fold(name.replace(/\(.*?\)/g, '')).trim().split(' ').filter(Boolean);
    const stems = words.map((w) => (w.length > 4 ? w.slice(0, -2) : w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-z]*');
    // între cuvintele termenului poate sta cel mult un cuvânt scurt
    return words.length > 0 && new RegExp(stems.join('[^a-z0-9]{1,12}(?:[a-z]{1,4}[^a-z0-9]{1,12})?')).test(text);
  });
}

test('lista e alfabetică și fiecare termen are o legătură spre o lecție', async ({ page }) => {
  await page.goto('/#/dictionar');
  await page.locator('.dict-term').first().waitFor();
  const titles = await page.locator('.dict-term').allInnerTexts();
  expect(titles.length).toBeGreaterThan(100);
  expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, 'ro')));
  expect(new Set(titles).size).toBe(titles.length);
  const without = await page.locator('.dict li').evaluateAll((items) => items.filter((li) => !li.querySelector('.dict-where a')).map((li) => li.querySelector('.dict-term')!.textContent));
  expect(without).toEqual([]);
  // numele capitolului nu apare de două ori într-o etichetă („Triunghiul: Triunghiul: …”)
  const labels = await page.locator('.dict-where a').allTextContents();
  expect(labels.filter((l) => /^([^:]+): \1(?=[ :]|$)/.test(l))).toEqual([]);
  expect(labels).toContain('Triunghiul: elemente și clasificare');
});

test('fiecare legătură din Dicționar duce la o lecție în care termenul apare', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('/#/dictionar');
  await page.locator('.dict-term').first().waitFor();
  const terms = await page.evaluate(async () => {
    const path = '/src/core/glossary.ts';
    const { allGlossary } = await import(/* @vite-ignore */ path);
    return (allGlossary() as { id: string; title: string; aliases?: string[]; see?: { chapter: string; lesson: string }[] }[]).map((e) => ({ id: e.id, names: [e.title, ...(e.aliases ?? [])], see: e.see ?? [] }));
  });
  const lessons = new Map<string, typeof terms>();
  for (const t of terms) for (const s of t.see) lessons.set(`${s.chapter}/${s.lesson}`, [...(lessons.get(`${s.chapter}/${s.lesson}`) ?? []), t]);
  const missing: string[] = [];
  for (const [lesson, wanted] of lessons) {
    await page.goto('about:blank');
    await page.goto(`/#/${lesson}`);
    await scrollThrough(page);
    // pașii demonstrației apar în pagină pe rând, deci îi luăm din lecție, pe toți
    const steps = await page.evaluate(async (key) => {
      const path = '/src/chapters/registry.ts';
      const { chapters } = await import(/* @vite-ignore */ path);
      const [c, l] = key.split('/');
      const proof = chapters.find((x: { id: string }) => x.id === c).lessons.find((x: { id: string }) => x.id === l).proof;
      return proof ? (proof.build(0).steps as { text: string; why?: string }[]).map((s) => `${s.text} ${s.why ?? ''}`).join(' ').replace(/<[^>]+>/g, '') : '';
    }, lesson);
    const text = fold(`${(await page.locator('main article').textContent()) ?? ''} ${steps}`);
    for (const t of wanted) if (!(await page.locator(`main [data-g="${t.id}"]`).count()) && !mentions(text, t.names)) missing.push(`${t.names[0]} → ${lesson}`);
  }
  expect(missing).toEqual([]);
});
