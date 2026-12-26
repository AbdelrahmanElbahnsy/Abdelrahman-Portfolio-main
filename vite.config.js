import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  
  base: "/", // 🔥 السطر المهم
  
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // No manualChunks: the previous catch-all 'vendor' chunk merged admin-only
  // deps (recharts, date-fns, framer-motion, react-hot-toast) with visitor
  // deps (lenis, tsparticles), so index.html preloaded ~566 kB of vendor JS
  // for every visitor. Rollup's natural splitting keeps lazy admin/login
  // code in lazy chunks.
})