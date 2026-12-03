import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Relative base so the same build runs on Vercel, from a file:// webview, or any sub path.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Guardian Kids Learning',
        short_name: 'Guardian Kids',
        description: 'Learn English and Urdu with Noor: songs, letters, numbers, stories and games. Free, no ads, works offline.',
        theme_color: '#7EC8F2',
        background_color: '#FFF8EC',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // The app itself is precached; sounds are cached the first time they play, so a web visit
        // does not download every clip up front. (The Android app bundles everything anyway.)
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff2,json}', 'sfx/*.mp3', 'music/*.mp3', 'assets/*.mp3'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            // Quran recitation streamed from EveryAyah: keep each verse once played, for offline use
            urlPattern: ({ url }) => url.hostname === 'everyayah.com' && url.pathname.endsWith('.mp3'),
            handler: 'CacheFirst',
            options: { cacheName: 'quran-recitation', expiration: { maxEntries: 800 }, cacheableResponse: { statuses: [0, 200] }, rangeRequests: true },
          },
          {
            // single Quran words from Quran.com, kept once played for offline use
            urlPattern: ({ url }) => url.hostname === 'audio.qurancdn.com' && url.pathname.endsWith('.mp3'),
            handler: 'CacheFirst',
            options: { cacheName: 'quran-words', expiration: { maxEntries: 3000 }, cacheableResponse: { statuses: [0, 200] }, rangeRequests: true },
          },
          {
            urlPattern: ({ url }) => /\/(voice|songs)\/.+\.mp3$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'gk-audio',
              expiration: { maxEntries: 4000 },
              rangeRequests: true,
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 2000 },
})
