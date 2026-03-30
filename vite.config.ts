import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const adminProxyTarget = process.env.VITE_ADMIN_PROXY_TARGET || 'http://127.0.0.1:3109';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('react') || id.includes('scheduler')) return 'react-vendor';
          if (id.includes('framer-motion')) return 'motion-vendor';
          if (id.includes('lucide-react')) return 'icons-vendor';
          if (id.includes('dayjs') || id.includes('libphonenumber-js')) return 'utility-vendor';
        }
      }
    }
  },
  server: {
    proxy: {
      '/uploads': adminProxyTarget,
      '/api': adminProxyTarget
    }
  }
})
