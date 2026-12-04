// Etapa 3: secțiunea se numește „Demonstrație”, are ipoteză/concluzie, pași numerotați cu motiv,
// trecerea între pași se animează (stânga ↔ dreapta), iar figura aprinde ce se folosește la pas.
import { test, expect } from '@playwright/test';
import { scrollThrough } from './helpers';

const LESSONS = ['elementele-cercului', 'unghiul-inscris', 'coardele', 'coarde-egale-paralele', 'tangenta-la-cerc', 'poligoane-regulate', 'lungimea-si-aria-cercului'];

for (const id of LESSONS) {
  test(`${id}: Demonstrație cu ipoteză, concluzie, pași numerotați și motive`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/cerc/${id}`);
    await scrollThrough(page);
    const proof = page.locator('#proof');
    await expect(proof.locator('h2').first()).toHaveText(/Demonstrație$/);
    await expect(proof.locator('.proof-hc dt').nth(0)).toHaveText('Ipoteză');
    await expect(proof.locator('.proof-hc dt').nth(1)).toHaveText('Concluzie');
    const next = proof.locator('.proof-controls .btn-main');
    let n = 0;
    while (await next.isEnabled()) {
      n++;
      await expect(proof.locator('.proof-text .pf-n')).toHaveText(`${n}. `);
      await expect(proof.locator('.proof-text .proof-because')).toBeVisible();
      await next.click();
      await page.waitForTimeout(50);
    }
    expect(n).toBeGreaterThanOrEqual(3);
    await expect(proof.getByRole('button', { name: '← Pasul anterior' })).toBeEnabled();
    expect(await page.locator('main').innerText()).not.toContain('De ce e adevărat');
  });
}

test('pasul se aprinde în figură, iar textul alunecă între pași', async ({ page }) => {
  await page.goto('/#/cerc/coardele');
  await scrollThrough(page);
  const proof = page.locator('#proof');
  await proof.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const next = proof.locator('.proof-controls .btn-main');
  await next.click(); // pasul 2: razele OA, OB
  await expect(proof.locator('.proof-stage svg line.em').first()).toBeAttached({ timeout: 4000 });
  await expect(proof.locator('.proof-text .pf-n')).toHaveText('2. ', { timeout: 3000 });
  await page.waitForTimeout(700);
  // animația: pe parcurs, textul are un transform sau o opacitate între 0 și 1
  await next.click();
  const mid = await proof.locator('.proof-text').evaluate(async (el) => {
    await new Promise((r) => setTimeout(r, 60));
    return { op: getComputedStyle(el).opacity, tr: getComputedStyle(el).transform };
  });
  expect(mid.op !== '1' || mid.tr !== 'none').toBe(true);
  await expect(proof.locator('.proof-text .pf-n')).toHaveText('3. ', { timeout: 3000 });
  await page.getByRole('button', { name: '← Pasul anterior' }).click();
  await expect(proof.locator('.proof-text .pf-n')).toHaveText('2. ', { timeout: 3000 });
});

for (const id of ['elementele-cercului', 'unghiul-inscris', 'coardele', 'coarde-egale-paralele', 'tangenta-la-cerc', 'poligoane-regulate']) {
  test(`${id}: comutatorul „Ca în caiet” arată teorema, ipoteza, concluzia și pașii`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/cerc/${id}`);
    await scrollThrough(page);
    const proof = page.locator('#proof');
    await proof.getByRole('button', { name: 'Ca în caiet' }).click();
    const acad = proof.locator('.school-proofs');
    await expect(acad).toBeVisible();
    await expect(proof.locator('.proof').first()).toBeHidden();
    await expect(acad.locator('.sp-teorema')).toContainText('Teoremă.');
    await expect(acad.locator('.sp-hc dt').first()).toHaveText('Ipoteză');
    expect(await acad.locator('.sp-steps li').count()).toBeGreaterThanOrEqual(4);
    expect(await acad.innerText()).not.toMatch(/\{(seg|ang|tri|arc|pt):/);
    await proof.getByRole('button', { name: 'Animată' }).click();
    await expect(proof.locator('.proof').first()).toBeVisible();
  });
}

