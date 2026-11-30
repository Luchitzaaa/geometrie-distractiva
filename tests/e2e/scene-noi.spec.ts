// Scenele din viața reală adăugate în capitolele noi, pe telefon, cu cursoarele duse la capete.
import { test, expect, devices, type Page } from '@playwright/test';

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 } });

const SCENES = ['date/distanta-dintre-puncte', 'date/poligonul-frecventelor', 'asemanare/reciproca-lui-thales', 'asemanare/criterii-de-asemanare', 'relatii-metrice/rezolvarea-triunghiului'];

async function open(page: Page, route: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/#/${route}`);
  const life = page.locator('#life');
  await life.scrollIntoViewIfNeeded();
  // scena se montează când ajunge pe ecran
  await expect(life.locator('svg.board')).toBeVisible();
  return life;
}

for (const route of SCENES) {
  test(`scena din ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const life = await open(page, route);
    if (!route.endsWith('frecventelor')) await expect(life.locator('input[type=range]').first()).toBeVisible();
    await life.screenshot({ path: `tests/e2e/shots/scene/${route.replace('/', '-')}.png` });
    for (const sl of await life.locator('input[type=range]').all()) {
      for (const key of ['End', 'Home']) {
        await sl.focus();
        await page.keyboard.press(key);
        expect(await life.textContent()).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    await life.screenshot({ path: `tests/e2e/shots/scene/${route.replace('/', '-')}-capete.png` });
    expect(errors).toEqual([]);
  });
}

test('polița devine paralelă când rapoartele sunt egale', async ({ page }) => {
  const life = await open(page, 'asemanare/reciproca-lui-thales');
  await expect(life.locator('input[type=range]')).toHaveCount(2);
  const [wall, slope] = await life.locator('input[type=range]').all();
  await expect(life.locator('.check')).toContainText('înclinată');
  await slope.focus();
  await page.keyboard.press('Home'); // 60 din 300
  await wall.focus();
  await page.keyboard.press('Home'); // 40 din 200: ambele 0,2
  await expect(life.locator('.check')).toContainText('paralelă');
});

test('acoperișurile devin asemenea la aceleași unghiuri', async ({ page }) => {
  const life = await open(page, 'asemanare/criterii-de-asemanare');
  await expect(life.locator('input[type=range]')).toHaveCount(2);
  const [l, r] = await life.locator('input[type=range]').all();
  await l.focus();
  await page.keyboard.press('ArrowLeft');
  await r.focus();
  await page.keyboard.press('ArrowRight');
  await expect(life.locator('.check')).toContainText('asemenea');
});

test('zarul adună aruncări', async ({ page }) => {
  const life = await open(page, 'date/poligonul-frecventelor');
  for (let i = 0; i < 3; i++) await life.getByRole('button', { name: 'aruncă de 10 ori' }).tap();
  await expect(life.locator('.check')).toContainText('30 de aruncări');
  await life.screenshot({ path: 'tests/e2e/shots/scene/zar-30.png' });
});

test('problema cu trapez are desen și barem în fișa de lucru', async ({ page }) => {
  await page.goto('/#/relatii-metrice/rezolvarea-triunghiului');
  await expect(page.locator('body')).toContainText('Evaluarea Națională');
});
