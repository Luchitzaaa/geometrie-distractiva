// Screenshot-uri pe trei lățimi + verificări care prind desene „rupte” pe ecran mic.
// Rulează cu: npm run shots   (imaginile ajung în tests/e2e/shots/)
import { test, expect, type Page } from '@playwright/test';

const ALL = [
  '#/',
  '#/dictionar',
  '#/confidentialitate',
  '#/despre',
  '#/profesor',
  '#/numere-reale',
  '#/numere-reale/scoaterea-factorilor',
  '#/numere-reale/test',
  '#/numere-reale/radical-din-patrat-perfect',
  '#/numere-reale/numere-irationale',
  '#/numere-reale/compararea-numerelor',
  '#/numere-reale/modulul',
  '#/numere-reale/operatii-numere-reale',
  '#/numere-reale/rationalizarea',
  '#/numere-reale/mediile',
  '#/numere-reale/ecuatia-x-patrat',
  '#/date',
  '#/date/produsul-cartezian',
  '#/date/sistemul-de-axe',
  '#/date/distanta-dintre-puncte',
  '#/date/tabele-si-grafice',
  '#/date/poligonul-frecventelor',
  '#/date/test',
  '#/fisa?c=date&n=6&seed=4821&en=1',
  '#/asemanare',
  '#/asemanare/segmente-proportionale',
  '#/asemanare/teorema-lui-thales',
  '#/asemanare/reciproca-lui-thales',
  '#/asemanare/teorema-fundamentala',
  '#/asemanare/criterii-de-asemanare',
  '#/asemanare/raportul-ariilor',
  '#/asemanare/test',
  '#/fisa?c=asemanare&n=6&seed=4821&en=1',
  '#/relatii-metrice',
  '#/relatii-metrice/teorema-inaltimii',
  '#/relatii-metrice/teorema-catetei',
  '#/relatii-metrice/pitagora-si-reciproca',
  '#/relatii-metrice/functii-trigonometrice',
  '#/relatii-metrice/rezolvarea-triunghiului',
  '#/relatii-metrice/figuri-regulate',
  '#/relatii-metrice/test',
  '#/fisa?c=relatii-metrice&n=6&seed=4821&en=1',
  '#/ecuatii',
  '#/ecuatii/egalitati-echivalente',
  '#/ecuatii/ecuatia-de-gradul-intai',
  '#/ecuatii/sisteme-substitutie',
  '#/ecuatii/sisteme-reducere',
  '#/ecuatii/probleme-cu-ecuatii',
  '#/ecuatii/test',
  '#/fisa?c=ecuatii&n=6&seed=4821&en=1',
  '#/fisa?c=numere-reale&n=6&seed=4821&en=1',
  '#/trapez',
  '#/trapez/ce-este-trapezul',
  '#/trapez/linia-mijlocie',
  '#/trapez/segmentul-dintre-diagonale',
  '#/trapez/aria-si-perimetrul',
  '#/trapez/unghiurile-alaturate',
  '#/trapez/isoscel-unghiurile',
  '#/trapez/isoscel-diagonalele',
  '#/trapez/isoscel-proiectia',
  '#/trapez/trapezul-dreptunghic',
  '#/trapez/test',
  '#C:/Program Files/Git/',
  '#/triunghi',
  '#/paralelogram',
  '#/dreptunghi-patrat',
  '#/romb',
  '#/cerc',
  '#/triunghi/ce-este-triunghiul',
  '#/triunghi/suma-unghiurilor',
  '#/triunghi/triunghiul-isoscel',
  '#/triunghi/triunghiul-dreptunghic',
  '#/triunghi/teorema-lui-pitagora',
  '#/triunghi/aria-triunghiului',
  '#/triunghi/test',
  '#/paralelogram/ce-este-paralelogramul',
  '#/paralelogram/laturile-si-unghiurile',
  '#/paralelogram/diagonalele-paralelogramului',
  '#/paralelogram/linia-mijlocie-in-triunghi',
  '#/paralelogram/centrul-de-greutate',
  '#/paralelogram/aria-paralelogramului',
  '#/paralelogram/test',
  '#/dreptunghi-patrat/ce-sunt-dreptunghiul-si-patratul',
  '#/dreptunghi-patrat/dreptunghiul',
  '#/dreptunghi-patrat/patratul',
  '#/dreptunghi-patrat/test',
  '#/romb/ce-este-rombul',
  '#/romb/diagonalele-rombului',
  '#/romb/aria-rombului',
  '#/romb/test',
  '#/cerc/elementele-cercului',
  '#/cerc/unghiul-inscris',
  '#/cerc/coardele',
  '#/cerc/coarde-egale-paralele',
  '#/cerc/tangenta-la-cerc',
  '#/cerc/poligoane-regulate',
  '#/cerc/lungimea-si-aria-cercului',
  '#/cerc/test',
  '#/atelier',
  '#/greseli',
  '#/fisa?c=trapez&n=6&seed=4821&en=1',
  '#/progres',
].join(',');

