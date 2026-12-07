import axios from 'axios'
import tailwindcss from '@tailwindcss/vite'
import { version } from './package.json'

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  ssr: false,
  spaLoadingTemplate: 'assets/loading.html',

  app: {
    head: {
      title: 'Transit Tracker',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '' },
        {
          name: 'theme-color',
          content: '#00639a',
          media: '(prefers-color-scheme: light)',
        },
        {
          name: 'theme-color',
          content: '#1a1c1e',
          media: '(prefers-color-scheme: dark)',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: 'https://fonts.bunny.net' },
        { rel: 'preconnect', href: 'https://api.mapbox.com' },
        { rel: 'preconnect', href: 'https://events.mapbox.com' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.bunny.net/css?family=figtree:700|inter:400,500,600&display=swap',
        },
      ],
    },
  },

  css: ['~/assets/css/tailwind.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  vue: {
    compilerOptions: {
      isCustomElement: (tag) =>
        ['bottom-sheet', 'bottom-sheet-dialog-manager'].includes(tag),
    },
  },

  build: {
    transpile: ['pure-web-bottom-sheet'],
  },

  modules: ['@pinia/nuxt', '@nuxtjs/i18n', '@vite-pwa/nuxt', '@nuxt/eslint'],

  runtimeConfig: {
    public: {
      version,
      mapboxAccessToken: process.env.MAPBOX_ACCESS_TOKEN || '',
      mapboxStyleDark: process.env.MAPBOX_STYLE_DARK || '',
      mapboxStyleLight: process.env.MAPBOX_STYLE_LIGHT || '',
      mapboxStyleSatellite: process.env.MAPBOX_STYLE_SATELLITE || '',
      backendHost: process.env.BACKEND_HOST || 'http://backend.test',
      wsKey: process.env.WS_KEY || 'tt-ws',
      wsHost: process.env.WS_HOST || 'localhost',
      wsPort: process.env.WS_PORT || 6001,
      wsTls: process.env.WS_TLS || true,
      imageKit: process.env.IMAGE_KIT || '',
      commitHash: process.env.COMMIT_REF || '',
      vapidKey: process.env.VAPID_KEY || '',
      reportEn: process.env.REPORT_EN || '',
      reportFr: process.env.REPORT_FR || '',
    },
  },

  i18n: {
    locales: [
      { code: 'en', language: 'en-CA', file: 'en.js' },
      { code: 'fr', language: 'fr-CA', file: 'fr.js' },
    ],
    defaultLocale: 'en',
    strategy: 'prefix_except_default',
    langDir: 'locales',
    detectBrowserLanguage: {
      fallbackLocale: 'en',
      redirectOn: 'root',
      useCookie: false,
    },
    vueI18n: './i18n.config.ts',
    compilation: {
      strictMessage: false,
    },
    bundle: {
      optimizeTranslationDirective: false,
      fullInstall: true,
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Transit Tracker',
      short_name: 'Transit Tracker',
      description:
        'An overview of public transit for Canadian cities | Suivi du transport en commun pour plusieurs villes canadiennes',
      start_url: '/?source=pwa',
      scope: '/',
      display: 'standalone',
      display_override: ['window-controls-overlay', 'standalone', 'minimal-ui'],
      background_color: '#0a4a72',
      theme_color: '#9acbfa',
      lang: 'en-CA',
      dir: 'ltr',
      categories: ['navigation', 'productivity', 'utilities'],
      icons: [
        {
          src: '/icon.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable',
        },
      ],
    },
    workbox: {
      importScripts: ['sw-push.js'],
      navigateFallback: '/',
    },
    devOptions: {
      enabled: false,
    },
  },

  hooks: {
    async 'nitro:config'(nitroConfig) {
      if (!nitroConfig.prerender) return

      const backendHost = process.env.BACKEND_HOST
      if (!backendHost) return

      try {
        const { data } = await axios.get(`${backendHost}/v2/regions`, {
          timeout: 5000,
        })
        nitroConfig.prerender.routes = nitroConfig.prerender.routes || []
        data.data.forEach(({ slug }) => {
          nitroConfig.prerender.routes.push(
            `/regions/${slug}`,
            `/fr/regions/${slug}`,
            `/regions/${slug}/map`,
            `/fr/regions/${slug}/map`,
            `/regions/${slug}/table`,
            `/fr/regions/${slug}/table`,
          )
        })
      } catch (err) {
        console.warn(
          '[nuxt.config] Failed to fetch prerender region routes:',
          err.message,
        )
      }
    },
  },
})
