import { defineConfig } from 'vite';

export default defineConfig({
  root: '.', // Serve from root so /src is accessible
  server: {
    open: '/index.html',
  },
  build: {
    rollupOptions: {
      input: 'index.html'
    }
  }
});

