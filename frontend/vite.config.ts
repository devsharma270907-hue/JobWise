import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

// Dynamically read PORT from backend/.env so port is never hardcoded
function getBackendPort(): number {
  try {
    const backendEnvPath = path.resolve(import.meta.dirname, '../backend/.env');
    if (fs.existsSync(backendEnvPath)) {
      const content = fs.readFileSync(backendEnvPath, 'utf-8');
      const match = content.match(/^PORT\s*=\s*(\d+)/m);
      if (match && match[1]) {
        const port = parseInt(match[1], 10);
        console.log(`[JobWise Vite] Dynamically discovered backend port: ${port}`);
        return port;
      }
    }
  } catch {
    console.warn('[JobWise Vite] Could not read backend/.env; using default fallback 5001');
  }
  return 5001;
}

const backendPort = getBackendPort();

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/') || id.includes('node_modules/react-router')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'motion-vendor';
          }
          if (id.includes('node_modules/@tanstack')) {
            return 'query-vendor';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons-vendor';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: `http://localhost:${backendPort}`,
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
