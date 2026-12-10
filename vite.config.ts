import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/night-shift/',
  define: {
    __HAS_PORTRAIT__: JSON.stringify(fs.existsSync(path.resolve(import.meta.dirname, 'public/me.jpg'))),
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