test('lecția cu aria discului nu are variantă academică', async ({ page }) => {
  await page.goto('/#/cerc/lungimea-si-aria-cercului');
  await scrollThrough(page);
  await expect(page.locator('#proof').getByRole('button', { name: 'Varianta academică' })).toHaveCount(0);
});

// Capitolul Triunghiul: aceeași structură.
const TRI = ['ce-este-triunghiul', 'suma-unghiurilor', 'triunghiul-isoscel', 'triunghiul-dreptunghic', 'teorema-lui-pitagora', 'aria-triunghiului'];
for (const id of TRI) {
  test(`triunghi/${id}: Demonstrație cu ipoteză, concluzie, pași numerotați și motive`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/triunghi/${id}`);
    await scrollThrough(page);
    const proof = page.locator('#proof');
    await expect(proof.locator('h2').first()).toHaveText(/Demonstrație$/);
    await expect(proof.locator('.proof-hc dt').nth(0)).toHaveText('Ipoteză');
    await expect(proof.locator('.proof-hc dt').nth(1)).toHaveText('Concluzie');
    const next = proof.locator('.proof-controls .btn-main');
    let n = 0;
    while (await next.isEnabled()) {
      n++;
      await expect(proof.locator('.proof-text .pf-n')).toHaveText(`${n}. `);
      await expect(proof.locator('.proof-text .proof-because')).toBeVisible();
      await next.click();
      await page.waitForTimeout(50);
    }
    expect(n).toBe(4); // 5 pași = 4 apăsări pe „Pasul următor”
  });
}

for (const id of TRI.slice(1)) {
  test(`triunghi/${id}: varianta academică`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/triunghi/${id}`);
    await scrollThrough(page);
    const proof = page.locator('#proof');
    await proof.getByRole('button', { name: 'Ca în caiet' }).click();
    const acad = proof.locator('.school-proofs');
    await expect(acad.locator('.sp-teorema')).toContainText('Teoremă.');
    expect(await acad.locator('.sp-steps li').count()).toBeGreaterThanOrEqual(3);
  });
}

test('inegalitatea triunghiului nu are variantă academică', async ({ page }) => {
  await page.goto('/#/triunghi/ce-este-triunghiul');
  await scrollThrough(page);
  await expect(page.locator('#proof').getByRole('button', { name: 'Varianta academică' })).toHaveCount(0);
});

