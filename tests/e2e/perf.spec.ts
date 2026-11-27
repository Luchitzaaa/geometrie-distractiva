// Telefon vechi simulat: procesor încetinit de 6 ori. Tragem de un colț și măsurăm cadrele.
// Plus: cu prefers-reduced-motion, demonstrațiile merg fără animații și fără erori.
import { test, expect } from '@playwright/test';

test('tragerea unui colț rămâne fluidă cu procesorul încetinit de 6 ori', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/trapez/linia-mijlocie');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const fig = page.locator('#explore svg');
  await fig.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const handle = page.locator('#explore .handle').nth(2); // vârful C
  const box = (await handle.locator('.hdot').boundingBox())!;
  await page.evaluate(() => {
    const w = window as unknown as { __frames: number[] };
    w.__frames = [];
    let last = performance.now();
    const loop = (t: number) => {
      w.__frames.push(t - last);
      last = t;
      if (w.__frames.length < 400) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  await page.mouse.move(box.x + 3, box.y + 3);
  await page.mouse.down();
  for (let i = 0; i < 90; i++) {
    await page.mouse.move(box.x + 3 + Math.sin(i / 8) * 80, box.y + 3 + Math.cos(i / 10) * 30);
  }
  await page.mouse.up();
  const frames = await page.evaluate(() => (window as unknown as { __frames: number[] }).__frames.slice(5));
  const sorted = [...frames].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  console.log(`cadre: ${frames.length}, mediană ${median.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms`);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  // 60 fps = 16,7 ms pe cadru. Cerem ca jumătate din cadre să încapă în bugetul ăsta.
  expect(median).toBeLessThan(20);
});

test('cu mișcare redusă, demonstrațiile merg pas cu pas fără animații', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/#/trapez/aria-si-perimetrul');
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await page.waitForSelector('#proof .proof-count');
  for (let i = 0; i < 4; i++) await page.locator('#proof .btn-main').click();
  // fără animații, ultimul pas e vizibil imediat
  await expect(page.locator('#proof .proof-count')).toHaveText('pasul 5 din 5');
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  expect(running).toBe(0);
  expect(errors).toEqual([]);
  await ctx.close();
});
