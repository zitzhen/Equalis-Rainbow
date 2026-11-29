import { describe, expect, it } from 'vitest'
import { excerptOf, toAuthor, toIsoString, toUnixSeconds } from '../server/utils/posts'

/**
 * The feed shows an excerpt rather than the whole story, and anonymous authors are
 * shown without a name, so both rules are worth pinning down.
 */
describe('excerptOf', () => {
  it('keeps a short body as it is', () => {
    expect(excerptOf('很短的一段話。')).toBe('很短的一段話。')
  })

  it('collapses whitespace so the preview stays on one line', () => {
    expect(excerptOf('第一行\n\n第二行')).toBe('第一行 第二行')
  })

  it('truncates a long body and marks it', () => {
    const result = excerptOf('word '.repeat(100), 40)
    expect(result.endsWith('…')).toBe(true)
    expect(result.length).toBeLessThanOrEqual(41)
  })

  it('does not cut a word in half when it can avoid it', () => {
    const result = excerptOf('alpha beta gamma delta epsilon', 20)
    expect(result).toBe('alpha beta gamma…')
  })
})

describe('toUnixSeconds', () => {
  it('accepts a Date', () => {
    expect(toUnixSeconds(new Date(1_764_000_000_000))).toBe(1_764_000_000)
  })

  it('accepts a number', () => {
    expect(toUnixSeconds(1_764_000_000)).toBe(1_764_000_000)
  })

  it('accepts a numeric string, which is what D1 sometimes returns', () => {
    expect(toUnixSeconds('1764000000')).toBe(1_764_000_000)
  })

  it('falls back to the epoch for nonsense', () => {
    expect(toUnixSeconds('not a date')).toBe(0)
  })
})

describe('toIsoString', () => {
  it('formats seconds as an ISO string', () => {
    expect(toIsoString(1_764_000_000)).toBe('2025-11-24T16:00:00.000Z')
  })
})

describe('toAuthor', () => {
  it('hides the name of an anonymous author', () => {
    const author = toAuthor({ authorId: 'u1', authorName: 'Anonymous', authorIsAnonymous: true })
    expect(author).toEqual({ id: 'u1', name: null, isAnonymous: true })
  })

  it('shows the chosen name of a registered author', () => {
    const author = toAuthor({ authorId: 'u2', authorName: '小雨', authorIsAnonymous: false })
    expect(author).toEqual({ id: 'u2', name: '小雨', isAnonymous: false })
  })
})
