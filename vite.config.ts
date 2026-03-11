import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Environment-based configuration
const PORT = parseInt(process.env.VITE_PORT || process.env.PORT || '3000', 10);
const ENABLE_SOURCE_MAPS = process.env.VITE_ENABLE_SOURCE_MAPS !== 'false';

export default defineConfig({
  plugins: [react()],
  server: {
    port: PORT,
    open: true,
    // Enable host for network access in development
    host: process.env.VITE_APP_ENV === 'development' ? true : false,
  },
  build: {
    // Source maps controlled by environment variable
    sourcemap: ENABLE_SOURCE_MAPS,
    // Production optimizations
    minify: 'esbuild',
    // Target modern browsers
    target: 'es2020',
    // Chunk splitting for better caching
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          dnd: ['@dnd-kit/core', '@dnd-kit/sortable', '@dnd-kit/utilities'],
          utils: ['date-fns', 'clsx', 'lucide-react'],
        },
      },
    },
  },
  // Environment variable prefix
  envPrefix: 'VITE_',
  // Define global constants
  define: {
    __APP_VERSION__: JSON.stringify(process.env.VITE_APP_VERSION || '1.0.0'),
  },
});