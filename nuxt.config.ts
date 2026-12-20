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
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }
      ],
      // Content may run under the iPhone notch and home bar; the layout pads with safe-area insets.
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      meta: [
        // Same as the page background (--c-bg in main.css), per colour scheme.
        { name: 'theme-color', content: '#F7F6F3', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#121214', media: '(prefers-color-scheme: dark)' },
        // Link previews (WhatsApp, iMessage, ...). Bots don't run JavaScript, so every link
        // gets this same generic preview; the image needs an absolute URL.
        { name: 'description', content: 'Wedstrijden, uitslagen en klassementen van het Vlaamse basketbal' },
        { property: 'og:site_name', content: 'Courtside' },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'nl_BE' },
        { property: 'og:title', content: 'Courtside' },
        { property: 'og:description', content: 'Wedstrijden, uitslagen en klassementen van het Vlaamse basketbal' },
        { property: 'og:image', content: 'https://courtside.nead.be/pwa-512x512.png' },
        { property: 'og:image:width', content: '512' },
        { property: 'og:image:height', content: '512' },
        { property: 'og:image:alt', content: 'Courtside' },
        { name: 'twitter:card', content: 'summary' }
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
      background_color: '#F7F6F3',
      theme_color: '#F7F6F3',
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
