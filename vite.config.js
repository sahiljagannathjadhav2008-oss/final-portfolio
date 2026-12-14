import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves project sites from https://USER.github.io/REPOSITORY/
// The deploy workflow sets VITE_BASE="/REPOSITORY/" automatically from the repo name.
// Locally (npm run dev) the base is "/". Use "./" style relative paths nowhere else:
// every asset goes through src/utils/asset.js which respects this base.
export default defineConfig(() => {
  let base = process.env.VITE_BASE || '/';
  if (!base.startsWith('/')) base = '/' + base;
  if (!base.endsWith('/')) base += '/';
  return {
    base,
    plugins: [react()],
    build: { outDir: 'dist', sourcemap: false, chunkSizeWarningLimit: 700 },
    test: {
      environment: 'jsdom',
      include: ['tests/unit/**/*.test.js'],
    },
  };
});
