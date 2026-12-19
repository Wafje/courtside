// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxtjs/device',
    '@nuxtjs/i18n',
    '@vite-pwa/nuxt'
  ],
  ssr: false,
  devtools: {
    enabled: true,
  },
  app: {
    head: {
      charset: 'utf-8',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', sizes: '16x16', href: '/favicon-16x16.png' },
        { rel: 'icon', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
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
  i18n: {
    // Dutch only for now; all texts are in i18n/locales, so English can be added later.
    defaultLocale: 'nl',
    strategy: 'no_prefix',
    locales: [{ code: 'nl', language: 'nl-BE', name: 'Nederlands', file: 'nl.json' }],
    detectBrowserLanguage: false,
  },
  pwa: {
    registerType: 'autoUpdate',
    // Same manifest URL, service worker URL and start URL as the previous PWA module,
    // so installed apps keep working and pick up the new service worker.
    manifestFilename: 'manifest.json',
    manifest: {
      name: 'Courtside',
      short_name: 'Courtside',
      description: 'Wedstrijden, uitslagen en klassementen van het Vlaamse basketbal (onofficieel)',
      lang: 'nl-BE',
      start_url: '/?standalone=true',
      display: 'standalone',
      background_color: '#212529',
      theme_color: '#212529',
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
