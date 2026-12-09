import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/',
  optimizeDeps: {
    exclude: ['@diffusionstudio/vits-web', 'onnxruntime-web'],
  },
  server: {
    watch: {
      ignored: ['**/src-tauri/**'],
    },
    proxy: {
      '/api/market': {
        target: 'https://query1.finance.yahoo.com',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/market/, ''),
        headers: { 'User-Agent': 'Mozilla/5.0' },
      },
    },
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router')
          ) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/katex/')) return 'vendor-katex';
          if (id.includes('node_modules/pdfjs-dist/') || id.includes('node_modules/pdf-lib/')) {
            return 'vendor-pdf';
          }
          if (
            id.includes('node_modules/dompurify/') ||
            id.includes('node_modules/fflate/') ||
            id.includes('node_modules/fzstd/')
          ) {
            return 'vendor-ui';
          }
          if (id.includes('/src/lib/starters/') || id.includes('\\src\\lib\\starters\\')) {
            return 'data-starters';
          }
          if (
            id.includes('labMissions') ||
            id.includes('caseSim') ||
            id.includes('visualPresets') ||
            id.includes('models3d')
          ) {
            return 'data-labs';
          }
          return undefined;
        },
      },
    },
  },
});
