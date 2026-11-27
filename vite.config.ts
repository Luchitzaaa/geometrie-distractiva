import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';

/**
 * La build: CSS-ul intră direct în index.html (nu mai blochează afișarea cu o cerere separată),
 * iar fonturile folosite imediat sunt preîncărcate, ca textul să nu sară când se schimbă fontul.
 */
function inlineCssAndPreloadFonts(): Plugin {
  // toate trei: fără preîncărcare, textul sare când sosesc fonturile (măsurat: CLS 0,09 și scor mai mic)
  const PRELOAD = [/literata-latin-400-normal.*\.woff2$/, /literata-latin-600-normal.*\.woff2$/, /caveat-latin-500-normal.*\.woff2$/];
  return {
    name: 'caiet-inline-css',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        let out = html;
        for (const [file, chunk] of Object.entries(ctx.bundle)) {
          if (chunk.type !== 'asset' || !file.endsWith('.css')) continue;
          const dir = file.slice(0, file.lastIndexOf('/') + 1); // de obicei „assets/”
          // fonturile .woff (format vechi) nu le mai cere niciun browser actual; rămân doar .woff2
          const css = String(chunk.source)
            .replace(/,\s*url\([^)]*\.woff\)\s*format\(["']woff["']\)/g, '')
            .replace(/url\(\.\//g, `url(./${dir}`);
          const tag = new RegExp(`<link rel="stylesheet"[^>]*href="\\./${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`);
          out = out.replace(tag, `<style>${css}</style>`);
        }
        const preloads = Object.keys(ctx.bundle)
          .filter((f) => PRELOAD.some((re) => re.test(f)))
          .map((f) => `<link rel="preload" href="./${f}" as="font" type="font/woff2" crossorigin>`)
          .join('');
        return out.replace('</title>', `</title>${preloads}`);
      },
    },
  };
}

/**
 * Service worker pentru instalare și mers offline: la prima vizită salvează toate fișierele aplicației
 * (lista exactă, generată la build), apoi le servește din cache. O versiune nouă înlocuiește cache-ul vechi.
 */
function serviceWorker(): Plugin {
  const PUBLIC = ['./', 'index.html', 'manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
  return {
    name: 'caiet-sw',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      // .woff: format vechi de font, nefolosit (CSS-ul din pagină cere doar .woff2)
      for (const f of Object.keys(bundle)) if (f.endsWith('.woff')) delete bundle[f];
      const built = Object.keys(bundle).filter((f) => f !== 'index.html' && !f.endsWith('.map') && !f.endsWith('.css'));
      const files = [...PUBLIC, ...built];
      // numele fișierelor au hash în ele, deci o listă nouă înseamnă o versiune nouă
      let hash = 0;
      for (const ch of built.sort().join('|')) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
      const source = `// Generat la build: lista fișierelor aplicației, pentru mers offline.
const CACHE = 'caiet-${hash.toString(36)}';
const FILES = ${JSON.stringify(files)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // navigarea primește mereu index.html din cache: aplicația pornește și fără internet
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('index.html').then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

// base './' ca build-ul să meargă la fel pe GitHub Pages (subfolder) și pe Netlify (rădăcină).
// Cu `--mode single` (npm run share) totul ajunge într-un singur HTML: cod, stiluri și fonturi.
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: './',
    plugins: single ? [] : [inlineCssAndPreloadFonts(), serviceWorker()],
    build: single
      ? {
          target: 'es2020',
          outDir: 'dist-single',
          assetsInlineLimit: 100_000_000, // fonturile intră direct în CSS
          cssCodeSplit: false,
          rollupOptions: { output: { inlineDynamicImports: true } }, // atelierul intră în același fișier
        }
      : { target: 'es2020', assetsInlineLimit: 0 },
    test: { include: ['src/**/*.test.ts'], environment: 'node' },
  };
});
