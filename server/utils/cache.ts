import type { H3Event } from 'h3'
import { CONTENT_LANGUAGES } from '../../shared/languages'

/**
 * Drops the cached home feed.
 *
 * The feed is cached for a minute, but a new post should appear immediately for
 * its author and for anyone arriving right after, so every write that changes the
 * feed clears the keys it could affect.
 */
export async function invalidateFeedCache(event: H3Event): Promise<void> {
  const kv = event.context.cloudflare?.env?.KV
  if (!kv) return

  await Promise.all([
    kv.delete('feed:all'),
    ...CONTENT_LANGUAGES.map(code => kv.delete(`feed:${code}`)),
  ])
}
