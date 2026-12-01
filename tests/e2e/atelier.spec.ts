// Construiește un trapez în atelier, pe telefon, exact cum ar face un elev, și verifică măsurătorile.
import { test, expect, type Page } from '@playwright/test';

const SQ = 20; // un pătrățel, în unități SVG (= pixeli la lățimea de telefon)

async function tapAt(page: Page, x: number, y: number) {
  const box = (await page.locator('.atelier-board').boundingBox())!;
  // viewBox-ul are aceeași lățime ca foaia, deci 1 unitate = 1 pixel
  await page.mouse.click(box.x + x, box.y + y);
}

test('trapez construit în atelier: paralelă, unghiuri, anulează, export', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/atelier');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator('.atelier-board').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  // acest test construiește cu atingeri, ca înainte; desenul prin tragere are testele lui
  await page.getByRole('button', { name: 'Două atingeri' }).click();
  const tool = (name: string) => page.getByRole('button', { name, exact: true }).click();

  // AB
  await tool('Segment');
  await tapAt(page, 2 * SQ, 14 * SQ);
  await tapAt(page, 14 * SQ, 14 * SQ);
  // C deasupra
  await tool('Punct');
  await tapAt(page, 11 * SQ, 6 * SQ);
  // paralela la AB prin C
  await tool('Paralelă');
  await tapAt(page, 8 * SQ, 14 * SQ);
  await tapAt(page, 11 * SQ, 6 * SQ);
  // D pe paralelă, apoi laturile
  await tool('Punct');
  await tapAt(page, 5 * SQ, 6 * SQ + 4);
  await tool('Segment');
  await tapAt(page, 2 * SQ, 14 * SQ);
  await tapAt(page, 5 * SQ, 6 * SQ);
  await tapAt(page, 5 * SQ, 6 * SQ);
  await tapAt(page, 11 * SQ, 6 * SQ);
  await tapAt(page, 11 * SQ, 6 * SQ);
  await tapAt(page, 14 * SQ, 14 * SQ);
  // unghiurile A și D
  await tool('Unghi');
  await tapAt(page, 5 * SQ, 6 * SQ);
  await tapAt(page, 2 * SQ, 14 * SQ);
  await tapAt(page, 14 * SQ, 14 * SQ);
  await tapAt(page, 11 * SQ, 6 * SQ);
  await tapAt(page, 5 * SQ, 6 * SQ);
  await tapAt(page, 2 * SQ, 14 * SQ);

  const labels = await page.locator('.atelier-board text').allTextContents();
  // 4 puncte, AB = 6 cm, DC = 3 cm, unghiuri care adunate dau 180°
  expect(labels).toEqual(expect.arrayContaining(['A', 'B', 'C', 'D', '6 cm', '3 cm']));
  const angles = labels.filter((t) => t.endsWith('°')).map((t) => Number(t.replace('°', '').replace(',', '.')));
  expect(angles.length).toBe(2);
  expect(angles[0] + angles[1]).toBeCloseTo(180, 0);
  await page.screenshot({ path: 'tests/e2e/shots/atelier-trapez.png', fullPage: false });

  // mutăm A: paralela și unghiurile se recalculează, suma rămâne 180°
  await tool('Mută');
  const box = (await page.locator('.atelier-board').boundingBox())!;
  await page.mouse.move(box.x + 2 * SQ, box.y + 14 * SQ);
  await page.mouse.down();
  await page.mouse.move(box.x + 1 * SQ, box.y + 15 * SQ, { steps: 5 });
  await page.mouse.up();
  const after = (await page.locator('.atelier-board text').allTextContents()).filter((t) => t.endsWith('°'));
  const sum = after.map((t) => Number(t.replace('°', '').replace(',', '.'))).reduce((a, b) => a + b, 0);
  expect(sum).toBeGreaterThan(179.8);
  expect(sum).toBeLessThan(180.2);

  // anulează readuce A la loc
  await page.getByRole('button', { name: 'Anulează' }).click();
  const back = (await page.locator('.atelier-board text').allTextContents()).filter((t) => t.endsWith('°'));
  expect(back).toEqual(labels.filter((t) => t.endsWith('°')));

  // raportorul și rigla apar
  await page.getByRole('button', { name: 'Raportor' }).click();
  await page.getByRole('button', { name: 'Riglă' }).click();
  await expect(page.locator('.protractor')).toBeVisible();
  await page.screenshot({ path: 'tests/e2e/shots/atelier-instrumente.png', fullPage: false });

  // export PNG
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Salvează ca imagine' }).click()]);
  expect(download.suggestedFilename()).toBe('desen-geometrie.png');
  await download.saveAs('tests/e2e/shots/atelier-export.png');

  // desenul rămâne după reîncărcare
  await page.reload();
  await page.waitForTimeout(400);
  expect(await page.locator('.atelier-board .at-seg').count()).toBe(4);
  expect(errors).toEqual([]);
});
