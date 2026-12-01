import type { Page } from '@playwright/test';

/** Derulează toată pagina, ca un elev: secțiunile de jos ale lecției se construiesc abia când ajungi la ele. */
export async function scrollThrough(page: Page): Promise<void> {
  // codul capitolului se descarcă după deschiderea paginii: întâi așteptăm să apară titlul
  await page.locator('main h1').first().waitFor();
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 350) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(200);
}
