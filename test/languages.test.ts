import { describe, expect, it } from 'vitest'
import {
  CONTENT_LANGUAGES,
  LANGUAGE_LABELS,
  contentLanguageForLocale,
  isContentLanguage,
} from '../shared/languages'

/**
 * The composer preselects a language from the interface locale, so the mapping has
 * to understand both exact site codes and regional browser tags.
 */
describe('contentLanguageForLocale', () => {
  it('keeps a site code as it is', () => {
    expect(contentLanguageForLocale('en-US')).toBe('en-US')
    expect(contentLanguageForLocale('zh-hk')).toBe('zh-hk')
  })

  it('matches a regional variant onto its base language', () => {
    expect(contentLanguageForLocale('en-GB')).toBe('en-US')
    expect(contentLanguageForLocale('pt-PT')).toBe('pt-BR')
  })

  it('maps the ja tag onto the site code jp', () => {
    expect(contentLanguageForLocale('ja')).toBe('jp')
    expect(contentLanguageForLocale('ja-JP')).toBe('jp')
  })

  it('returns nothing for a language the site does not speak', () => {
    expect(contentLanguageForLocale('fr')).toBeUndefined()
    expect(contentLanguageForLocale('')).toBeUndefined()
  })
})

describe('content languages', () => {
  it('accepts English posts', () => {
    expect(CONTENT_LANGUAGES).toContain('en-US')
    expect(isContentLanguage('en-US')).toBe(true)
  })

  it('labels every language', () => {
    for (const code of CONTENT_LANGUAGES) {
      expect(LANGUAGE_LABELS[code]).toBeTruthy()
    }
    expect(LANGUAGE_LABELS['en-US']).toBe('English')
  })

  it('has no duplicate codes', () => {
    expect(new Set(CONTENT_LANGUAGES).size).toBe(CONTENT_LANGUAGES.length)
  })
})
