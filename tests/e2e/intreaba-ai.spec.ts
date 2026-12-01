// „Întreabă un AI”. Cât timp butonul e oprit, nu apare nicăieri. Când e pornit: există la fiecare lecție,
// textul iese citibil, nivelul schimbă întrebarea, nimic nu pleacă singur.
import { test, expect } from '@playwright/test';
import { chapters } from '../../src/chapters/registry';
import { ENABLE_AI_HELP } from '../../src/core/flags';
import { ASSISTANTS } from '../../src/core/ai-prompt';

test.describe('butonul oprit', () => {
  test.skip(ENABLE_AI_HELP, 'butonul e pornit');

  test('nicio lecție și nicio pagină de test nu trimite spre un asistent AI', async ({ page }) => {
    test.setTimeout(240_000);
    await page.goto('/');
    for (const c of chapters)
      for (const path of [...c.lessons.map((l) => `${c.id}/${l.id}`), `${c.id}/test`]) {
        await page.goto(`/#/${path}`);
        await expect(page.locator('main h1'), path).toBeVisible();
        await expect(page.locator('#ai, .ai-jump'), path).toHaveCount(0);
        await expect(page.locator('a[href*="chatgpt"], a[href*="claude.ai"]'), path).toHaveCount(0);
      }
  });

  test('pagina de confidențialitate nu vorbește despre ChatGPT sau Claude', async ({ page }) => {
    await page.goto('/#/confidentialitate');
    await expect(page.locator('main')).toContainText('Când deschizi site-ul.');
    await expect(page.locator('main')).not.toContainText(/ChatGPT|Claude|Întreabă un AI/);
  });
});

test.describe('butonul pornit', () => {
test.skip(!ENABLE_AI_HELP, 'butonul e oprit (core/flags)');

const LESSONS = ['trapez/aria-si-perimetrul', 'triunghi/ce-este-triunghiul', 'numere-reale/scoaterea-factorilor', 'numere-reale/ecuatia-x-patrat', 'relatii-metrice/rezolvarea-triunghiului', 'date/distanta-dintre-puncte'];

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

test('fiecare lecție are secțiunea', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('/');
  for (const c of chapters)
    for (const l of c.lessons) {
      await page.goto(`/#/${c.id}/${l.id}`);
      await expect(page.locator('#ai h2'), l.id).toContainText('Întreabă un AI');
    }
});
});
