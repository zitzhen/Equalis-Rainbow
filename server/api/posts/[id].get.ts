import { and, eq } from 'drizzle-orm'
import { schema, useDb } from '../../utils/db'
import { getSessionUser } from '../../utils/current-user'
import { postSummaryColumns, toSummary } from '../../utils/posts'

/**
 * A single post with its images and the reader's relationship to it.
 *
 * Hidden and deleted posts answer 404 rather than 403: a moderator hiding a post
 * should not confirm to its author that the content exists but was removed.
 */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing post id' })
  }

  const db = useDb(event)

  const rows = await db
    .select(postSummaryColumns)
    .from(schema.post)
    .innerJoin(schema.user, eq(schema.post.authorId, schema.user.id))
    .where(and(eq(schema.post.id, id), eq(schema.post.status, 'published')))
    .limit(1)

  const row = rows[0]

  if (!row) {
    throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  }

  const viewer = await getSessionUser(event)

  const [images, hugRows] = await Promise.all([
    db
      .select({
        id: schema.attachment.id,
        objectKey: schema.attachment.objectKey,
      })
      .from(schema.attachment)
      .where(eq(schema.attachment.postId, id))
      .orderBy(schema.attachment.createdAt),
    viewer
      ? db
          .select({ id: schema.reaction.id })
          .from(schema.reaction)
          .where(and(eq(schema.reaction.postId, id), eq(schema.reaction.userId, viewer.id)))
          .limit(1)
      : Promise.resolve([]),
  ])

  const summary = toSummary(row as never)

  return {
    ...summary,
    body: row.body,
    images: images.map(image => ({
      id: image.id,
      url: `/api/media/${image.objectKey}`,
      width: null,
      height: null,
    })),
    canManage: Boolean(viewer && (viewer.id === row.authorId || viewer.role === 'moderator')),
    hasHugged: hugRows.length > 0,
  }
})
