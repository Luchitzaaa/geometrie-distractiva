// „Apasă ca să afli”: Dicționarul, panoul (foaie jos pe telefon, notă pe margine pe ecran lat),
// închiderea cu Esc și cu apăsare în afară, focusul care revine, evidențierea în ambele sensuri.
import { test, expect } from '@playwright/test';

test('Dicționar: căutare fără diacritice, explicație cu straturi, Esc întoarce focusul', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/#/dictionar');
  await page.getByRole('searchbox').fill('baza mica');
  await expect(page.locator('.dict li')).toHaveCount(1);
  const term = page.getByRole('button', { name: 'baza mică' });
  await term.click();
  const panel = page.locator('.xp-panel');
  await expect(panel).toBeVisible();
  await expect(panel).toHaveClass(/as-note/);
  await expect(panel.locator('.xp-short')).toContainText('Cea mai scurtă');
  await panel.getByRole('button', { name: 'Nu am înțeles' }).click();
  await expect(panel.locator('.xp-body')).toContainText('găleată');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(term).toBeFocused();
});

test('lecția model: desenul spune valoarea de acum, „de ce?” la demonstrație, legăturile duc la lecții', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/trapez/linia-mijlocie');
  await page.locator('#explore svg').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const measured = (await page.locator('#explore .readout dd.em').first().innerText()).trim();
  await page.locator('#explore .hitline[aria-label="linia mijlocie MN"]').click({ force: true });
  const panel = page.locator('.xp-panel');
  await expect(panel.locator('.xp-live')).toContainText(measured);
  await page.keyboard.press('Escape');
  // apăsarea pe B din formulă aprinde baza mare pe desen
  await page.locator('.formula [data-sym="B"]').click();
  await expect(page.locator('#explore [data-sym="B"].sym-hi')).toHaveCount(1);
  await page.keyboard.press('Escape');
  // fiecare pas al demonstrației are „de ce?”
  await page.locator('#proof').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  for (let i = 0; i < 6; i++) {
    await expect(page.locator('#proof .why-btn')).toHaveCount(1);
    await page.locator('#proof .why-btn').click();
    await expect(panel.locator('.xp-title')).toHaveText('De ce am făcut asta?');
    await page.keyboard.press('Escape');
    if (i < 5) await page.locator('#proof .btn-main').click();
  }
  for (let y = 0; y < 20000; y += 700) await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await expect(page.locator('#links a')).toHaveCount(4);
  await page.locator('#links a').first().click();
  await expect(page.locator('h1')).toHaveText('Ce este un trapez');
});

test('telefon: foaia de jos stă în ecran și se închide la apăsare în afară; simbolul se aprinde și în desen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/trapez/ce-este-trapezul');
  await page.waitForTimeout(600);
  // un simbol de test în text și un segment cu același simbol în desen
  await page.evaluate(() => {
    const p = document.createElement('p');
    p.innerHTML = '<button type="button" class="gl sym" data-sym="B" data-g="baza-mare">B</button>';
    document.querySelector('.lesson .sec p')!.before(p);
    const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    ln.setAttribute('data-sym', 'B');
    ln.setAttribute('id', 'test-line');
    document.querySelector('.lesson svg .layer-main')!.appendChild(ln);
  });
  await page.locator('.gl.sym').click();
  const panel = page.locator('.xp-panel');
  await expect(panel).toBeVisible();
  await expect(panel).not.toHaveClass(/as-note/);
  const box = (await panel.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(741);
  expect(box.width).toBeLessThanOrEqual(361);
  await expect(page.locator('#test-line')).toHaveClass(/sym-hi/);
  await page.mouse.click(180, 60);
  await expect(panel).toBeHidden();
});
