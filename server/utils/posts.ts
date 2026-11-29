import { and, desc, eq, lt, sql } from 'drizzle-orm'
import type { ContentLanguage } from '../../shared/languages'
import type { PostAuthor, PostSummary } from '../../shared/posts'
import { decodeCursor, encodeCursor } from '../../shared/cursor'
import { schema } from './db'

/**
 * Shapes a post row into the summary the feed needs.
 *
 * Counts are computed with correlated subqueries instead of stored columns: a
 * stored counter drifts as soon as one write fails, and the indexes make these
 * counts cheap at community scale.
 */
export const postSummaryColumns = {
  id: schema.post.id,
  title: schema.post.title,
  body: schema.post.body,
  language: schema.post.language,
  kind: schema.post.kind,
  createdAt: schema.post.createdAt,
  authorId: schema.user.id,
  authorName: schema.user.name,
  authorIsAnonymous: schema.user.isAnonymous,
  hugCount: sql<number>`(select count(*) from ${schema.reaction} where ${schema.reaction.postId} = ${schema.post.id})`,
  commentCount: sql<number>`(select count(*) from ${schema.comment} where ${schema.comment.postId} = ${schema.post.id} and ${schema.comment.status} = 'published')`,
  imageCount: sql<number>`(select count(*) from ${schema.attachment} where ${schema.attachment.postId} = ${schema.post.id})`,
}

export interface RawPostRow {
  id: string
  title: string | null
  body: string
  language: string
  kind: string
  createdAt: Date | number
  authorId: string
  authorName: string
  authorIsAnonymous: boolean | number
  hugCount: number | string
  commentCount: number | string
  imageCount: number | string
}

/** Seconds since the epoch, accepting both `Date` objects and raw integers. */
export function toUnixSeconds(value: Date | number | string): number {
  if (value instanceof Date) return Math.floor(value.getTime() / 1000)
  if (typeof value === 'number') return Math.floor(value)
  const parsed = Number(value)
  return Number.isFinite(parsed) ? Math.floor(parsed) : 0
}

export function toIsoString(value: Date | number | string): string {
  return new Date(toUnixSeconds(value) * 1000).toISOString()
}

export function toAuthor(row: Pick<RawPostRow, 'authorId' | 'authorName' | 'authorIsAnonymous'>): PostAuthor {
  const isAnonymous = Boolean(row.authorIsAnonymous)

  return {
    id: row.authorId,
    // Guests never expose a name they did not choose, and even the generated
    // placeholder address stays server-side. The label itself is translated in
    // the browser so it follows the reader's language.
    name: isAnonymous ? null : row.authorName,
    isAnonymous,
  }
}

/** Trims the body to a preview without cutting a word in half. */
export function excerptOf(body: string, limit = 220): string {
  const collapsed = body.replace(/\s+/g, ' ').trim()
  if (collapsed.length <= limit) return collapsed

  const cut = collapsed.slice(0, limit)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}

export function toSummary(row: RawPostRow): PostSummary {
  return {
    id: row.id,
    title: row.title,
    excerpt: excerptOf(row.body),
    language: row.language as ContentLanguage,
    kind: row.kind as PostSummary['kind'],
    createdAt: toIsoString(row.createdAt),
    author: toAuthor(row),
    hugCount: Number(row.hugCount),
    commentCount: Number(row.commentCount),
    imageCount: Number(row.imageCount),
  }
}

export interface FeedQuery {
  language?: ContentLanguage | null
  cursor?: string | null
  limit?: number
}

/**
 * Builds the keyset condition for a feed page.
 *
 * Rows are ordered by creation time and then by id, so the comparison has to
 * include both columns: two posts can share a second.
 */
export function feedConditions(query: FeedQuery) {
  const conditions = [eq(schema.post.status, 'published')]

  if (query.language) {
    conditions.push(eq(schema.post.language, query.language))
  }

  const cursor = decodeCursor(query.cursor)
  if (cursor) {
    conditions.push(
      sql`(${schema.post.createdAt} < ${cursor.createdAt} or (${schema.post.createdAt} = ${cursor.createdAt} and ${schema.post.id} < ${cursor.id}))`,
    )
  }

  return and(...conditions)
}

/** Turns a page of rows into a response with its continuation cursor. */
export function toFeedPage(rows: RawPostRow[], limit: number) {
  const hasMore = rows.length > limit
  const visible = hasMore ? rows.slice(0, limit) : rows
  const last = visible.at(-1)

  return {
    posts: visible.map(row => toSummary(row)),
    nextCursor: hasMore && last
      ? encodeCursor({ createdAt: toUnixSeconds(last.createdAt), id: last.id })
      : null,
  }
}

/** Ordering shared by every feed query. */
export const feedOrder = [desc(schema.post.createdAt), desc(schema.post.id)]

export { lt }
