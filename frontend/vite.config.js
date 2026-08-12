import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  root: resolve('./'),
  base: '/static/',
  build: {
    outDir: resolve('./dist'),
    assetsDir: '',
    manifest: 'manifest.json',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve('./src/main.js'),
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    open: false,
    watch: {
      usePolling: true,
      disableGlobbing: false,
    },
  },
})
