import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development, any request to /api is forwarded to the Express server.
// The browser only talks to one origin, so the frontend code can use plain "/api/..." paths.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:5000', // 127.0.0.1, not localhost: avoids an IPv6 lookup issue on Windows
    },
  },
});
