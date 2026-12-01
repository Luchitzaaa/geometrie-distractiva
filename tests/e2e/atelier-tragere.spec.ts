// Atelierul, desen prin tragere: segmentul urmărește degetul, capetele se prind, gestul scurt se ignoră.
import { test, expect, type Page } from '@playwright/test';

const SQ = 20; // un pătrățel; pe un telefon de 360 px, o unitate SVG = un pixel

async function open(page: Page) {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/atelier');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator('.atelier-board').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  return (await page.locator('.atelier-board').boundingBox())!;
}

const texts = (page: Page) => page.locator('.atelier-board text').allTextContents();
const tool = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();

/** Tragere cu degetul: evenimente de pointer cu pointerType „touch”, ca pe telefon. */
async function touchDrag(page: Page, box: { x: number; y: number }, from: [number, number], to: [number, number]) {
  await page.evaluate(
    ({ bx, by, from, to }) => {
      const svg = document.querySelector('.atelier-board')!;
      const fire = (type: string, x: number, y: number) =>
        svg.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: bx + x, clientY: by + y, bubbles: true, cancelable: true, button: 0 }));
      fire('pointerdown', from[0], from[1]);
      fire('pointermove', (from[0] + to[0]) / 2, (from[1] + to[1]) / 2);
      fire('pointermove', to[0], to[1]);
      fire('pointerup', to[0], to[1]);
    },
    { bx: box.x, by: box.y, from, to },
  );
}

async function drag(page: Page, box: { x: number; y: number }, from: [number, number], to: [number, number], hold?: () => Promise<void>) {
  await page.mouse.move(box.x + from[0], box.y + from[1]);
  await page.mouse.down();
  await page.mouse.move(box.x + to[0], box.y + to[1], { steps: 6 });
  if (hold) await hold();
  await page.mouse.up();
}

test('segment prin tragere: puncte etichetate, lungime în timp real, un singur pas la Anulează', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const box = await open(page);
  await expect(page.getByRole('button', { name: 'Tragere' })).toHaveAttribute('aria-pressed', 'true');

  // capetele sunt puse puțin pe lângă pătrățele: se prind de ele (de la 2 la 8 pătrățele = 3 cm)
  await drag(page, box, [2 * SQ + 4, 14 * SQ + 3], [8 * SQ - 5, 14 * SQ - 3], async () => {
    // cât ții degetul: capătul de start, segmentul și lungimea se văd deja
    expect(await texts(page)).toEqual(expect.arrayContaining(['A', 'B', '3 cm']));
    await expect(page.locator('.atelier-board .at-seg.sel')).toHaveCount(1);
  });
  expect(await texts(page)).toEqual(expect.arrayContaining(['A', 'B', '3 cm']));
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(1);
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(2);

  // cele două puncte și segmentul se anulează dintr-o dată, și se refac la fel
  await page.getByRole('button', { name: 'Anulează' }).click();
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(0);
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(0);
  await page.getByRole('button', { name: 'Refă' }).click();
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(1);
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(2);

  // foaia nu a derulat și browserul nu preia gestul
  expect(await page.locator('.atelier-board').evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');
  expect(errors).toEqual([]);
});

test('o mișcare foarte scurtă sau o simplă atingere nu face nimic', async ({ page }) => {
  const box = await open(page);
  await drag(page, box, [5 * SQ, 8 * SQ], [5 * SQ + 4, 8 * SQ + 3]);
  await page.mouse.click(box.x + 9 * SQ, box.y + 9 * SQ);
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(0);
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(0);
});

test('capetele se prind de punctele existente: 12 px cu mouse-ul, mai mult cu degetul', async ({ page }) => {
  let box = await open(page);
  await drag(page, box, [2 * SQ, 14 * SQ], [8 * SQ, 14 * SQ]); // AB; B e la 160, 280
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(2);

  // la 8 px de B, cu mouse-ul: se prinde de B, deci apare un singur punct nou (C)
  await drag(page, box, [8 * SQ + 8, 14 * SQ], [8 * SQ, 6 * SQ]);
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(3);
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(2);

  // la 16 px de B, cu mouse-ul: prea departe, apare un punct nou lângă B (cu „Prinde de pătrățele” oprit)
  await page.getByRole('button', { name: 'Prinde de pătrățele' }).click();
  // apăsarea butonului a putut derula pagina: măsurăm foaia din nou
  await page.locator('.atelier-board').scrollIntoViewIfNeeded();
  box = (await page.locator('.atelier-board').boundingBox())!;
  await drag(page, box, [8 * SQ + 16, 14 * SQ + 2], [12 * SQ, 10 * SQ]);
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(5);

  // la fel de departe, dar cu degetul: se prinde de B
  await touchDrag(page, box, [8 * SQ + 16, 14 * SQ], [14 * SQ, 6 * SQ]);
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(6); // doar capătul nou
  const segs = await page.locator('.atelier-board .at-seg').count();
  expect(segs).toBe(4);
});

test('Paralelă prin tragere: de pe segment până la punctul prin care trece', async ({ page }) => {
  const box = await open(page);
  await drag(page, box, [2 * SQ, 14 * SQ], [14 * SQ, 14 * SQ]);
  await tool(page, 'Paralelă');
  await drag(page, box, [8 * SQ, 14 * SQ], [11 * SQ, 6 * SQ], async () => {
    // dreapta se vede cât tragi
    await expect(page.locator('.atelier-board .at-line')).toHaveCount(1);
  });
  await expect(page.locator('.atelier-board .at-line')).toHaveCount(1);
  expect(await texts(page)).toEqual(expect.arrayContaining(['A', 'B', 'C']));
  // dreapta e orizontală, ca AB
  const l = page.locator('.atelier-board .at-line');
  const y1 = Number(await l.getAttribute('y1'));
  const y2 = Number(await l.getAttribute('y2'));
  expect(y1).toBeCloseTo(y2, 3);

  await page.getByRole('button', { name: 'Anulează' }).click();
  await expect(page.locator('.atelier-board .at-line')).toHaveCount(0);
  await expect(page.locator('.atelier-board .at-pt')).toHaveCount(2);
});

test('„Două atingeri” păstrează felul vechi', async ({ page }) => {
  const box = await open(page);
  await page.getByRole('button', { name: 'Două atingeri' }).click();
  await expect(page.getByRole('button', { name: 'Două atingeri' })).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.click(box.x + 2 * SQ, box.y + 14 * SQ);
  await page.mouse.click(box.x + 8 * SQ, box.y + 14 * SQ);
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(1);
  expect(await texts(page)).toEqual(expect.arrayContaining(['A', 'B', '3 cm']));
});
