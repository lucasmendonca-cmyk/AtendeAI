import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(import.meta.dirname, 'pages'),
  publicDir: resolve(import.meta.dirname, 'public'),
  base: './',
  plugins: [react()],
  css: { postcss: resolve(import.meta.dirname, 'postcss.config.js') },
  build: {
    outDir: resolve(import.meta.dirname, 'dist'),
    emptyOutDir: false,
    target: 'chrome120',
    rollupOptions: { input: { app: resolve(import.meta.dirname, 'pages/app.html'), panel: resolve(import.meta.dirname, 'pages/panel.html') } },
  },
});
