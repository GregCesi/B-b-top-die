// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  typescript: {
    strict: true,
    typeCheck: true,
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
      lang: 'fr',
      theme_color: '#5d8a3a',
      background_color: '#f3e9d2',
      display: 'standalone',
      start_url: '/',
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'Bébétopédie',
    },
  },
})
