// Atelierul pe telefon: un trapez desenat prin tragere, cu unghiuri măsurate, mutat, anulat, șters,
// salvat ca imagine și păstrat după reîncărcare. Plus provocările și desenele făcute cu versiunea veche.
import { test, expect, type Page } from '@playwright/test';

const SQ = 20; // un pătrățel, în pixeli: pe telefon, o unitate din foaie e un pixel

type Box = { x: number; y: number };
const sq = (n: number) => n * SQ;

async function open(page: Page, seed?: unknown): Promise<Box> {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/#/atelier');
  await page.evaluate((v) => {
    localStorage.clear();
    if (v) localStorage.setItem('caiet-geometrie.atelier.v1', JSON.stringify(v));
  }, seed ?? null);
  await page.reload();
  await page.locator('.atelier-board').waitFor();
  await page.waitForTimeout(400);
  return (await page.locator('.atelier-board').boundingBox())!;
}

/** Tragere cu degetul (sau mouse-ul): de la un loc la altul, în pătrățele. */
async function drag(page: Page, box: Box, from: [number, number], to: [number, number]) {
  await page.mouse.move(box.x + sq(from[0]), box.y + sq(from[1]));
  await page.mouse.down();
  await page.mouse.move(box.x + sq(to[0]), box.y + sq(to[1]), { steps: 6 });
  await page.mouse.up();
}
const tap = (page: Page, box: Box, at: [number, number]) => page.mouse.click(box.x + sq(at[0]), box.y + sq(at[1]));
const tool = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
const texts = (page: Page) => page.locator('.atelier-board text').allTextContents();
const angles = async (page: Page) => (await texts(page)).filter((t) => t.endsWith('°')).map((t) => Number(t.replace('°', '').replace(',', '.')));

/** AB jos, DC sus, pe același rând de pătrățele: trapez isoscel. `low` îl desenează mai jos, pentru foi scurte. */
async function trapez(page: Page, box: Box, low = false) {
  const [yb, yt] = low ? [9, 3] : [14, 7];
  await drag(page, box, [2, yb], [10, yb]); // AB
  await drag(page, box, [10, yb], [8, yt]); // BC
  await drag(page, box, [8, yt], [4, yt]); // CD
  await drag(page, box, [4, yt], [2, yb]); // DA
}

test('trapez desenat prin tragere: unghiuri, mută, anulează, șterge, export, salvare', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const box = await open(page);

  await trapez(page, box);
  expect(await texts(page)).toEqual(expect.arrayContaining(['A', 'B', 'C', 'D', '4 cm', '2 cm']));
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(4);
  await expect(page.locator('.at-detect')).toContainText('trapez isoscel');

  // unghiurile A și D: se aleg două segmente care se întâlnesc într-un punct
  await tool(page, 'Unghi');
  await tap(page, box, [6, 14]); // AB
  await expect(page.locator('.at-hint')).toContainText('al doilea segment');
  await tap(page, box, [3, 10.5]); // AD
  await tap(page, box, [3, 10.5]); // AD
  await tap(page, box, [6, 7]); // DC
  const before = await angles(page);
  expect(before).toHaveLength(2);
  expect(before[0] + before[1]).toBeCloseTo(180, 0);
  await page.screenshot({ path: 'tests/e2e/shots/atelier-trapez.png' });

  // două segmente fără capăt comun nu fac unghi
  await tap(page, box, [6, 14]); // AB
  await tap(page, box, [6, 7]); // DC
  await expect(page.locator('.at-hint')).toContainText('capăt comun');
  expect(await angles(page)).toHaveLength(2);

  // mută D pe același rând: unghiurile se schimbă, suma rămâne 180°
  await tool(page, 'Mută');
  await drag(page, box, [4, 7], [5, 7]);
  const after = await angles(page);
  expect(after.length).toBe(2);
  expect(after[0] + after[1]).toBeGreaterThan(179.8);
  expect(after[0] + after[1]).toBeLessThan(180.2);
  expect(after).not.toEqual(before);

  // o mutare întreagă e un singur pas: Anulează o desface
  await page.getByRole('button', { name: 'Anulează' }).click();
  expect(await angles(page)).toEqual(before);
  await page.getByRole('button', { name: 'Refă' }).click();
  expect(await angles(page)).toEqual(after);
  await page.getByRole('button', { name: 'Anulează' }).click();

  // șterge: ce atingi dispare, cu tot ce depinde de el
  await tool(page, 'Șterge');
  await tap(page, box, [8, 7]); // punctul C
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(2);
  await page.getByRole('button', { name: 'Anulează' }).click();
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(4);

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Salvează ca imagine' }).click()]);
  expect(download.suggestedFilename()).toBe('desen-geometrie.png');
  await download.saveAs('tests/e2e/shots/atelier-export.png');

  // desenul rămâne după reîncărcare
  await page.reload();
  await page.locator('.atelier-board').waitFor();
  await page.waitForTimeout(400);
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(4);
  expect(await angles(page)).toEqual(before);
  expect(errors).toEqual([]);
});

