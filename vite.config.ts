import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    outDir: mode === 'android' ? 'dist-admin' : 'dist',
    emptyOutDir: true,
    copyPublicDir: mode !== 'android',
    rollupOptions: {
      input:
        mode === 'android'
          ? { index: fileURLToPath(new URL('./admin-app.html', import.meta.url)) }
          : {
              main: fileURLToPath(new URL('./index.html', import.meta.url)),
              admin: fileURLToPath(new URL('./admin-app.html', import.meta.url)),
            },
    },
  },
}));
