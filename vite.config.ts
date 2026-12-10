import { defineConfig } from 'vite';

export default defineConfig({
  base: '/night-shift/',
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
