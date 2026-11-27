import { defineConfig } from 'vitest/config';

// base './' ca build-ul să meargă la fel pe GitHub Pages (subfolder) și pe Netlify (rădăcină).
// Cu `--mode single` (npm run share) totul ajunge într-un singur HTML: cod, stiluri și fonturi.
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: './',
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
