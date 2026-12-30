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

test('unghi drept dintr-o singură atingere, cu pătrățel', async ({ page }) => {
  const f = await open(page);
  await f.drag([100, 440], [260, 440]);
  await f.drag([100, 440], [100, 320]);
  await tool(page, 'Unghi');
  await f.tap([130, 410]);
  await expect(count(page, '.at-arc')).toHaveCount(1);
  expect(await count(page, '.at-arc').getAttribute('d')).not.toContain('A'); // pătrățel, nu arc
  await expect(page.locator('.at-hint')).toContainText('90°');
});

test('înălțimea: unghi drept la picior, iar lungimea bazei nu pare a unei jumătăți', async ({ page }) => {
  const f = await open(page);
  await triangle(f);
  await f.drag([180, 240], [180, 440]);
  await tool(page, 'Unghi');
  await f.tap([195, 425]);
  await expect(count(page, '.at-arc.at-right')).toHaveCount(1);
  const x = await page.locator('.atelier-board text.at-len').evaluateAll((els) => els.map((e) => [e.textContent, Number(e.getAttribute('x'))] as const));
  const d = Number(await count(page, '.at-pt').last().getAttribute('cx'));
  const bases = x.filter(([t]) => t === '5 cm').map(([, at]) => at);
  expect(bases.some((at) => Math.abs(at - d) < 1), 'lungimea lui AB stă la mijlocul lui').toBe(true);
});

test('unghiul se vede cât ții degetul și se pune abia când îl ridici; merge și pe vârf', async ({ page }) => {
  const f = await open(page);
  await triangle(f);
  await tool(page, 'Unghi');
  await f.touch('touchStart', [110, 425]);
  await expect(page.locator('.atelier-board .at-preview')).not.toHaveCount(0);
  await expect(page.locator('.atelier-board text.at-bubble, .atelier-board text.at-ang').filter({ hasText: '°' })).not.toHaveCount(0);
  await expect(count(page, '.at-arc:not(.at-preview)')).toHaveCount(0);
  await f.touch('touchEnd');
  await expect(count(page, '.at-arc:not(.at-preview)')).toHaveCount(1);
  await f.tap([280, 440]); // chiar pe vârful B
  await expect(count(page, '.at-arc:not(.at-preview)')).toHaveCount(2);
});

test('cerc: atingi centrul, tragi raza, iar lungimea apare cât tragi', async ({ page }) => {
  const f = await open(page);
  await tool(page, 'Cerc');
  await f.touch('touchStart', [180, 320]);
  await f.touch('touchMove', [242, 322]);
  await expect(page.locator('.atelier-board text.at-bubble')).toHaveText('r = 1,5 cm');
  await expect(page.locator('.atelier-board .at-radius')).toHaveCount(1);
  await f.touch('touchEnd');
  await expect(count(page, '.at-circle')).toHaveCount(1);
  expect(await labels(page)).toContain('r = 1,5 cm');
  // o singură atingere nu face un cerc de rază zero
  await f.tap([300, 500]);
  await expect(count(page, '.at-circle')).toHaveCount(1);
  await tool(page, 'Radieră');
  await f.drag([180, 370], [180, 390], [180, 400]);
  await expect(count(page, '.at-circle')).toHaveCount(0);
  await expect(count(page, '.at-pt'), 'centrul pleacă odată cu cercul').toHaveCount(0);
  await page.getByRole('button', { name: 'Anulează' }).click();
  await expect(count(page, '.at-circle')).toHaveCount(1);
});

const pick = async (page: Page, name: string) => {
  await tool(page, 'Construiește');
  await page.locator('.at-build', { hasText: name }).click();
};

test('perpendiculara dintr-un punct pe o dreaptă, în trei atingeri', async ({ page }) => {
  const f = await open(page);
  await f.drag([80, 440], [280, 440]); // baza
  await tool(page, 'Cerc');
  await f.drag([140, 300], [180, 300]); // centrul e punctul din afara dreptei
  await pick(page, 'Perpendiculară'); // atingerile 1 și 2
  await f.tap([140, 300]); // atingerea 3
  await expect(count(page, '.at-line')).toHaveCount(1);
  const line = count(page, '.at-line');
  expect(await line.getAttribute('x1')).toBe(await line.getAttribute('x2')); // verticală pe o bază orizontală
});

test('paralela și mijlocul: întâi segmentul, apoi punctul', async ({ page }) => {
  const f = await open(page);
  await triangle(f);
  await pick(page, 'Mijloc');
  await f.tap([180, 440]);
  await expect(count(page, '.at-pt')).toHaveCount(4);
  await pick(page, 'Paralelă');
  await f.tap([130, 340]); // latura AC
  await f.tap([180, 440]); // mijlocul bazei
  await expect(count(page, '.at-line')).toHaveCount(1);
  await page.getByRole('button', { name: 'Anulează' }).click();
  await expect(count(page, '.at-line')).toHaveCount(0);
});

test('toate butoanele au cel puțin 44 px, și în meniuri', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await open(page);
  const small = () =>
    page.locator('.atelier button:visible').evaluateAll((els) => els.map((e) => [e.getAttribute('aria-label') ?? e.textContent, e.getBoundingClientRect()] as const).filter(([, r]) => r.width < 44 || r.height < 44).map(([n]) => n));
  expect(await small()).toEqual([]);
  await page.getByRole('button', { name: 'Meniu' }).click();
  expect(await small()).toEqual([]);
  await page.getByRole('button', { name: 'Ghid' }).click();
  expect(await small()).toEqual([]);
  await tool(page, 'Construiește');
  await expect(page.locator('.at-build')).toHaveCount(3);
  expect(await small()).toEqual([]);
  expect(errors).toEqual([]);
});
