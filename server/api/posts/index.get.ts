import { eq } from 'drizzle-orm'
import { isContentLanguage } from '../../../shared/languages'
import { useCache } from '../../utils/bindings'
import { schema, useDb } from '../../utils/db'
import { feedConditions, feedOrder, postSummaryColumns, toFeedPage } from '../../utils/posts'

const PAGE_SIZE = 12
const CACHE_TTL_SECONDS = 60

/**
 * The home feed.
 *
 * The first page of the default view is cached in KV for a minute: it is by far
 * the most requested response, and a short TTL keeps it fresh enough while
 * sparing D1 a burst of identical reads. Pages reached through a cursor and
 * language-filtered views always read from D1.
 */
export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  const language = typeof query.language === 'string' && isContentLanguage(query.language)
    ? query.language
    : null

  const cursor = typeof query.cursor === 'string' ? query.cursor : null

  const cacheKey = `feed:${language ?? 'all'}`
  const cache = useCache(event)

  if (!cursor && !language) {
    const cached = await cache?.get(cacheKey, 'json')
    if (cached) return cached
  }

  const db = useDb(event)

  const rows = await db
    .select(postSummaryColumns)
    .from(schema.post)
    .innerJoin(schema.user, eq(schema.post.authorId, schema.user.id))
    .where(feedConditions({ language, cursor }))
    .orderBy(...feedOrder)
    .limit(PAGE_SIZE + 1)

  const page = toFeedPage(rows as never[], PAGE_SIZE)

  if (!cursor && !language) {
    await cache?.put(cacheKey, JSON.stringify(page), { expirationTtl: CACHE_TTL_SECONDS })
  }

  return page
})
