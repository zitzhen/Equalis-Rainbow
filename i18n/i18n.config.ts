// Vue I18n runtime configuration shared by every locale.
//
// Date and number formats live here rather than in `nuxt.config.ts`, because
// `@nuxtjs/i18n` only forwards the `vueI18n` file to the runtime. Keeping one
// entry per locale also means a date never falls back to a neighbouring
// language's conventions.

export default defineI18nConfig(() => ({
  legacy: false,
  fallbackLocale: 'zh-cn',
  datetimeFormats: {
    'zh-cn': {
      short: { year: 'numeric', month: 'long', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' },
    },
    'zh-hk': {
      short: { year: 'numeric', month: 'long', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' },
    },
    'zh-tw': {
      short: { year: 'numeric', month: 'long', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' },
    },
    'yue': {
      short: { year: 'numeric', month: 'long', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' },
    },
    'pt-BR': {
      short: { year: 'numeric', month: 'long', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' },
    },
    'jp': {
      short: { year: 'numeric', month: 'long', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' },
    },
    'en-US': {
      short: { year: 'numeric', month: 'long', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' },
    },
  },
  numberFormats: {
    'zh-cn': { decimal: { style: 'decimal' }, compact: { notation: 'compact' } },
    'zh-hk': { decimal: { style: 'decimal' }, compact: { notation: 'compact' } },
    'zh-tw': { decimal: { style: 'decimal' }, compact: { notation: 'compact' } },
    'yue': { decimal: { style: 'decimal' }, compact: { notation: 'compact' } },
    'pt-BR': { decimal: { style: 'decimal' }, compact: { notation: 'compact' } },
    'jp': { decimal: { style: 'decimal' }, compact: { notation: 'compact' } },
    'en-US': { decimal: { style: 'decimal' }, compact: { notation: 'compact' } },
  },
}))
