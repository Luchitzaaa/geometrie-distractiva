// Capitolul Ecuații și sisteme: balanța cu talere, toate lecțiile, vizualul sistemelor.
import { test, expect, devices } from '@playwright/test';
import { scrollThrough } from './helpers';

test.use({ ...devices['Pixel 5'], viewport: { width: 360, height: 740 } });

test('balanța: operațiile pe ambele talere țin echilibrul, cea pe un taler îl strică, apoi se ajunge la soluție', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/ecuatii/egalitati-echivalente');
  const box = page.locator('#explore');
  await box.scrollIntoViewIfNeeded();
  const eq = box.locator('.balance-eq');
  const press = (name: string) => box.getByRole('button', { name }).tap();
  await expect(eq).toContainText('=');
  await press('scoate o bilă doar din stânga');
  await expect(eq).toContainText('≠');
  await expect(box.locator('.check')).toContainText('înclinat');
  await press('pune bila înapoi');
  // 3x + 2 = x + 8  →  2x + 2 = 8  →  2x = 6  →  x = 3
  await press('scoate o cutie de pe ambele');
  await press('scoate o bilă de pe ambele');
  await press('scoate o bilă de pe ambele');
  await press('împarte ambele talere');
  await expect(box.locator('.check')).toContainText('soluția');
});

const LESSONS = ['egalitati-echivalente', 'ecuatia-de-gradul-intai', 'sisteme-substitutie', 'sisteme-reducere', 'probleme-cu-ecuatii'];

for (const id of LESSONS) {
  test(`lecția ${id}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/ecuatii/${id}`);
    await page.locator('#explore').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    for (const sl of await page.locator('#explore input[type=range]').all()) {
      for (const key of ['End', 'Home']) {
        await sl.focus();
        await page.keyboard.press(key);
        expect(await page.locator('#explore').textContent()).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    await page.locator('#proof').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    for (let i = 0; i < 8; i++) {
      await expect(page.locator('#proof .why-btn')).toHaveCount(1);
      const next = page.locator('#proof .btn-main').first();
      if (!(await next.isEnabled())) break;
      await next.click();
    }
    await scrollThrough(page);
    await expect(page.locator('#exercises .exercise')).toHaveCount(3);
    await expect(page.locator('.fe-step').first()).toBeAttached();
    await expect(page.locator('#links a').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('sistemul: vizualul spune când perechea e soluție', async ({ page }) => {
  await page.goto('/#/ecuatii/sisteme-substitutie');
  const box = page.locator('#explore');
  await box.scrollIntoViewIfNeeded();
  const [x, y] = [box.locator('input[type=range]').nth(0), box.locator('input[type=range]').nth(1)];
  await x.fill('4');
  await expect(box.locator('.check')).toContainText('deodată');
  await y.fill('3');
  await expect(box.locator('.check')).toContainText('(4; 3)');
});
