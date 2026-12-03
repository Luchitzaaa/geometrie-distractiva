import { defineConfig } from 'vitest/config';
import { swSource } from './src/pwa/sw-source.ts';
import type { Plugin } from 'vite';

/**
 * La build: CSS-ul intră direct în index.html (nu mai blochează afișarea cu o cerere separată),
 * iar fonturile folosite imediat sunt preîncărcate, ca textul să nu sară când se schimbă fontul.
 */
function inlineCssAndPreloadFonts(): Plugin {
  // fără preîncărcare, textul sare când sosesc fonturile (măsurat: CLS până la 0,23, de la fontul cursiv)
  const PRELOAD = [/literata-latin-400-normal.*\.woff2$/, /literata-latin-400-italic.*\.woff2$/,/literata-latin-600-normal.*\.woff2$/, /caveat-latin-500-normal.*\.woff2$/];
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
 * La un link direct spre o lecție, browserul ar afla de codul capitolului abia după ce rulează codul
 * principal. Un script mic din pagină citește capitolul din adresă și îl cere de la început, în paralel.
 */
function preloadChapter(): Plugin {
  return {
    name: 'caiet-preload-capitol',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const chunks = Object.values(ctx.bundle).filter((c) => c.type === 'chunk');
        const byFile = new Map(chunks.map((c) => [c.fileName, c]));
        /** Fișierul și tot ce importă el, fără codul principal (care e deja cerut de pagină). */
        const withDeps = (file: string, out = new Set<string>()): Set<string> => {
          const c = byFile.get(file);
          if (!c || c.isEntry || out.has(file)) return out;
          out.add(file);
          for (const dep of c.imports) withDeps(dep, out);
          return out;
        };
        const source = (re: RegExp) => chunks.find((c) => c.facadeModuleId && re.test(c.facadeModuleId.replaceAll('\\', '/')));
        const glossaries = source(/\/chapters\/glossaries\.ts$/);
        const map: Record<string, string[]> = {};
        for (const c of chunks) {
          const id = c.facadeModuleId?.replaceAll('\\', '/').match(/\/chapters\/([a-z-]+)\/index\.ts$/)?.[1];
          if (!id) continue;
          const files = withDeps(c.fileName);
          if (glossaries) withDeps(glossaries.fileName, files);
          map[id] = [...files].map((f) => `./${f}`);
        }
        if (!Object.keys(map).length) throw new Error('preîncărcarea capitolelor: nu am găsit niciun capitol în build');
        const script = `<script>(function(){var m=${JSON.stringify(map)};(m[location.hash.split('/')[1]]||[]).forEach(function(f){var l=document.createElement('link');l.rel='modulepreload';l.crossOrigin='';l.href=f;document.head.appendChild(l)})})()</script>`;
        return html.replace('</title>', () => `</title>${script}`);
      },
    },
  };
}

/**
 * Service worker pentru instalare și mers offline: la prima vizită salvează toate fișierele aplicației
 * (lista exactă, generată la build), apoi le servește din cache. O versiune nouă înlocuiește cache-ul vechi.
 */
function serviceWorker(): Plugin {
  const PUBLIC = ['./', 'index.html', 'centru.json', 'manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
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
      for (const ch of built.sort().join('|') + swSource('', [])) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
      const source = swSource(hash.toString(36), files);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

// base './' ca build-ul să meargă la fel într-un subfolder și în rădăcină (Cloudflare Pages, Netlify, GitHub Pages).
// Cu `--mode single` (npm run share) totul ajunge într-un singur HTML: cod, stiluri și fonturi.
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: './',
    plugins: single ? [] : [inlineCssAndPreloadFonts(), preloadChapter(), serviceWorker()],
    build: single
      ? {
          target: 'es2020',
          outDir: 'dist-single',
          assetsInlineLimit: 100_000_000, // fonturile intră direct în CSS
          cssCodeSplit: false,
          rollupOptions: { output: { inlineDynamicImports: true } }, // atelierul intră în același fișier
        }
      : { target: 'es2020', assetsInlineLimit: 0 },
    // „npm run test:math” rulează verificările de matematică, mai lente, ținute separat de testele de la publicare
    test: { include: mode === 'math' ? ['tests/math/**/*.math.ts'] : ['src/**/*.test.ts'], environment: 'node', testTimeout: mode === 'math' ? 120_000 : 5_000 },
  };
});
