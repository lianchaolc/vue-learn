import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
        // 拦截删除相关的接口
    '/DeleteShopCarall': {
      target: 'http://localhost:8088',
      changeOrigin: true
    },
      '/api': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        // 把下面这行删掉或者注释掉！因为后端本身就带 /api，不需要去掉
        // rewrite: (path) => path.replace(/^\/api/, '') 
      }
    }
  }
})