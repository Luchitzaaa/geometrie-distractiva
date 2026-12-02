// Atelierul pe un telefon de 375 × 812 px. Testul pică dacă se strică una dintre cele patru lucruri:
// (a) scrisul de pe foaie se vede de cel puțin 12 px, (b) toate ținutele au cel puțin 44 × 44 px,
// (c) bara de unelte se vede pe ecran cât timp se vede foaia, (d) un segment se desenează și își arată lungimea.
import { test, expect, type Page } from '@playwright/test';

test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, deviceScaleFactor: 2 });

const SQ = 20;

async function open(page: Page) {
  await page.goto('/#/atelier');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator('.atelier-board').waitFor();
  await page.waitForTimeout(500);
}

/** Un segment tras cu degetul: evenimente de pointer cu pointerType „touch”, ca pe telefon. */
async function touchSegment(page: Page, from: [number, number], to: [number, number]) {
  const box = (await page.locator('.atelier-board').boundingBox())!;
  await page.evaluate(
    ({ bx, by, from, to }) => {
      const svg = document.querySelector('.atelier-board')!;
      const fire = (type: string, x: number, y: number) =>
        svg.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: bx + x, clientY: by + y, bubbles: true, cancelable: true, button: 0 }));
      fire('pointerdown', from[0], from[1]);
      fire('pointermove', (from[0] + to[0]) / 2, (from[1] + to[1]) / 2);
      fire('pointermove', to[0], to[1]);
      fire('pointerup', to[0], to[1]);
    },
    { bx: box.x, by: box.y, from, to },
  );
}

test('(d) se desenează un segment cu degetul și apare lungimea lui', async ({ page }) => {
  await open(page);
  await touchSegment(page, [2 * SQ, 14 * SQ], [10 * SQ, 14 * SQ]);
  const labels = await page.locator('.atelier-board text').allTextContents();
  expect(labels).toEqual(expect.arrayContaining(['A', 'B', '4 cm']));
  await expect(page.locator('.atelier-board .at-seg')).toHaveCount(1);
  await expect(page.locator('.at-status')).toContainText('2 puncte, 1 segment');
});

test('Unghi: segmentul se alege și când degetul nimerește pe lângă el, până la 40 px', async ({ page }) => {
  await open(page);
  await touchSegment(page, [2 * SQ, 14 * SQ], [10 * SQ, 14 * SQ]); // AB, orizontal la y = 280
  await page.getByRole('button', { name: 'Unghi', exact: true }).click();
  const box = (await page.locator('.atelier-board').boundingBox())!;
  const touchTap = (x: number, y: number) =>
    page.evaluate(
      ({ bx, by, x, y }) => {
        const svg = document.querySelector('.atelier-board')!;
        const fire = (type: string) => svg.dispatchEvent(new PointerEvent(type, { pointerId: 11, pointerType: 'touch', isPrimary: true, clientX: bx + x, clientY: by + y, bubbles: true, cancelable: true, button: 0 }));
        fire('pointerdown');
        fire('pointerup');
      },
      { bx: box.x, by: box.y, x, y },
    );
  // 38 px deasupra segmentului: cu degetul se alege
  await touchTap(6 * SQ, 14 * SQ - 38);
  await expect(page.locator('.at-hint')).toContainText('al doilea segment');
  await expect(page.locator('.atelier-board .at-seg.sel')).toHaveCount(1);
  // 60 px: prea departe, nu se alege nimic
  await touchTap(6 * SQ, 14 * SQ - 60);
  await expect(page.locator('.atelier-board .at-seg.sel')).toHaveCount(0);
});

test('(a) scrisul de pe foaie se vede de cel puțin 12 px, și după ce figura e mare', async ({ page }) => {
  await open(page);
  await touchSegment(page, [2 * SQ, 14 * SQ], [10 * SQ, 14 * SQ]);
  await touchSegment(page, [10 * SQ, 14 * SQ], [8 * SQ, 7 * SQ]);
  await page.getByRole('button', { name: 'Unghi', exact: true }).click();
  const box = (await page.locator('.atelier-board').boundingBox())!;
  await page.mouse.click(box.x + 6 * SQ, box.y + 14 * SQ);
  await page.mouse.click(box.x + 9 * SQ + 2, box.y + 10.5 * SQ);
  const sizes = await page.locator('.atelier-board text').evaluateAll((list) =>
    list.map((el) => ({ t: el.textContent, h: el.getBoundingClientRect().height, font: parseFloat(getComputedStyle(el).fontSize) * (el.getBoundingClientRect().width / ((el as SVGTextElement).getComputedTextLength() || 1)) })),
  );
  expect(sizes.length).toBe(6); // trei litere, două lungimi și un unghi
  for (const s of sizes) expect(s.h, `scrisul „${s.t}”`).toBeGreaterThanOrEqual(12);
  expect(sizes.some((s) => s.t?.endsWith('°'))).toBe(true);
});

