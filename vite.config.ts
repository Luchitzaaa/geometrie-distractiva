import { defineConfig } from 'vitest/config';

// base './' ca build-ul să meargă la fel pe GitHub Pages (subfolder) și pe Netlify (rădăcină).
export default defineConfig({
  base: './',
  build: { target: 'es2020', assetsInlineLimit: 0 },
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
});
