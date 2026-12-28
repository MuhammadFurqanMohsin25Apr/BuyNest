import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true, // the API only allows this origin (CLIENT_URL)
    // The browser only talks to :5173, so the auth cookie is same-site, exactly like
    // the Vercel rewrite will do in production.
    proxy: { '/api': process.env.API_PROXY || 'http://localhost:5000' },
  },
});