test('(a) un desen mai mare decât ecranul se micșorează, dar scrisul rămâne citibil', async ({ page }) => {
  await page.goto('/#/atelier');
  await page.evaluate(() => {
    const free = (id: string, name: string, x: number, y: number) => ({ id, kind: 'point', name, def: { type: 'free', x, y } });
    // desenat pe o fereastră mare: de 3 ori mai lat decât telefonul
    localStorage.setItem('caiet-geometrie.atelier.v1', JSON.stringify({ seq: 3, objs: [free('p1', 'A', 60, 200), free('p2', 'B', 1000, 200), { id: 's3', kind: 'segment', a: 'p1', b: 'p2' }] }));
  });
  await page.reload();
  await page.locator('.atelier-board').waitFor();
  await page.waitForTimeout(500);
  const sheet = (await page.locator('.atelier-board').boundingBox())!;
  const texts = await page.locator('.atelier-board text').evaluateAll((list) => list.map((el) => ({ t: el.textContent, h: el.getBoundingClientRect().height, right: el.getBoundingClientRect().right })));
  expect(texts.map((t) => t.t)).toEqual(expect.arrayContaining(['A', 'B', '23,5 cm']));
  for (const t of texts) {
    expect(t.h, `scrisul „${t.t}”`).toBeGreaterThanOrEqual(12);
    expect(t.right, `scrisul „${t.t}” iese din foaie`).toBeLessThanOrEqual(sheet.x + sheet.width + 1);
  }
});

test('(b) toate elementele interactive au cel puțin 44 × 44 px', async ({ page }) => {
  await open(page);
  await touchSegment(page, [2 * SQ, 14 * SQ], [10 * SQ, 14 * SQ]);
  await page.getByRole('button', { name: 'Provocări' }).click();
  await page.getByRole('button', { name: 'Verifică desenul' }).click();
  const small = await page.evaluate(() => {
    const out: string[] = [];
    document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [tabindex]:not(svg)').forEach((el) => {
      if (el.closest('[hidden]') || el.closest('svg')) return;
      const target = el.matches('input[type=checkbox], input[type=radio]') && el.closest('label') ? el.closest('label')! : el;
      const r = target.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      // ținta poate fi mărită cu un strat nevăzut (::after), fără să miște rândul
      const after = getComputedStyle(target, '::after');
      const w = Math.max(r.width, parseFloat(after.width) || 0);
      const h = Math.max(r.height, parseFloat(after.height) || 0);
      if (w < 43.5 || h < 43.5) out.push(`${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''} „${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 20)}” ${Math.round(w)}×${Math.round(h)}`);
    });
    return out;
  });
  expect(small, `ținte tactile prea mici: ${small.join(', ')}`).toEqual([]);
});

test('(c) bara de unelte e pe ecran, lipită de foaie, cât timp foaia se vede', async ({ page }) => {
  await open(page);
  const rect = async (sel: string) => (await page.locator(sel).boundingBox())!;
  const vh = 812;
  let sheet = await rect('.atelier-board');
  let bar = await rect('.at-bar');
  // fără nicio derulare: foaia și bara încap amândouă pe ecran, una sub alta
  expect(sheet.y).toBeGreaterThanOrEqual(0);
  expect(sheet.y + sheet.height).toBeLessThanOrEqual(bar.y + 1);
  expect(bar.y - (sheet.y + sheet.height), 'bara stă chiar sub foaie').toBeLessThanOrEqual(6);
  expect(bar.y + bar.height).toBeLessThanOrEqual(vh);
  // toate cele patru unelte și cele două săgeți sunt în bară, pe ecran
  const buttons = page.locator('.at-bar .tool');
  await expect(buttons).toHaveCount(6);
  for (const b of await buttons.all()) {
    const r = (await b.boundingBox())!;
    expect(r.x).toBeGreaterThanOrEqual(0);
    expect(r.x + r.width).toBeLessThanOrEqual(375);
    expect(r.y + r.height).toBeLessThanOrEqual(vh);
  }
  // derulat puțin, foaia încă se vede, iar bara a rămas lipită de ea, tot pe ecran
  await page.evaluate(() => window.scrollBy(0, 160));
  await page.waitForTimeout(150);
  sheet = await rect('.atelier-board');
  bar = await rect('.at-bar');
  expect(sheet.y + sheet.height).toBeGreaterThan(100);
  expect(bar.y).toBeGreaterThanOrEqual(0);
  expect(bar.y + bar.height).toBeLessThanOrEqual(vh);
  expect(bar.y - (sheet.y + sheet.height)).toBeLessThanOrEqual(6);
});

test('(c) pe un ecran scurt, bara rămâne lipită de marginea de jos și foaia se vede în continuare', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 600 });
  await open(page);
  const rect = async (sel: string) => (await page.locator(sel).boundingBox())!;
  const sheet = await rect('.atelier-board');
  const bar = await rect('.at-bar');
  expect(sheet.y).toBeLessThan(600);
  expect(sheet.y + sheet.height).toBeGreaterThan(300);
  expect(bar.y).toBeGreaterThanOrEqual(0);
  expect(bar.y + bar.height, 'bara trebuie să stea în ecran').toBeLessThanOrEqual(600);
  expect(bar.y + bar.height).toBeGreaterThan(600 - 8);
});