// Capitolul Trapezul: lecție → numărul de pași ai demonstrației.
const TRAP: Record<string, number> = {
  'ce-este-trapezul': 5,
  'linia-mijlocie': 6,
  'segmentul-dintre-diagonale': 5,
  'aria-si-perimetrul': 5,
  'unghiurile-alaturate': 5,
  'isoscel-unghiurile': 6,
  'isoscel-diagonalele': 6,
  'isoscel-proiectia': 6,
  'trapezul-dreptunghic': 5,
};
for (const [id, steps] of Object.entries(TRAP)) {
  test(`trapez/${id}: Demonstrație cu ipoteză, concluzie, motive; academică`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/trapez/${id}`);
    await scrollThrough(page);
    const proof = page.locator('#proof');
    await expect(proof.locator('h2').first()).toHaveText(/Demonstrație$/);
    await expect(proof.locator('.proof-hc dt').nth(0)).toHaveText('Ipoteză');
    await expect(proof.locator('.proof-hc dt').nth(1)).toHaveText('Concluzie');
    const next = proof.locator('.proof-controls .btn-main');
    let n = 0;
    while (await next.isEnabled()) {
      n++;
      await expect(proof.locator('.proof-text .pf-n')).toHaveText(`${n}. `);
      await expect(proof.locator('.proof-text .proof-because')).toBeVisible();
      await next.click();
      await page.waitForTimeout(50);
    }
    expect(n).toBe(steps - 1);
    await proof.getByRole('button', { name: 'Ca în caiet' }).click();
    const acad = proof.locator('.school-proofs');
    await expect(acad.locator('.sp-teorema')).toContainText('Teoremă.');
    expect(await acad.locator('.sp-steps li').count()).toBeGreaterThanOrEqual(3);
    expect(errors).toEqual([]);
  });
}

// Capitolul Paralelogramul: lecție → numărul de pași ai demonstrației.
const PAR: Record<string, number> = {
  'ce-este-paralelogramul': 5,
  'laturile-si-unghiurile': 5,
  'diagonalele-paralelogramului': 5,
  'linia-mijlocie-in-triunghi': 5,
  'centrul-de-greutate': 6,
  'aria-paralelogramului': 5,
};
for (const [id, steps] of Object.entries(PAR)) {
  test(`paralelogram/${id}: Demonstrație cu ipoteză, concluzie, motive; academică și ca în caiet`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/paralelogram/${id}`);
    await scrollThrough(page);
    const proof = page.locator('#proof');
    await expect(proof.locator('h2').first()).toHaveText(/Demonstrație$/);
    await expect(proof.locator('.proof-hc dt').nth(0)).toHaveText('Ipoteză');
    await expect(proof.locator('.proof-hc dt').nth(1)).toHaveText('Concluzie');
    const next = proof.locator('.proof-controls .btn-main');
    let n = 0;
    while (await next.isEnabled()) {
      n++;
      await expect(proof.locator('.proof-text .pf-n')).toHaveText(`${n}. `);
      await expect(proof.locator('.proof-text .proof-because')).toBeVisible();
      await next.click();
      await page.waitForTimeout(50);
    }
    expect(n).toBe(steps - 1);
    await proof.getByRole('button', { name: 'Ca în caiet' }).click();
    expect(await proof.locator('.school-proofs .sp-steps li').count()).toBeGreaterThanOrEqual(3);
    await proof.getByRole('button', { name: 'Ca în caiet' }).click();
    const acad = proof.locator('.school-proofs');
    await expect(acad.locator('.sp-teorema')).toContainText('Teoremă.');
    expect(await acad.locator('.sp-steps li').count()).toBeGreaterThanOrEqual(3);
    expect(errors).toEqual([]);
  });
}

// Capitolele Dreptunghiul și pătratul, Rombul: lecție → numărul de pași ai demonstrației.
const DR_ROMB: [string, string, number][] = [
  ['dreptunghi-patrat', 'ce-sunt-dreptunghiul-si-patratul', 5],
  ['dreptunghi-patrat', 'dreptunghiul', 5],
  ['dreptunghi-patrat', 'patratul', 6],
  ['romb', 'ce-este-rombul', 5],
  ['romb', 'diagonalele-rombului', 5],
  ['romb', 'aria-rombului', 5],
];
for (const [chapter, id, steps] of DR_ROMB) {
  test(`${chapter}/${id}: Demonstrație cu ipoteză, concluzie, motive; academică și ca în caiet`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/#/${chapter}/${id}`);
    await scrollThrough(page);
    const proof = page.locator('#proof');
    await expect(proof.locator('h2').first()).toHaveText(/Demonstrație$/);
    await expect(proof.locator('.proof-hc dt').nth(0)).toHaveText('Ipoteză');
    await expect(proof.locator('.proof-hc dt').nth(1)).toHaveText('Concluzie');
    const next = proof.locator('.proof-controls .btn-main');
    let n = 0;
    while (await next.isEnabled()) {
      n++;
      await expect(proof.locator('.proof-text .pf-n')).toHaveText(`${n}. `);
      await expect(proof.locator('.proof-text .proof-because')).toBeVisible();
      await next.click();
      await page.waitForTimeout(50);
    }
    expect(n).toBe(steps - 1);
    await proof.getByRole('button', { name: 'Ca în caiet' }).click();
    expect(await proof.locator('.school-proofs .sp-steps li').count()).toBeGreaterThanOrEqual(2);
    await proof.getByRole('button', { name: 'Ca în caiet' }).click();
    const acad = proof.locator('.school-proofs');
    await expect(acad.locator('.sp-teorema')).toContainText('Teoremă.');
    expect(await acad.locator('.sp-steps li').count()).toBeGreaterThanOrEqual(2);
    expect(errors).toEqual([]);
  });
}
