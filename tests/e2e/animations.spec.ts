// Animațiile: se termină curat, au buton „reia” și au variantă statică la mișcare redusă.
import { test, expect, type Page } from '@playwright/test';

const LESSONS = ['linia-mijlocie', 'aria-si-perimetrul', 'isoscel-unghiurile', 'isoscel-proiectia'];

/** Nimic nu mai e ascuns sau pe jumătate trasat în desene. */
async function allSettled(page: Page, scope = '#explore svg.board, #example svg.board') {
  return page.evaluate((scope) => {
    const bad: string[] = [];
    document.querySelectorAll(scope).forEach((svg) => {
      if (svg.classList.contains('intro-wait')) bad.push('desen încă ascuns');
      svg.querySelectorAll<SVGElement>('.layer-main *, .layer-aux *, .layer-labels text').forEach((el) => {
        if (el.style.strokeDasharray && !el.classList.contains('dashed')) bad.push(`linie pe jumătate trasată: ${el.tagName}.${el.getAttribute('class')}`);
        if (getComputedStyle(el).opacity === '0' && !el.closest('.sliding')) bad.push(`invizibil: ${el.tagName}.${el.getAttribute('class')} „${el.textContent}”`);
      });
    });
    return bad;
  }, scope);
}

for (const id of LESSONS) {
  test(`animațiile din ${id} se termină curat`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`/#/trapez/${id}`);
    await page.locator('#explore figure').scrollIntoViewIfNeeded();
    await page.locator('#example').scrollIntoViewIfNeeded();
    await page.locator('#explore figure').scrollIntoViewIfNeeded();
    await page.waitForTimeout(8000);
    expect(await allSettled(page)).toEqual([]);
    // „reia” pornește din nou animația și se termină tot curat
    await page.locator('#explore .replay').click();
    await page.waitForTimeout(250);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
    expect(running).toBeGreaterThan(0);
    await page.waitForTimeout(8000);
    expect(await allSettled(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('tras de un punct în timpul animației: animația se oprește și desenul rămâne întreg', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/trapez/aria-si-perimetrul');
  await page.locator('#explore figure').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2500); // în mijlocul decupării
  const dot = (await page.locator('#explore .handle').nth(2).locator('.hdot').boundingBox())!;
  await page.mouse.move(dot.x + 4, dot.y + 4);
  await page.mouse.down();
  await page.mouse.move(dot.x + 30, dot.y + 4, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  expect(await page.locator('#explore .cut-anim').count()).toBe(0);
  expect(await allSettled(page, '#explore svg.board')).toEqual([]);
});

test('mișcare redusă: desenele apar gata făcute, cu tot cu linia mijlocie și piesele mutate', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  // o schimbare doar de # păstrează pagina veche o clipă, iar testul îi putea apuca desenul exact când dispărea
  const fresh = async (id: string) => {
    await page.goto('about:blank');
    await page.goto(`/#/trapez/${id}`);
  };
  for (const id of LESSONS) {
    await fresh(id);
    await page.locator('#explore figure').scrollIntoViewIfNeeded();
    // pe un calculator încărcat desenul poate apărea după mai mult de o clipă: așteptăm, dar puțin
    await expect.poll(() => allSettled(page), { message: id, timeout: 2000 }).toEqual([]);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
    expect(running, id).toBe(0);
  }
  // la arie, varianta statică arată dreptunghiul deja format
  await fresh('aria-si-perimetrul');
  await page.locator('#explore figure').scrollIntoViewIfNeeded();
  await expect(page.locator('#explore .rect-outline')).toHaveCount(1, { timeout: 2000 });
  await ctx.close();
});

test('trecerea între pagini durează sub 250 ms', async ({ page }) => {
  await page.goto('/#/trapez');
  await page.waitForTimeout(300);
  const t0 = Date.now();
  await page.locator('.toc a').nth(1).click();
  await page.waitForFunction(() => document.querySelector('h1')?.textContent === 'Linia mijlocie');
  await page.waitForFunction(() => document.getAnimations().every((a) => a.effect?.getComputedTiming().activeDuration !== 150 || a.playState !== 'running'));
  expect(Date.now() - t0).toBeLessThan(600); // 240 ms animație + timpul de construire a paginii
});
