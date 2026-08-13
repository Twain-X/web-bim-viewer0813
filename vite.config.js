import { defineConfig } from 'vite';

// Relative assets keep the built site portable on Vercel preview URLs and subpaths.
export default defineConfig({
  base: './',
  assetsInclude: ['**/*.wasm', '**/*.glb'],
  build: { target: 'es2020' }
});
