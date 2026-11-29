// The Vite configuration is where Tailwind CSS v4 is registered as a plugin.
// Keeping it here (rather than in a Nuxt module) avoids an extra dependency and
// keeps the build graph small.
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@nuxtjs/i18n', '@nuxt/eslint', 'nitro-cloudflare-dev'],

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

  // `jp` is the URL and content code the community asked for; its BCP-47
  // language tag is `ja`, which is what browser detection and hreflang use.
  i18n: {
    defaultLocale: 'zh-cn',
    strategy: 'prefix_except_default',
    restructureDir: 'i18n',
    langDir: 'lang',
    locales: [
      { code: 'zh-cn', language: 'zh-CN', name: '简体中文', file: 'zh-cn.json' },
      { code: 'zh-hk', language: 'zh-HK', name: '繁體中文（香港）', file: 'zh-hk.json' },
      { code: 'zh-tw', language: 'zh-TW', name: '繁體中文（台灣）', file: 'zh-tw.json' },
      { code: 'yue', language: 'yue', name: '粵語', file: 'yue.json' },
      { code: 'pt-BR', language: 'pt-BR', name: 'Português (Brasil)', file: 'pt-BR.json' },
      { code: 'jp', language: 'ja', name: '日本語', file: 'jp.json' },
      { code: 'en-US', language: 'en-US', name: 'English', file: 'en-US.json' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'equalis_rainbow_locale',
      redirectOn: 'root',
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
