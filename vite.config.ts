import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';

/**
 * La build: CSS-ul intră direct în index.html (nu mai blochează afișarea cu o cerere separată),
 * iar fonturile folosite imediat sunt preîncărcate, ca textul să nu sară când se schimbă fontul.
 */
function inlineCssAndPreloadFonts(): Plugin {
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
          const css = String(chunk.source).replace(/url\(\.\//g, `url(./${dir}`);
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

// base './' ca build-ul să meargă la fel pe GitHub Pages (subfolder) și pe Netlify (rădăcină).
// Cu `--mode single` (npm run share) totul ajunge într-un singur HTML: cod, stiluri și fonturi.
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: './',
    plugins: single ? [] : [inlineCssAndPreloadFonts()],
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
