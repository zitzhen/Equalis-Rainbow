/**
 * Keyset pagination cursors.
 *
 * A cursor is the position of the last row of a page: its creation time and its
 * id. Offsetting by row number would skip or repeat posts whenever someone
 * publishes while a reader is paging, so the feed always asks for "everything
 * older than this exact row".
 *
 * The encoded form is opaque to clients, which leaves room to change the shape
 * later without breaking anyone's bookmarks.
 */

export interface Cursor {
  /** Unix seconds. */
  createdAt: number
  id: string
}

export function encodeCursor(cursor: Cursor): string {
  const payload = JSON.stringify([cursor.createdAt, cursor.id])
  return btoa(payload).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

export function decodeCursor(value: string | undefined | null): Cursor | null {
  if (!value) return null

  try {
    const normalized = value.replaceAll('-', '+').replaceAll('_', '/')
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=')
    const parsed: unknown = JSON.parse(atob(padded))

    if (!Array.isArray(parsed) || parsed.length !== 2) return null

    const [createdAt, id] = parsed
    if (typeof createdAt !== 'number' || !Number.isFinite(createdAt)) return null
    if (typeof id !== 'string' || id.length === 0) return null

    return { createdAt, id }
  }
  catch {
    // A malformed cursor is treated like "start from the beginning" rather than
    // an error, because it is usually a truncated link.
    return null
  }
}
