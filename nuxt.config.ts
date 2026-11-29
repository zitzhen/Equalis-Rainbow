// The Vite configuration is where Tailwind CSS v4 is registered as a plugin.
// Keeping it here (rather than in a Nuxt module) avoids an extra dependency and
// keeps the build graph small.
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', 'nitro-cloudflare-dev'],

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  components: [{ path: '~/components', pathPrefix: false }],

  devtools: { enabled: true },

  app: {
    head: {
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#f7f1e3' },
        { name: 'color-scheme', content: 'light' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  runtimeConfig: {
    // Overridden by NUXT_PUBLIC_SITE_URL in the Cloudflare Pages environment.
    public: {
      siteUrl: 'http://localhost:3000',
    },
  },

  compatibilityDate: '2026-11-28',

  nitro: {
    preset: 'cloudflare_pages',
  },

  typescript: {
    typeCheck: false,
    tsConfig: {
      compilerOptions: {
        types: ['@cloudflare/workers-types'],
      },
    },
  },
})
