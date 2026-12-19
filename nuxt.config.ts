// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxtjs/device',
    '@vite-pwa/nuxt'
  ],
  ssr: false,
  devtools: {
    enabled: true,
  },
  app: {
    head: {
      title: 'Koninklijke Basket Avelgem',
      charset: 'utf-8',
      link: [
        { rel: 'icon', sizes: '16x16', href: '/favicon-16x16.png' },
        { rel: 'icon', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'apple-touch-icon-precomposed', href: '/apple-touch-icon.png' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Anton&display=swap' }
      ],
      meta: [
        { name: 'theme-color', content: '#212529' }
      ],
    },
  },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  eslint: {
    config: {
      // Same style as before: no semicolons, single quotes, 2-space indent.
      stylistic: {
        semi: false,
        quotes: 'single',
        indent: 2,
      },
    },
  },
  pwa: {
    registerType: 'autoUpdate',
    // Same manifest URL, service worker URL and start URL as the previous PWA module,
    // so installed apps keep working and pick up the new service worker.
    manifestFilename: 'manifest.json',
    manifest: {
      name: 'Koninklijke Basket Avelgem',
      short_name: 'KB Avelgem',
      description: 'App to display ranking and matches',
      lang: 'en',
      start_url: '/?standalone=true',
      display: 'standalone',
      background_color: '#212529',
      theme_color: '#000000',
      icons: [
        { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/pwa-maskable-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
        { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ],
    },
    generateSW: {
      // The SPA shell is served by the Nitro server, not a precached index.html,
      // so there is no offline navigation fallback.
      navigateFallback: null,
    },
  },
})
