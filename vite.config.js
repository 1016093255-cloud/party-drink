import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: '.',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: { input: 'index.html' }
  },
  server: { host: '0.0.0.0', port: 4173 }
});
