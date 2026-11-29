import { and, eq } from 'drizzle-orm'
import type { CommentView } from '../../../../shared/posts'
import { getSessionUser } from '../../../utils/current-user'
import { schema, useDb } from '../../../utils/db'
import { toAuthor, toIsoString } from '../../../utils/posts'

/**
 * Comments on a post, oldest first.
 *
 * Hidden and deleted comments are omitted; the reader's own comments are flagged
 * as deletable so the interface can offer it without another round trip.
 */
export default defineEventHandler(async (event) => {
  const postId = getRouterParam(event, 'id')

  if (!postId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing post id' })
  }

  const db = useDb(event)
  const viewer = await getSessionUser(event)

  const rows = await db
    .select({
      id: schema.comment.id,
      body: schema.comment.body,
      createdAt: schema.comment.createdAt,
      authorId: schema.user.id,
      authorName: schema.user.name,
      authorIsAnonymous: schema.user.isAnonymous,
    })
    .from(schema.comment)
    .innerJoin(schema.user, eq(schema.comment.authorId, schema.user.id))
    .where(and(eq(schema.comment.postId, postId), eq(schema.comment.status, 'published')))
    .orderBy(schema.comment.createdAt)

  const comments: CommentView[] = rows.map(row => ({
    id: row.id,
    body: row.body,
    createdAt: toIsoString(row.createdAt),
    author: toAuthor(row),
    canDelete: Boolean(viewer && (viewer.id === row.authorId || viewer.role === 'moderator')),
  }))

  return { comments }
})
