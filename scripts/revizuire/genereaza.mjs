// Scrie documentul de revizuire: share/revizuire/00-citeste-intai.pdf și câte un PDF pe capitol,
// plus textul simplu al fiecăruia. Folosire: npm run revizuire
import { mkdirSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';

const OUT = 'share/revizuire';
const server = await createServer({ server: { port: 5191, strictPort: true }, logLevel: 'error' });
await server.listen();
const base = 'http://localhost:5191/scripts/revizuire/index.html';
const browser = await chromium.launch();
const errors = [];
let total = { lectii: 0, probleme: 0, semne: 0, nealese: 0 };

try {
  const { chapters } = await server.ssrLoadModule('/src/chapters/catalog.ts').then((m) => ({ chapters: m.CATALOG }));
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(`${OUT}/text`, { recursive: true });
  const docs = [['', '00-citeste-intai'], ...chapters.map((c, i) => [c.id, `${String(i + 1).padStart(2, '0')}-${c.id}`])];
  for (const [id, name] of docs) {
    const context = await browser.newContext({ viewport: { width: 800, height: 1100 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    await page.goto(`${base}${id ? `?c=${id}` : ''}`);
    await page.waitForFunction(() => window.revizuire);
    const r = await page.evaluate(() => window.revizuire);
    errors.push(...r.erori);
    for (const k of Object.keys(total)) total[k] += r[k];
    writeFileSync(`${OUT}/text/${name}.txt`, await page.locator('main').innerText());
    await page.pdf({
      path: `${OUT}/${name}.pdf`,
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;font-size:8px;color:#666;text-align:center">${name} · pagina <span class="pageNumber"></span> din <span class="totalPages"></span></div>`,
      margin: { top: '14mm', bottom: '16mm', left: '16mm', right: '14mm' },
      preferCSSPageSize: false,
    });
    console.log(`${name}.pdf  ${(statSync(`${OUT}/${name}.pdf`).size / 1024).toFixed(0)} KB`);
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}

console.log(JSON.stringify(total));
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