const ROUTES = (process.env.ROUTES ?? ALL)
  .split(',')
  .filter(Boolean);

const WIDTHS = [
  { name: 'telefon', width: 360, height: 740 },
  { name: 'tableta', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 900 },
];

async function settle(page: Page) {
  // Derulăm până jos ca să pornească toate figurile care se desenează la apariție.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1500);
}

for (const w of WIDTHS) {
  for (const route of ROUTES) {
    const slug = route.replace(/[#/?&=]+/g, '-').replace(/^-|-$/g, '') || 'cuprins';
    test(`${w.name} ${route}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await page.setViewportSize({ width: w.width, height: w.height });
      await page.goto('/' + route);
      await settle(page);

      // 1. Nimic nu iese din ecran pe orizontală.
      const overflow = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const bad: string[] = [];
        // elementele din containere derulabile pe orizontală (bara de unelte) au voie să iasă din ecran
        const inScroller = (el: Element) => {
          for (let p = el.parentElement; p; p = p.parentElement) {
            const ox = getComputedStyle(p).overflowX;
            if (ox === 'auto' || ox === 'scroll') return true;
          }
          return false;
        };
        document.querySelectorAll('body *').forEach((el) => {
          if (inScroller(el)) return;
          // interiorul unui SVG e decupat de SVG; contează doar marginea lui
          if (el instanceof SVGElement && !(el instanceof SVGSVGElement)) return;
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.right > vw + 1 && getComputedStyle(el).position !== 'fixed') {
            bad.push(`${el.tagName.toLowerCase()}.${(el as HTMLElement).className || ''} → ${Math.round(r.right)}px`);
          }
        });
        return { scroll: document.documentElement.scrollWidth - vw, bad: bad.slice(0, 8) };
      });
      expect(overflow.bad, `elemente ieșite din ecran: ${overflow.bad.join(', ')}`).toEqual([]);
      expect(overflow.scroll).toBeLessThanOrEqual(0);

      // 2. Butoanele și punctele tragabile au minim 44px pe ecranele tactile.
      if (w.width < 800) {
        const small = await page.evaluate(() => {
          const out: string[] = [];
          document.querySelectorAll('button, a.btn, .handle .hit, input').forEach((el) => {
            // o căsuță din interiorul unei etichete se apasă pe toată eticheta
            const target = el.matches('input[type=checkbox], input[type=radio]') && el.closest('label') ? el.closest('label')! : el;
            const r = target.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) return;
            if (el.closest('[hidden]')) return;
            if ((el as HTMLInputElement).type === 'range') return;
            // termenii apăsabili din mijlocul unei propoziții: excepția „inline” din WCAG 2.5.8
            // (ținta lor e oricum mărită cu ::after, fără să strice rândul)
            if (el.matches('.gl:not(.dict-term)') && el.closest('p, li, .formula, .statement, dd')) return;
            if (r.height < 43.5 || (el.matches('.handle .hit') && r.width < 43.5)) out.push(`${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''} ${Math.round(r.width)}×${Math.round(r.height)}`);
          });
          return out.slice(0, 8);
        });
        expect(small, `ținte tactile prea mici: ${small.join(', ')}`).toEqual([]);
      }

      expect(errors).toEqual([]);
      await page.screenshot({ path: `tests/e2e/shots/${w.name}-${slug}.png`, fullPage: true });
    });
  }
}
