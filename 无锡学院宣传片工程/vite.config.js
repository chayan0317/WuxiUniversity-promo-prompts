import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  server: { host: '127.0.0.1', port: 4317, strictPort: true },
  build: { outDir: 'dist', assetsInlineLimit: 0 },
});
