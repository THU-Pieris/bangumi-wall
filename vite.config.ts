import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    viteSingleFile(),
  ],
  server: {
    // next.bgm.tv sends no CORS headers. In dev the Vite server proxies it;
    // in production the Cloudflare Worker in worker/ does (VITE_API_BASE).
    proxy: {
      '/p1': {
        target: 'https://next.bgm.tv',
        changeOrigin: true,
        // Stay anonymous so upstream keeps NSFW subjects out.
        configure: proxy => {
          proxy.on('proxyReq', proxyReq => {
            proxyReq.removeHeader('cookie')
            proxyReq.removeHeader('origin')
            proxyReq.removeHeader('referer')
          })
        },
      },
    },
  },
})
