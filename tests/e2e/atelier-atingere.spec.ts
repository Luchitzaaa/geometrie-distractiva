import { test, expect, type Page, type CDPSession } from '@playwright/test';

// Gesturi cu degetul adevărat (evenimente de atingere ale browserului), pe un telefon de 375 px.
test.use({ viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true });

type P = [number, number];
interface Finger {
  touch(type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', ...at: P[]): Promise<void>;
  tap(p: P): Promise<void>;
  drag(...path: P[]): Promise<void>;
  cdp: CDPSession;
}

async function open(page: Page): Promise<Finger> {
  await page.goto('/#/atelier');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const board = page.locator('.atelier-board');
  await board.waitFor();
  const box = (await board.boundingBox())!;
  const cdp = await page.context().newCDPSession(page);
  // coordonatele sunt în pixeli pe foaie; la mărirea inițială un pătrățel are 20 px
  const touch: Finger['touch'] = async (type, ...at) => {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at.map(([x, y], id) => ({ x: box.x + x, y: box.y + y, id })) });
  };
  const tap = async (p: P) => {
    await touch('touchStart', p);
    await touch('touchEnd');
  };
  const drag = async (...path: P[]) => {
    await touch('touchStart', path[0]);
    for (const p of path.slice(1)) await touch('touchMove', p);
    await touch('touchEnd');
  };
  return { touch, tap, drag, cdp };
}

const tool = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
const count = (page: Page, sel: string) => page.locator(`.atelier-board g > ${sel}`);
const labels = (page: Page) => page.locator('.atelier-board text.at-lbl').allTextContents();

async function triangle(f: Finger) {
  await f.drag([80, 440], [180, 442], [280, 443]);
  await f.drag([283, 437], [230, 340], [182, 243]);
  await f.drag([178, 238], [130, 340], [83, 436]);
}

test('triunghi din trei trageri: trei vârfuri, trei laturi, închis', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const f = await open(page);
  await triangle(f);
  await expect(count(page, '.at-seg')).toHaveCount(3);
  await expect(count(page, '.at-pt')).toHaveCount(3);
  expect((await labels(page)).sort()).toEqual(['A', 'B', 'C', '≈ 5,59 cm', '≈ 5,59 cm', '5 cm'].sort());
  expect(errors).toEqual([]);
});

test('o latură cu unghi, ștearsă dintr-un gest și adusă înapoi dintr-un Anulează', async ({ page }) => {
  const f = await open(page);
  await triangle(f);
  await tool(page, 'Unghi');
  await f.tap([110, 425]);
  await expect(count(page, '.at-arc')).toHaveCount(1);
  await tool(page, 'Radieră');
  // o singură mișcare lungă, care taie baza: nu are voie să sară peste ea
  await f.touch('touchStart', [180, 400]);
  await f.touch('touchMove', [180, 480]);
  await expect(page.locator('.atelier-board .at-seg.gone')).toHaveCount(1);
  await expect(page.locator('.atelier-board .at-arc.gone')).toHaveCount(1);
  await f.touch('touchEnd');
  await expect(count(page, '.at-seg')).toHaveCount(2);
  await expect(count(page, '.at-arc')).toHaveCount(0);
  await expect(count(page, '.at-pt')).toHaveCount(3);
  await page.getByRole('button', { name: 'Anulează' }).click();
  await expect(count(page, '.at-seg')).toHaveCount(3);
  await expect(count(page, '.at-arc')).toHaveCount(1);
});

test('radiera: două laturi dintr-un gest iau și punctul rămas singur', async ({ page }) => {
  const f = await open(page);
  await triangle(f);
  await tool(page, 'Radieră');
  await f.drag([105, 340], [180, 340], [255, 340]);
  await expect(count(page, '.at-seg')).toHaveCount(1);
  await expect(count(page, '.at-pt')).toHaveCount(2);
});

test('radiera nu șterge nimic dacă gestul e întrerupt sau apare al doilea deget', async ({ page }) => {
  const f = await open(page);
  await triangle(f);
  await tool(page, 'Radieră');
  await f.touch('touchStart', [180, 440]);
  await f.touch('touchCancel');
  await expect(count(page, '.at-seg')).toHaveCount(3);
  await f.touch('touchStart', [180, 440]);
  await f.touch('touchStart', [180, 440], [300, 520]);
  await f.touch('touchEnd');
  await expect(count(page, '.at-seg')).toHaveCount(3);
});

test('în timp ce tragi apar lupa și inelul de prindere, apoi dispar', async ({ page }) => {
  const f = await open(page);
  await f.drag([80, 440], [280, 440]);
  await f.touch('touchStart', [180, 240]);
  await f.touch('touchMove', [281, 437]);
  await expect(page.locator('.at-lens')).toHaveCount(1);
  await expect(page.locator('.atelier-board .at-ring')).toHaveCount(1);
  await f.touch('touchEnd');
  await expect(page.locator('.at-lens-rim')).toHaveCount(0);
  await expect(count(page, '.at-pt')).toHaveCount(3);
});

test('intrând din cuprins, atelierul stă de la început la locul lui', async ({ page }) => {
  await page.goto('/#/');
  await page.locator('nav a[data-nav=atelier]').waitFor();
  const first = await page.evaluate(
    () =>
      new Promise<{ x: number; y: number; w: number }>((done) => {
        new MutationObserver((_, o) => {
          const el = document.querySelector('#app > .atelier');
          if (!el) return;
          o.disconnect();
          const r = el.getBoundingClientRect();
          done({ x: r.x, y: r.y, w: r.width });
        }).observe(document.getElementById('app')!, { childList: true });
        location.hash = '#/atelier';
      }),
  );
  expect(first).toEqual({ x: 0, y: 0, w: 375 });
});
