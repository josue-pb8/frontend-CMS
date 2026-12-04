/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // El puerto 5173 ya está permitido en CORS_ORIGINS del CMS
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
});
