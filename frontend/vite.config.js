import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 开发时通过代理把 /api 与 /uploads 转发到后端，避免跨域
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
