import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { getBasePath } from './src/lib/basePath'
import { PWA_CACHE_ID } from './src/lib/pwaVersion'

export default defineConfig({
  base: getBasePath(process.env.GITHUB_REPOSITORY),
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt', injectRegister: false,
      includeAssets: ['icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'fallback/no-speech.svg', 'scenes/*.svg'],
      manifest: {
        name: '英語小探險 English Quest', short_name: 'English Quest', description: '適合國小學生的生活情境英文學習冒險',
        lang: 'zh-Hant', start_url: '.', scope: '.', display: 'standalone', orientation: 'any',
        theme_color: '#176b63', background_color: '#f5fbf6', categories: ['education', 'kids'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { cacheId: PWA_CACHE_ID, cleanupOutdatedCaches: true, globPatterns: ['**/*.{js,css,html,svg,png,json}'], navigateFallback: 'index.html', runtimeCaching: [] },
      devOptions: { enabled: true },
    }),
  ],
  test: {
    include: ['src/tests/**/*.test.{ts,tsx}'],
    environment: 'jsdom', setupFiles: ['./src/tests/setup.ts'], css: true, coverage: { reporter: ['text', 'html'] },
  },
})
