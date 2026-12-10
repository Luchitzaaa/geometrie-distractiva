// Confidențialitate, „Despre | Termeni și condiții” și ștergerea datelor.
import { test, expect } from '@playwright/test';

for (const size of [
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
]) {
  test(`paginile juridice la ${size.width}px`, async ({ page }) => {
    const errors: string[] = [];
    const external: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) external.push(r.url());
    });
    await page.setViewportSize(size);
    await page.goto('/');
    for (const [link, title, file] of [
      ['confidențialitate', 'Confidențialitate', 'confidentialitate'],
      ['despre | termeni și condiții', 'Despre | Termeni și condiții', 'despre'],
    ]) {
      await page.locator('.footer a', { hasText: link }).click();
      await expect(page.locator('main h1')).toHaveText(title);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await page.screenshot({ path: `test-results/${file}-${size.width}.png`, fullPage: true });
    }
    await expect(page.locator('main')).toContainText('Luchitzaaa');
    await expect(page.locator('main')).toContainText('a fost scris cu ajutorul unui asistent AI, la cererea');
    await expect(page.locator('main')).toContainText('au fost scrise cu ajutorul unui asistent AI. Le-a revizuit Luchitzaaa.');
    await expect(page.locator('main')).toContainText('Nu le-a verificat niciun profesor de matematică.');
    await expect(page.locator('main')).toContainText('Textele și problemele au fost scrise cu ajutorul AI și nu au fost verificate de un profesor.');
    await expect(page.locator('main')).not.toContainText('Claude');
    await page.locator('.licenses summary').click();
    await expect(page.locator('.licenses pre')).toContainText('SIL OPEN FONT LICENSE');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(await page.context().cookies()).toEqual([]);
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
  });
}

test('„șterge progresul” scoate toate datele elevului, nu și numele centrului', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.setItem('caiet-geometrie.v1', JSON.stringify({ v: 1, lessons: { 'trapez/linia-mijlocie': { seen: true } }, tests: {} }));
    localStorage.setItem('caiet-geometrie.greseli.v1', JSON.stringify({ v: 1, items: {}, learned: 3 }));
    localStorage.setItem('caiet-geometrie.atelier.v1', JSON.stringify({ objs: [], seq: 1 }));
    localStorage.setItem('caiet-geometrie.centru.v1', JSON.stringify({ name: 'Centru', logo: '' }));
  });
  const keys = () => page.evaluate(() => Object.keys(localStorage).sort());
  const button = page.getByRole('button', { name: 'șterge progresul' });
  // dacă răspunde „Anulează”, nu se șterge nimic
  page.once('dialog', (d) => d.dismiss());
  await button.click();
  expect(await keys()).toHaveLength(4);
  page.once('dialog', (d) => {
    expect(d.message()).toContain('caietul de greșeli');
    void d.accept();
  });
  await Promise.all([page.waitForEvent('load'), button.click()]);
  await expect.poll(keys).toEqual(['caiet-geometrie.centru.v1']);
});
