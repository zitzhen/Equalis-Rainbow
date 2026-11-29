/**
 * The language codes used across the site.
 *
 * `jp` is the code we use in URLs and in stored content, because that is the
 * label the community asked for. Its BCP-47 language tag is `ja`, which is what
 * `nuxt.config.ts` declares, so browser language detection and `hreflang` stay
 * correct.
 */
export const CONTENT_LANGUAGES = ['zh-cn', 'zh-hk', 'zh-tw', 'yue', 'pt-BR', 'jp', 'en-US'] as const

export type ContentLanguage = (typeof CONTENT_LANGUAGES)[number]

/** Native names, shown in the language picker and in the language filter. */
export const LANGUAGE_LABELS: Record<ContentLanguage, string> = {
  'zh-cn': '简体中文',
  'zh-hk': '繁體中文（香港）',
  'zh-tw': '繁體中文（台灣）',
  'yue': '粵語',
  'pt-BR': 'Português (Brasil)',
  'jp': '日本語',
  'en-US': 'English',
}

export function isContentLanguage(value: unknown): value is ContentLanguage {
  return typeof value === 'string' && (CONTENT_LANGUAGES as readonly string[]).includes(value)
}

/**
 * Maps an interface locale such as `en-GB` onto the content language a post
 * should default to, so a browser that reports a regional variant still preselects
 * the right language in the composer. Returns `undefined` when nothing matches.
 */
export function contentLanguageForLocale(locale: string): ContentLanguage | undefined {
  if (isContentLanguage(locale)) return locale

  const base = locale.split('-')[0]?.toLowerCase()
  if (!base) return undefined

  // `jp` is a site code rather than a BCP-47 tag, so it has to be matched through
  // the tag the locale it backs declares (`ja`).
  if (base === 'ja') return 'jp'

  return CONTENT_LANGUAGES.find(code => code.split('-')[0]?.toLowerCase() === base)
}
