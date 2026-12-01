// „Întreabă un AI” apare numai unde spune core/flags (sau peste tot, cu comutatorul pornit). Acolo unde e:
// textul iese citibil, nivelul schimbă întrebarea, nimic nu pleacă singur.
import { test, expect } from '@playwright/test';
import { chapters } from '../../src/chapters/registry';
import { ENABLE_AI_HELP, AI_HELP_LESSONS, hasAiHelp } from '../../src/core/flags';
import { ASSISTANTS } from '../../src/core/ai-prompt';

const ALL = chapters.flatMap((c) => c.lessons.map((l) => ({ path: `${c.id}/${l.id}`, ai: hasAiHelp(c.id, l.id) })));
const SAMPLE = ['trapez/aria-si-perimetrul', 'triunghi/ce-este-triunghiul', 'numere-reale/scoaterea-factorilor', 'numere-reale/ecuatia-x-patrat', 'relatii-metrice/rezolvarea-triunghiului', 'date/distanta-dintre-puncte'];
const LESSONS = SAMPLE.filter((path) => ALL.some((x) => x.path === path && x.ai));

test('butonul apare exact la lecțiile care îl au; testele de capitol nu îl au', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('/');
  const pages = [...ALL, ...chapters.map((c) => ({ path: `${c.id}/test`, ai: false }))];
  for (const { path, ai } of pages) {
    await page.goto(`/#/${path}`);
    await expect(page.locator('main h1'), path).toBeVisible();
    await expect(page.locator('.ai-jump'), path).toHaveCount(ai ? 1 : 0);
    await expect(page.locator('#ai'), path).toHaveCount(ai ? 1 : 0);
    if (!ai) await expect(page.locator('a[href*="chatgpt"]'), path).toHaveCount(0);
    await expect(page.locator('a[href*="claude.ai"]'), path).toHaveCount(0);
  }
});

test('confidențialitatea descrie doar ce e activ și nu pomenește de Claude', async ({ page }) => {
  await page.goto('/#/confidentialitate');
  const main = page.locator('main');
  if (ENABLE_AI_HELP) await expect(main).toContainText('Butonul este la fiecare lecție.');
  else if (AI_HELP_LESSONS.length) await expect(main).toContainText('Butonul este numai la lecția');
  else await expect(main).not.toContainText('ChatGPT'); // nicio lecție nu are butonul: pagina nu pomenește de el
  await expect(main).not.toContainText('Claude');
});

for (const path of LESSONS) {
  test(path, async ({ page }) => {
    const external: string[] = [];
    page.on('request', (r) => {
      if (!r.url().startsWith('http://localhost')) external.push(r.url());
    });
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`/#/${path}`);
    await page.getByRole('button', { name: 'N-ai înțeles? Întreabă un AI' }).click();
    const sec = page.locator('#ai');
    await expect(sec.locator('.ai-explain a.ai-open')).toHaveCount(ASSISTANTS.length);
    const query = async (selector: string) => new URL((await sec.locator(selector).first().getAttribute('href'))!).searchParams.get('q')!;

    await sec.locator('#ai-unclear').fill('pasul al doilea');
    const explain = await query('.ai-explain a.ai-open');
    expect(explain).toContain('Nu am înțeles asta: pasul al doilea');
    expect(explain).toContain('În lecție scrie:');
    expect(explain).not.toMatch(/<\/?[a-z]|&[a-z]+;|undefined|\[object/);

    const easy = await query('.ai-quiz a.ai-open');
    await sec.getByRole('button', { name: 'Olimpiadă' }).click();
    const hard = await query('.ai-quiz a.ai-open');
    expect(hard).not.toBe(easy);
    expect(hard).toContain('olimpiada de gimnaziu');

    for (const a of await sec.locator('a.ai-open').all()) {
      await expect(a).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(a).toHaveAttribute('target', '_blank');
    }
    await sec.locator('.ai-quiz summary').click();
    await sec.screenshot({ path: `test-results/ai-${path.replace('/', '-')}.png` });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    // nimic nu pleacă spre alt site până când elevul nu apasă un buton
    expect(external).toEqual([]);
  });
}

test('formulele cu radicali, puteri și tabele ajung citibile în întrebare', async ({ page }) => {
  test.skip(!ENABLE_AI_HELP, 'lecțiile acestea au butonul numai cu comutatorul pornit');
  const read = async (path: string) => {
    await page.goto('about:blank');
    await page.goto(`/#/${path}`);
    await page.locator('#ai').waitFor();
    await page.locator('#ai').scrollIntoViewIfNeeded();
    return page.locator('#ai .ai-explain textarea').inputValue();
  };
  expect(await read('numere-reale/scoaterea-factorilor')).toContain('√(a² · b) = a√b');
  expect(await read('numere-reale/ecuatia-x-patrat')).toMatch(/x²/);
  expect(await read('relatii-metrice/rezolvarea-triunghiului')).toMatch(/sin 1\/2/);
});
