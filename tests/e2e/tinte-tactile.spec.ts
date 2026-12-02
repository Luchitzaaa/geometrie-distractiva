// Pe un telefon de 375 px, orice buton sau link are o țintă de cel puțin 44 × 44 px, în toată aplicația.
// Un cuvânt apăsabil din mijlocul unei propoziții își mărește ținta cu un strat nevăzut (::after),
// ca rândul să nu se rărească; testul numără și acel strat.
import { test, expect, type Page } from '@playwright/test';

test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

const ROUTES = [
  '#/',
  '#/atelier',
  '#/triunghi',
  '#/triunghi/ce-este-triunghiul',
  '#/trapez',
  '#/trapez/linia-mijlocie',
  '#/trapez/aria-si-perimetrul',
  '#/trapez/test',
  '#/cerc/coarde-egale-paralele',
  '#/asemanare/aproximarea-distantelor',
  '#/relatii-metrice/pitagora-si-reciproca',
  '#/numere-reale/scoaterea-factorilor',
  '#/ecuatii/sisteme-substitutie',
  '#/date/poligonul-frecventelor',
  '#/dictionar',
  '#/greseli',
  '#/progres',
  '#/fisa?c=trapez&n=4&seed=1&en=1',
  '#/profesor',
  '#/confidentialitate',
  '#/despre',
];

async function tooSmall(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    // săgețile de la glisoare și mânerele din desene au testele lor; aici sunt butoanele, linkurile și câmpurile
    document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [tabindex]:not(svg)').forEach((el) => {
      if (el.closest('[hidden]') || el.closest('svg')) return;
      const target = el.matches('input[type=checkbox], input[type=radio]') && el.closest('label') ? el.closest('label')! : el;
      const r = target.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      const st = getComputedStyle(target);
      if (st.visibility === 'hidden' || st.display === 'none') return;
      const after = getComputedStyle(target, '::after');
      const w = Math.max(r.width, parseFloat(after.width) || 0);
      const h = Math.max(r.height, parseFloat(after.height) || 0);
      if (w < 43.5 || h < 43.5) out.push(`${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''} „${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24)}” ${Math.round(w)}×${Math.round(h)}`);
    });
    return out;
  });
}

for (const route of ROUTES) {
  test(`ținte de 44 px: ${route}`, async ({ page }) => {
    await page.goto(`/${route}`);
    await page.locator('main h1').first().waitFor();
    // lecțiile își construiesc secțiunile pe măsură ce ajung pe ecran
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 25));
      }
    });
    await page.waitForTimeout(300);
    expect(await tooSmall(page), `ținte prea mici pe ${route}`).toEqual([]);
  });
}

test('un cuvânt apăsabil din text se atinge și la 20 px deasupra lui', async ({ page }) => {
  await page.goto('/#/triunghi/ce-este-triunghiul');
  const term = page.locator('#statement button.gl').first();
  await term.scrollIntoViewIfNeeded();
  const box = (await term.boundingBox())!;
  const hit = await page.evaluate(
    ({ x, y }) => {
      const el = document.elementFromPoint(x, y);
      return el?.closest('button.gl') !== null || el?.classList.contains('gl') === true;
    },
    { x: box.x + box.width / 2, y: box.y + box.height / 2 - 20 },
  );
  expect(hit).toBe(true);
});
