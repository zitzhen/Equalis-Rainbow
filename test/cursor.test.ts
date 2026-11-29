import { describe, expect, it } from 'vitest'
import { decodeCursor, encodeCursor } from '../shared/cursor'

/**
 * Cursors carry the position of the last row of a page. A reader who bookmarks a
 * feed URL, or reloads while someone is publishing, must land in a sensible place
 * rather than see an error.
 */
describe('cursor', () => {
  it('round-trips a position', () => {
    const cursor = { createdAt: 1_764_000_000, id: 'abc-123' }
    expect(decodeCursor(encodeCursor(cursor))).toEqual(cursor)
  })

  it('produces a URL-safe string', () => {
    const encoded = encodeCursor({ createdAt: 1_764_000_000, id: 'a+b/c=' })
    expect(encoded).toMatch(/^[\w-]+$/)
  })

  it('treats a missing cursor as the start of the feed', () => {
    expect(decodeCursor(null)).toBeNull()
    expect(decodeCursor(undefined)).toBeNull()
    expect(decodeCursor('')).toBeNull()
  })

  it('treats a damaged cursor as the start of the feed', () => {
    expect(decodeCursor('not-base64!!')).toBeNull()
    expect(decodeCursor(btoa('{"nope":true}'))).toBeNull()
    expect(decodeCursor(btoa('["only-one"]'))).toBeNull()
  })

  it('rejects a cursor with the wrong types', () => {
    expect(decodeCursor(btoa('["1700000000","id"]'))).toBeNull()
    expect(decodeCursor(btoa('[1700000000,42]'))).toBeNull()
  })
})
