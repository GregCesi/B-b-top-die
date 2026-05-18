// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // Workaround Nuxt 3.21.x bug: ssr: false triggers a race condition where
  // NUXT_VITE_NODE_OPTIONS.socketPath is not set before vite-node loads.
  // Using ssr: true + route rules achieves the same SPA behavior without the bug.
  // Revert to `ssr: false` once upgraded to Nuxt >= 3.21.7 (fix: PR #34959).
  ssr: true,
  nitro: {
    routeRules: {
      '/**': { ssr: false },
    },
  },

  typescript: {
    strict: true,
    // Désactivé en dev (bug Nuxt 3.21 : vue-tsc en watch entre en conflit avec
    // l'IPC vite-node de Nitro, cf. ERROR `NUXT_VITE_NODE_OPTIONS.socketPath`).
    // Vérif TS à la demande via `pnpm typecheck`.
    typeCheck: false,
  },

  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@vite-pwa/nuxt',
  ],

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Bébétopédie',
      short_name: 'Bébéto',
      description: 'Carnet de capture Animal Crossing: New Horizons — hémisphère nord',
      lang: 'fr',
      theme_color: '#5d8a3a',
      background_color: '#f3e9d2',
      display: 'standalone',
      start_url: '/',
      icons: [
        { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    },
    workbox: {
      // Précache tout le JS/CSS/HTML généré par Nuxt
      globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      // Précache explicite du dataset et des icônes bestioles
      additionalManifestEntries: [
        { url: '/_nuxt/assets/data/critters.json', revision: null },
      ],
      runtimeCaching: [
        {
          // Icônes bestioles — cache-first, très stables
          urlPattern: /\/icons\/(fish|bugs|sea)\/\d+\.png$/,
          handler: 'CacheFirst',
          options: {
            cacheName: 'critter-icons',
            expiration: { maxEntries: 220, maxAgeSeconds: 60 * 60 * 24 * 365 },
          },
        },
        {
          // Google Fonts — stale-while-revalidate
          urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com/,
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'google-fonts' },
        },
      ],
    },
    // Désactivé en dev — cache agressif frustrant pour itérer
    devOptions: { enabled: false },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'Bébétopédie',
      link: [
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,800;1,9..144,500&family=DM+Sans:wght@400;500;700&family=DM+Mono:wght@400;500&display=swap',
        },
      ],
    },
  },

  css: ['~/assets/css/main.css'],
})
