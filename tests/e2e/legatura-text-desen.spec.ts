// Etapa 2: ce treci cu mouse-ul în text se aprinde în desen și invers; fereastra de pe desen se deschide la hover,
// nu pâlpâie și rămâne cât timp ești pe ea; ținte mari pe desen, nu pe text.
import { test, expect } from '@playwright/test';
import { scrollThrough } from './helpers';

const LESSONS = ['elementele-cercului', 'unghiul-inscris', 'coardele', 'coardele-egale', 'tangenta-la-cerc', 'poligoane-regulate', 'lungimea-si-aria-cercului'];

for (const id of LESSONS) {
  test(`${id}: niciun marcaj brut în pagină`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/cerc/${id}`);
    await scrollThrough(page);
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/\{(seg|ang|tri|arc|pt|circ):/);
  });
}

test('hover pe text aprinde desenul, hover pe desen aprinde textul', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/cerc/unghiul-inscris');
  await page.locator('#explore svg').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const ref = page.locator('#explore .shape-ref[data-shape="pt:P"]').first();
  await ref.scrollIntoViewIfNeeded();
  await ref.hover();
  await expect(page.locator('#explore svg [data-shape="pt:P"].shape-hi').first()).toBeAttached();
  await page.mouse.move(2, 2);
  await expect(page.locator('#explore .shape-hi')).toHaveCount(0);
  // invers: punctul din desen aprinde litera din text
  const dot = page.locator('#explore svg [data-shape="pt:P"]').first();
  await dot.scrollIntoViewIfNeeded();
  await dot.hover({ force: true });
  await expect(ref).toHaveClass(/shape-hi/);
});

test('ținte mari pe desen: linii de 20 px, doar pe desen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/cerc/coardele');
  await page.locator('#explore svg').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const info = await page.locator('#explore svg .hitline').first().evaluate((el) => {
    const cs = getComputedStyle(el);
    return { w: parseFloat(cs.strokeWidth), pe: cs.pointerEvents, ve: cs.vectorEffect };
  });
  expect(info.w).toBeGreaterThanOrEqual(16);
  expect(info.w).toBeLessThanOrEqual(24);
  expect(info.pe).toBe('visiblestroke');
  expect(info.ve).toBe('non-scaling-stroke');
  expect(await page.locator('main p .hitline, main p .shape-hit').count()).toBe(0);
});

test('fereastra de pe desen: se deschide la hover, nu pâlpâie, rămâne cât ești pe ea', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/cerc/coardele');
  await page.locator('#explore svg').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const seg = page.locator('#explore .hitline[aria-label="coarda AB"]');
  const panel = page.locator('.xp-panel');
  await seg.hover({ force: true });
  await expect(panel).toBeVisible();
  // ieși de pe desen: la 100 ms încă e deschisă (întârziere la închidere)
  await page.mouse.move(2, 2);
  await page.waitForTimeout(100);
  await expect(panel).toBeVisible();
  await page.waitForTimeout(700);
  await expect(panel).toBeHidden();
  // intri pe fereastră: rămâne deschisă
  await seg.hover({ force: true });
  await expect(panel).toBeVisible();
  const box = (await panel.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
  await page.waitForTimeout(900);
  await expect(panel).toBeVisible();
});

test.describe('ecran tactil', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });
  test('o atingere pe text aprinde desenul; o atingere pe desen deschide fereastra', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#/cerc/unghiul-inscris');
    await page.locator('#explore svg').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const ref = page.locator('#explore .shape-ref[data-shape="pt:P"]').first();
    await ref.scrollIntoViewIfNeeded();
    await ref.tap();
    await expect(page.locator('#explore svg [data-shape="pt:P"].shape-hi').first()).toBeAttached();
    await page.waitForTimeout(2000);
    await expect(page.locator('#explore .shape-hi')).toHaveCount(0);
    await page.goto('/#/cerc/coardele');
    await page.locator('#explore svg').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.locator('#explore .hitline[aria-label="coarda AB"]').tap({ force: true });
    await expect(page.locator('.xp-panel')).toBeVisible();
  });
});