test('o atingere sau o mișcare foarte scurtă nu desenează nimic', async ({ page }) => {
  const box = await open(page);
  await page.mouse.click(box.x + sq(5), box.y + sq(8));
  await page.mouse.move(box.x + sq(5), box.y + sq(8));
  await page.mouse.down();
  await page.mouse.move(box.x + sq(5) + 4, box.y + sq(8) + 3, { steps: 3 });
  await page.mouse.up();
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(0);
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(0);
});

test('capetele se prind de punctele existente, iar Mută nu atinge foaia goală', async ({ page }) => {
  const box = await open(page);
  await drag(page, box, [2, 14], [10, 14]);
  // pornește la 12 px de B, în raza de prindere: nu apare un punct nou lângă el
  await page.mouse.move(box.x + sq(10) + 12, box.y + sq(14));
  await page.mouse.down();
  await page.mouse.move(box.x + sq(8), box.y + sq(8), { steps: 6 });
  await page.mouse.up();
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(3);
  await tool(page, 'Mută');
  await drag(page, box, [15, 3], [15, 6]);
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(3);
});

test('desenele făcute cu versiunea veche se văd în continuare', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const free = (id: string, name: string, x: number, y: number) => ({ id, kind: 'point', name, def: { type: 'free', x, y } });
  const old = {
    seq: 6,
    objs: [
      free('p1', 'A', 40, 280),
      free('p2', 'B', 240, 280),
      { id: 's3', kind: 'segment', a: 'p1', b: 'p2' },
      free('p4', 'C', 100, 160),
      { id: 'l5', kind: 'line', mode: 'parallel', ref: 's3', through: 'p4' },
      { id: 'p6', kind: 'point', name: 'D', def: { type: 'on', line: 'l5', t: 120 } },
    ],
  };
  await open(page, old);
  expect(await texts(page)).toEqual(expect.arrayContaining(['A', 'B', 'C', 'D', '5 cm']));
  await expect(page.locator('.atelier-board .at-line')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Provocări: verificarea spune ce lipsește și apoi confirmă', async ({ page }) => {
  const box = await open(page);
  await expect(page.getByRole('button', { name: 'Verifică desenul' })).toBeHidden();
  await expect(page.locator('.at-bar .tool')).toHaveCount(6);
  await page.getByRole('button', { name: 'Provocări' }).click();
  await expect(page.getByRole('combobox', { name: 'alege provocarea' })).toBeVisible();
  await expect(page.locator('.at-task')).toContainText('trapez isoscel');
  await page.getByRole('button', { name: 'Verifică desenul' }).click();
  await expect(page.locator('.at-verdict')).toContainText('Încă nu văd un patrulater');
  await page.locator('.atelier-board').scrollIntoViewIfNeeded();
  const b2 = (await page.locator('.atelier-board').boundingBox())!;
  void box;
  await trapez(page, b2, true);
  await page.getByRole('button', { name: 'Verifică desenul' }).click();
  await expect(page.locator('.at-verdict.ok')).toContainText('trapez isoscel');
});
