import { describe, expect, it } from 'vitest'
import {
  commentInputSchema,
  postInputSchema,
  reportInputSchema,
} from '../server/utils/validation'

/**
 * These schemas are the only thing between a request body and the database, so the
 * limits are asserted here rather than discovered in production.
 */
describe('post input', () => {
  const valid = {
    body: '今天在地铁上有人对我说了很难听的话，我不知道该怎么反应。',
    language: 'zh-cn',
  }

  it('accepts a minimal post and fills in defaults', () => {
    const result = postInputSchema.parse(valid)

    expect(result.kind).toBe('story')
    expect(result.images).toEqual([])
    expect(result.title).toBeUndefined()
  })

  it('rejects a body that is too short', () => {
    expect(postInputSchema.safeParse({ ...valid, body: '太短' }).success).toBe(false)
  })

  it('rejects a body that is too long', () => {
    expect(postInputSchema.safeParse({ ...valid, body: 'x'.repeat(8001) }).success).toBe(false)
  })

  it('accepts English', () => {
    expect(postInputSchema.parse({ ...valid, language: 'en-US' }).language).toBe('en-US')
  })

  it('rejects a language the site does not speak', () => {
    expect(postInputSchema.safeParse({ ...valid, language: 'fr' }).success).toBe(false)
  })

  it('rejects an unknown post kind', () => {
    expect(postInputSchema.safeParse({ ...valid, kind: 'rant' }).success).toBe(false)
  })

  it('limits a post to four images', () => {
    expect(postInputSchema.safeParse({ ...valid, images: ['a', 'b', 'c', 'd'] }).success).toBe(true)
    expect(postInputSchema.safeParse({ ...valid, images: ['a', 'b', 'c', 'd', 'e'] }).success).toBe(false)
  })

  it('trims whitespace before measuring', () => {
    const result = postInputSchema.parse({ ...valid, body: `   ${valid.body}   ` })
    expect(result.body).toBe(valid.body)
  })
})

describe('comment input', () => {
  it('accepts a short reply', () => {
    expect(commentInputSchema.safeParse({ body: '你不是一个人。' }).success).toBe(true)
  })

  it('rejects an empty reply', () => {
    expect(commentInputSchema.safeParse({ body: '   ' }).success).toBe(false)
  })

  it('rejects an oversized reply', () => {
    expect(commentInputSchema.safeParse({ body: 'x'.repeat(2001) }).success).toBe(false)
  })
})

describe('report input', () => {
  const valid = { targetType: 'post', targetId: 'abc', reason: 'hate' }

  it('accepts a report without detail', () => {
    expect(reportInputSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects an unknown target type', () => {
    expect(reportInputSchema.safeParse({ ...valid, targetType: 'user' }).success).toBe(false)
  })

  it('rejects an unknown reason', () => {
    expect(reportInputSchema.safeParse({ ...valid, reason: 'dislike' }).success).toBe(false)
  })

  it('requires a target', () => {
    expect(reportInputSchema.safeParse({ ...valid, targetId: '' }).success).toBe(false)
  })
})
