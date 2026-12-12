import tailwindcss from '@tailwindcss/vite'

declare const process: { env: { NODE_ENV?: string } }

// Nitro creates the development manifest after Vite starts resolving imports.
const appManifestEnabled = process.env.NODE_ENV === 'production'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  experimental: {
    appManifest: appManifestEnabled,
  },
  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico?v=2' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap',
        },
      ],
    },
  },
  css: ['~/assets/css/main.css'],
  modules: ['@nuxt/eslint', '@nuxt/icon', '@nuxt/image', '@nuxtjs/i18n', '@pinia/nuxt'],
  vite: {
    plugins: [tailwindcss()],
  },
  typescript: {
    strict: true,
  },
  runtimeConfig: {
    public: {
      apiBase: 'http://127.0.0.1:8000/api/v1',
      exchangeRate: 4100,
      promoEndDate: '2026-12-31T23:59:59+07:00',
      telegramUrl: 'https://t.me/chamraeunbookstore',
      contactPhone: '+855 23 456 789',
      cookieConsent: false,
    },
  },
  i18n: {
    defaultLocale: 'en',
    langDir: 'locales',
    locales: [
      { code: 'en', language: 'en-US', file: 'en.json' },
      { code: 'km', language: 'km-KH', file: 'km.json' },
    ],
    strategy: 'no_prefix',
  },
})
