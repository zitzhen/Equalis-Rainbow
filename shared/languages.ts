/**
 * The language codes used across the site.
 *
 * `jp` is the code we use in URLs and in stored content, because that is the
 * label the community asked for. Its BCP-47 language tag is `ja`, which is what
 * `nuxt.config.ts` declares, so browser language detection and `hreflang` stay
 * correct.
 */
export const CONTENT_LANGUAGES = ['zh-cn', 'zh-hk', 'zh-tw', 'yue', 'pt-BR', 'jp'] as const

export type ContentLanguage = (typeof CONTENT_LANGUAGES)[number]

/** Native names, shown in the language picker and in the language filter. */
export const LANGUAGE_LABELS: Record<ContentLanguage, string> = {
  'zh-cn': '简体中文',
  'zh-hk': '繁體中文（香港）',
  'zh-tw': '繁體中文（台灣）',
  'yue': '粵語',
  'pt-BR': 'Português (Brasil)',
  'jp': '日本語',
}

export function isContentLanguage(value: unknown): value is ContentLanguage {
  return typeof value === 'string' && (CONTENT_LANGUAGES as readonly string[]).includes(value)
}
