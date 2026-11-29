// Nuxt configuration for Equalis-Rainbow.
// Deployment target is Cloudflare Pages, so Nitro uses the `cloudflare_pages`
// preset and `nitro-cloudflare-dev` emulates D1, R2 and KV during development.

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', 'nitro-cloudflare-dev'],

  components: [{ path: '~/components', pathPrefix: false }],

  devtools: { enabled: true },

  app: {
    head: {
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#f7f1e3' },
        { name: 'color-scheme', content: 'light' },
      ],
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
