import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const BASE = '/sealed-nectar/'

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/sw',
      filename: 'sw.ts',
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icons/*.png', 'icons/*.svg', 'offline.html'],
      injectManifest: {
        // App shell + fonts + 480px thumbnails (spec 3.4: precache < ~15 MB). Map and large photos are runtime-cached.
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,webmanifest}', 'photos/**/*-480.{avif,webp}', 'map/style/**/*.{json,pbf}'],
        globIgnores: ['**/*-960.*', '**/*-1600.*', 'map/*.pmtiles'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      manifest: {
        name: 'Seerah Explorer',
        short_name: 'Seerah',
        description: 'Explore the life of the Prophet Muhammad ﷺ: places, people, events and maps. Works offline.',
        lang: 'en',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        background_color: '#faf6ef',
        theme_color: '#b84a24',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
  worker: { format: 'es' },
  // Large content JSON parses much faster as JSON.parse(string) than as a JS object literal.
  json: { stringify: true },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
